import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { TimelineType } from "@prisma/client";
import { AccessService } from "../access/access.service";
import { AuditService } from "../audit/audit.service";
import { PrismaService } from "../prisma/prisma.service";
import { parseChapters } from "./chapters";
import type { AddTimelineItemDto, PatchTimelineItemDto } from "./timeline.dto";
import {
  courseCompletionPct,
  itemReleased,
  itemStatus,
  lockedVideoIds,
  videoDone,
  type GateItem,
} from "./timeline.logic";
import { parseYoutubeId } from "./youtube";

@Injectable()
export class TimelineService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly access: AccessService,
    private readonly audit: AuditService,
  ) {}

  async adminTimeline(courseId: string) {
    const course = await this.loadCourse(courseId);
    const now = new Date();
    const items = await this.hydrate(course.id, { includeHidden: true, now });
    const counts = countTypes(items);
    return {
      course: {
        id: course.id,
        name: course.name,
        batchName: course.batch.name,
        teacherName: course.teacher.name,
        published: items.length > 0 && items.every((item) => item.status === "Live"),
        videoCount: counts.video,
        pdfCount: counts.pdf,
        mockCount: counts.mock,
      },
      items,
    };
  }

  async addItem(actorId: string, courseId: string, body: AddTimelineItemDto) {
    const course = await this.loadCourse(courseId);
    const last = await this.prisma.timelineItem.findFirst({
      where: { courseId },
      orderBy: { position: "desc" },
      select: { position: true },
    });
    const position = (last?.position ?? 0) + 1;
    const releaseAt = body.releaseAt ? new Date(body.releaseAt) : null;
    const visible = body.visible ?? true;

    const created = await this.prisma.$transaction(async (tx) => {
      let refId: string;
      if (body.type === "video") {
        const youtubeId = parseYoutubeId(body.youtube ?? "");
        if (!youtubeId) {
          throw new BadRequestException({ code: "VALIDATION", message: "Paste a YouTube URL or id." });
        }
        const maxN = await tx.video.aggregate({ where: { courseId }, _max: { n: true } });
        const video = await tx.video.create({
          data: {
            courseId,
            n: (maxN._max.n ?? 0) + 1,
            title: body.title,
            youtubeId,
            durationS: (body.durationMinutes ?? 1) * 60,
          },
        });
        try {
          const chapters = parseChapters(body.chapters);
          if (chapters.length) {
            await tx.chapter.createMany({
              data: chapters.map((chapter) => ({ ...chapter, videoId: video.id })),
            });
          }
        } catch (error) {
          throw new BadRequestException({
            code: "VALIDATION",
            message: error instanceof Error ? error.message : "Invalid chapters.",
          });
        }
        refId = video.id;
      } else if (body.type === "pdf") {
        if (!body.fileId) {
          throw new BadRequestException({ code: "VALIDATION", message: "Upload a PDF first." });
        }
        const file = await tx.storedFile.findUnique({ where: { id: body.fileId } });
        if (!file || file.mime !== "application/pdf") {
          throw new BadRequestException({ code: "VALIDATION", message: "Timeline notes must be a PDF." });
        }
        refId = file.id;
      } else if (body.type === "mock") {
        const mock = await tx.mock.create({
          data: {
            courseId,
            minutes: body.minutes ?? 30,
            opensAt: body.opensAt ? new Date(body.opensAt) : releaseAt,
            unlockGate: false,
            passMark: null,
          },
        });
        refId = mock.id;
      } else {
        if (!body.startsAt) {
          throw new BadRequestException({ code: "VALIDATION", message: "A session needs a start time." });
        }
        const session = await tx.session.create({
          data: {
            courseId,
            teacherId: course.teacherId,
            startsAt: new Date(body.startsAt),
            status: "scheduled",
          },
        });
        refId = session.id;
      }

      return tx.timelineItem.create({
        data: {
          courseId,
          type: body.type as TimelineType,
          refId,
          position,
          title: body.title,
          releaseAt,
          visible,
        },
      });
    });

    await this.audit.write(actorId, "timeline.add", created.id, undefined, {
      courseId,
      type: body.type,
      title: body.title,
    });
    return this.adminTimeline(courseId);
  }

  async reorder(actorId: string, courseId: string, itemIds: string[]) {
    await this.loadCourse(courseId);
    const existing = await this.prisma.timelineItem.findMany({
      where: { courseId },
      orderBy: { position: "asc" },
      select: { id: true },
    });
    const known = new Set(existing.map((item) => item.id));
    if (itemIds.length !== known.size || itemIds.some((id) => !known.has(id))) {
      throw new BadRequestException({
        code: "VALIDATION",
        message: "Send every timeline item once, in the new order.",
      });
    }
    await this.prisma.$transaction(
      itemIds.map((id, index) =>
        this.prisma.timelineItem.update({ where: { id }, data: { position: index + 1 } }),
      ),
    );
    await this.audit.write(
      actorId,
      "timeline.reorder",
      courseId,
      { itemIds: existing.map((item) => item.id) },
      { itemIds },
    );
    return this.adminTimeline(courseId);
  }

  async patchItem(actorId: string, itemId: string, body: PatchTimelineItemDto) {
    const item = await this.prisma.timelineItem.findUnique({ where: { id: itemId } });
    if (!item) {
      throw new NotFoundException({ code: "NOT_FOUND", message: "Timeline item not found." });
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.timelineItem.update({
        where: { id: itemId },
        data: {
          title: body.title ?? undefined,
          visible: body.visible ?? undefined,
          freePreview: body.freePreview ?? undefined,
          notifyStudents: body.notifyStudents ?? undefined,
          releaseAt: body.releaseAt === undefined ? undefined : body.releaseAt ? new Date(body.releaseAt) : null,
        },
      });
      if (body.title && item.type === "video") {
        await tx.video.update({ where: { id: item.refId }, data: { title: body.title } });
      }
      if (item.type === "mock" && (body.unlockGate !== undefined || body.passMark !== undefined)) {
        await tx.mock.update({
          where: { id: item.refId },
          data: {
            unlockGate: body.unlockGate ?? undefined,
            passMark: body.passMark === undefined ? undefined : body.passMark,
          },
        });
      }
    });

    await this.audit.write(
      actorId,
      "timeline.patch",
      itemId,
      {
        title: item.title,
        visible: item.visible,
        freePreview: item.freePreview,
        notifyStudents: item.notifyStudents,
        releaseAt: item.releaseAt?.toISOString() ?? null,
      },
      JSON.parse(JSON.stringify(body)),
    );
    return this.adminTimeline(item.courseId);
  }

  async studentTimeline(userId: string, courseId: string) {
    await this.access.assertCourse(userId, courseId);
    const course = await this.loadCourse(courseId);
    const now = new Date();
    const siblings = await this.prisma.course.findMany({
      where: { batchId: course.batchId },
      orderBy: { name: "asc" },
      select: { id: true, name: true, nameAs: true },
    });
    const allowed: Array<{ id: string; name: string; nameAs: string | null }> = [];
    for (const sibling of siblings) {
      try {
        await this.access.assertCourse(userId, sibling.id);
        allowed.push(sibling);
      } catch {
        // A batch grant covers every course. A course grant covers only that course.
      }
    }

    const raw = await this.prisma.timelineItem.findMany({
      where: { courseId },
      orderBy: { position: "asc" },
    });
    const mocks = await this.prisma.mock.findMany({
      where: { id: { in: raw.filter((item) => item.type === "mock").map((item) => item.refId) } },
      select: { id: true, unlockGate: true },
    });
    const mockGate = new Map(mocks.map((mock) => [mock.id, mock.unlockGate]));
    const submitted = await this.prisma.attempt.findMany({
      where: { userId, mockId: { in: mocks.map((mock) => mock.id) }, submittedAt: { not: null } },
      select: { mockId: true },
    });
    const submittedIds = new Set(submitted.map((row) => row.mockId));
    const gates: GateItem[] = raw.map((item) => ({
      id: item.id,
      type: item.type,
      refId: item.refId,
      visible: item.visible,
      releaseAt: item.releaseAt,
      unlockGate: item.type === "mock" ? mockGate.get(item.refId) : false,
    }));
    const locked = lockedVideoIds(gates, submittedIds, now);

    const videos = await this.prisma.video.findMany({
      where: { courseId },
      include: { progress: { where: { userId } }, chapters: true },
    });
    const videoById = new Map(videos.map((video) => [video.id, video]));
    const completionPct = courseCompletionPct(
      videos.map((video) => ({
        durationS: video.durationS,
        fraction: video.progress[0]?.fraction ?? 0,
      })),
    );

    const hydrated = await this.hydrate(courseId, { includeHidden: false, now });
    const items = hydrated
      .filter((item) => itemReleased({ visible: item.visible, releaseAt: item.releaseAt ? new Date(item.releaseAt) : null }, now))
      .map((item) => {
        if (item.type !== "video") {
          return { ...item, youtubeId: undefined, locked: false, lockReason: null };
        }
        const video = videoById.get(item.refId);
        const fraction = video?.progress[0]?.fraction ?? 0;
        const isLocked = locked.has(item.refId);
        return {
          ...item,
          youtubeId: isLocked ? undefined : video?.youtubeId,
          locked: isLocked,
          lockReason: isLocked ? "Unlocks after the mock" : null,
          progressPct: Math.round(fraction * 100),
          done: videoDone(fraction),
        };
      });

    return {
      course: {
        id: course.id,
        name: course.name,
        nameAs: course.nameAs,
        batchName: course.batch.name,
        teacherName: course.teacher.name ?? "Teacher",
        videoCount: videos.length,
        completionPct,
      },
      courses: allowed,
      items,
    };
  }

  private async loadCourse(courseId: string) {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
      include: {
        batch: { select: { name: true } },
        teacher: { select: { name: true } },
      },
    });
    if (!course) {
      throw new NotFoundException({ code: "NOT_FOUND", message: "Course not found." });
    }
    return course;
  }

  private async hydrate(courseId: string, opts: { includeHidden: boolean; now: Date }) {
    const rows = await this.prisma.timelineItem.findMany({
      where: { courseId },
      orderBy: { position: "asc" },
    });
    const videoIds = rows.filter((row) => row.type === "video").map((row) => row.refId);
    const mockIds = rows.filter((row) => row.type === "mock").map((row) => row.refId);
    const sessionIds = rows.filter((row) => row.type === "session").map((row) => row.refId);
    const fileIds = rows.filter((row) => row.type === "pdf").map((row) => row.refId);

    const [videos, mocks, sessions, files] = await Promise.all([
      this.prisma.video.findMany({
        where: { id: { in: videoIds } },
        include: { chapters: { orderBy: { n: "asc" } } },
      }),
      this.prisma.mock.findMany({
        where: { id: { in: mockIds } },
        include: { _count: { select: { questions: true } } },
      }),
      this.prisma.session.findMany({ where: { id: { in: sessionIds } } }),
      this.prisma.storedFile.findMany({ where: { id: { in: fileIds } } }),
    ]);
    const videoById = new Map(videos.map((video) => [video.id, video]));
    const mockById = new Map(mocks.map((mock) => [mock.id, mock]));
    const sessionById = new Map(sessions.map((session) => [session.id, session]));
    const fileById = new Map(files.map((file) => [file.id, file]));

    return rows
      .filter((row) => opts.includeHidden || itemReleased(row, opts.now))
      .map((row) => {
        const video = row.type === "video" ? videoById.get(row.refId) : undefined;
        const mock = row.type === "mock" ? mockById.get(row.refId) : undefined;
        const session = row.type === "session" ? sessionById.get(row.refId) : undefined;
        const file = row.type === "pdf" ? fileById.get(row.refId) : undefined;
        const title =
          row.title ??
          video?.title ??
          (row.type === "pdf" ? "Notes" : row.type === "mock" ? "Mock test" : "Doubt session");
        return {
          id: row.id,
          type: row.type,
          refId: row.refId,
          position: row.position,
          title,
          label: labelFor(row.type, title, video?.n),
          meta: metaFor(row.type, { video, mock, session, file }),
          status: itemStatus(row, opts.now),
          visible: row.visible,
          releaseAt: row.releaseAt?.toISOString() ?? null,
          freePreview: row.freePreview,
          notifyStudents: row.notifyStudents,
          youtubeId: video?.youtubeId,
          durationS: video?.durationS,
          chapterCount: video?.chapters.length ?? 0,
          videoN: video?.n,
          fileId: file?.id,
          unlockGate: mock?.unlockGate ?? false,
          passMark: mock?.passMark ?? null,
          minutes: mock?.minutes,
          questionCount: mock?._count.questions ?? 0,
          opensAt: mock?.opensAt?.toISOString() ?? null,
          startsAt: session?.startsAt.toISOString() ?? null,
        };
      });
  }
}

