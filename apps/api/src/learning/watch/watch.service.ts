import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import type { AuthPayload } from "../../auth/current-user";
import { EventsService } from "../../events/events.service";
import { PrismaService } from "../../prisma/prisma.service";
import { lockedVideoIds, type GateItem } from "../../timeline/timeline.logic";
import { youtubeIdIfEntitled } from "../../access/youtube-id.logic";
import { ReportWatchDto } from "./watch.dto";
import { applyIntervals, watchStreakDays, type Span } from "./watch.logic";

/**
 * S05 · Watch-interval progress (learning track).
 *
 * The client posts its watched ranges every ~10 s (Handbook 6.3). The server is
 * the only place progress is trusted: it keeps the raw rows (the nightly merge
 * job on the growth track rolls them up), and maintains the per-video
 * `video_progress` summary the timeline ring and completion math read.
 */
@Injectable()
export class WatchService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly events: EventsService,
  ) {}

  /** Player payload: youtube id only after access + unlock-gate. */
  async play(user: AuthPayload, courseId: string, videoId: string) {
    const video = await this.loadVideo(courseId, videoId);
    if (await this.videoLocked(user.sub, courseId, videoId)) {
      throw new ForbiddenException({ code: "LOCKED", message: "Unlocks after the mock." });
    }
    const chapters = await this.prisma.chapter.findMany({
      where: { videoId },
      orderBy: { n: "asc" },
      select: { n: true, title: true, startS: true },
    });
    const progress = await this.resume(user, courseId, videoId);
    return {
      ...progress,
      n: video.n,
      courseName: video.course.name,
      courseNameAs: video.course.nameAs,
      title: video.title,
      youtubeId: youtubeIdIfEntitled({ hasAccess: true, locked: false, youtubeId: video.youtubeId }),
      pdfId: video.pdfId,
      chapters,
    };
  }

  /** Accept a batch of watched ranges; store the raw rows, update the summary. */
  async report(user: AuthPayload, courseId: string, videoId: string, body: ReportWatchDto) {
    if (await this.videoLocked(user.sub, courseId, videoId)) {
      throw new ForbiddenException({ code: "LOCKED", message: "Unlocks after the mock." });
    }
    const video = await this.loadVideo(courseId, videoId);

    const raw = [...(body.intervals ?? []), ...(body.ranges ?? [])];
    const batch: Span[] = raw
      .map((span) => {
        const start = span.start ?? span.startS ?? 0;
        const end = span.end ?? span.endS ?? 0;
        return [start, end] as Span;
      })
      .filter((span) => Number.isInteger(span[0]) && Number.isInteger(span[1]) && span[1] > span[0]);
    if (batch.length === 0) {
      throw new BadRequestException({ code: "VALIDATION", message: "Send at least one interval with end after start." });
    }

    // The stored rows are the history; a batch may overlap them (resume /
    // offline catch-up). Merging across both is what keeps the count honest.
    const history = await this.prisma.watchInterval.findMany({
      where: { userId: user.sub, videoId },
      select: { startS: true, endS: true },
    });

    await this.prisma.watchInterval.createMany({
      data: batch.map((span) => ({
        userId: user.sub,
        videoId,
        startS: Math.max(0, Math.min(span[0], video.durationS)),
        endS: Math.max(0, Math.min(span[1], video.durationS)),
      })),
    });

    const state = applyIntervals(
      (await this.prisma.videoProgress.findUnique({
        where: { userId_videoId: { userId: user.sub, videoId } },
      }))?.lastPosS ?? 0,
      [...history.map((row) => [row.startS, row.endS] as Span), ...batch],
      video.durationS,
    );
    await this.prisma.videoProgress.upsert({
      where: { userId_videoId: { userId: user.sub, videoId } },
      create: { userId: user.sub, videoId, ...state },
      update: state,
    });
    await this.events.emit(user.sub, "watch", {
      courseId,
      videoId,
      uniqueSeconds: state.uniqueSeconds,
      fraction: state.fraction,
    });

    return this.snapshot(videoId, state, video.durationS);
  }

  /** Day streak for the home chip. Looks back one year. */
  async streak(user: AuthPayload) {
    const now = new Date();
    const ticks = await this.prisma.watchInterval.findMany({
      where: { userId: user.sub, at: { gte: new Date(now.getTime() - 366 * 24 * 60 * 60 * 1000) } },
      select: { at: true, videoId: true, startS: true, endS: true },
    });
    return { days: watchStreakDays(ticks, now) };
  }

  /** The resume snapshot the player asks for when it opens. */
  async resume(user: AuthPayload, courseId: string, videoId: string) {
    const video = await this.loadVideo(courseId, videoId);
    const progress = await this.prisma.videoProgress.findUnique({
      where: { userId_videoId: { userId: user.sub, videoId } },
    });
    if (!progress) {
      return this.snapshot(videoId, { uniqueSeconds: 0, fraction: 0, lastPosS: 0 }, video.durationS);
    }
    return this.snapshot(videoId, progress, video.durationS);
  }

  private async loadVideo(courseId: string, videoId: string) {
    const video = await this.prisma.video.findFirst({
      where: { id: videoId, courseId },
      select: { id: true, n: true, title: true, youtubeId: true, durationS: true, pdfId: true, course: { select: { name: true, nameAs: true } } },
    });
    if (!video) {
      throw new NotFoundException({ code: "NOT_FOUND", message: "Video not found in this course." });
    }
    return video;
  }

  private async videoLocked(userId: string, courseId: string, videoId: string) {
    const now = new Date();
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
    const gates: GateItem[] = raw.map((item) => ({
      id: item.id,
      type: item.type,
      refId: item.refId,
      visible: item.visible,
      releaseAt: item.releaseAt,
      unlockGate: item.type === "mock" ? mockGate.get(item.refId) : false,
    }));
    return lockedVideoIds(gates, new Set(submitted.map((row) => row.mockId)), now).has(videoId);
  }

  private snapshot(
    videoId: string,
    row: { uniqueSeconds: number; fraction: number; lastPosS: number },
    durationS: number,
  ) {
    return {
      videoId,
      durationS,
      lastPosS: row.lastPosS,
      uniqueSeconds: row.uniqueSeconds,
      fraction: row.fraction,
      progressPct: Math.round(row.fraction * 100),
    };
  }
}