function countTypes(items: Array<{ type: string }>) {
  return {
    video: items.filter((item) => item.type === "video").length,
    pdf: items.filter((item) => item.type === "pdf").length,
    mock: items.filter((item) => item.type === "mock").length,
  };
}

function labelFor(type: string, title: string, videoN?: number) {
  if (type === "video") return `Video ${videoN ?? ""} · ${title}`.replace(" ·  ·", " ·");
  if (type === "pdf") return `Notes · ${title}`;
  if (type === "mock") return `Mock · ${title}`;
  return title;
}

function metaFor(
  type: string,
  refs: {
    video?: { durationS: number; chapters: unknown[] };
    mock?: { minutes: number; opensAt: Date | null; _count: { questions: number } };
    session?: { startsAt: Date };
    file?: { mime: string | null };
  },
) {
  if (type === "video" && refs.video) {
    const minutes = Math.round(refs.video.durationS / 60);
    const chapters = refs.video.chapters.length;
    return chapters ? `${minutes} min · ${chapters} chapters` : `${minutes} min`;
  }
  if (type === "pdf") return "PDF";
  if (type === "mock" && refs.mock) {
    const opens = refs.mock.opensAt ? ` · ${shortDay(refs.mock.opensAt)}` : "";
    return `${refs.mock._count.questions} Q · ${refs.mock.minutes} min${opens}`;
  }
  if (type === "session" && refs.session) return sessionWhen(refs.session.startsAt);
  return "";
}

function shortDay(date: Date) {
  return date.toLocaleDateString("en-GB", { timeZone: "Asia/Kolkata", day: "numeric", month: "short" });
}

function sessionWhen(date: Date) {
  const day = date.toLocaleDateString("en-GB", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
    day: "numeric",
    month: "short",
  });
  const time = date.toLocaleTimeString("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
  return `${day} · ${time}`;
}
