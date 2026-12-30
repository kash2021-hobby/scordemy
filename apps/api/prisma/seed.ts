import { PrismaClient, Role } from "@prisma/client";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { sampleIds } from "../src/types";
import journeyConfig from "./fixtures/journey-config.json";

const prisma = new PrismaClient();

const adminId = "01900000-0000-7000-8000-000000000001";
const teacherId = "01900000-0000-7000-8000-000000000002";
const counselorId = "01900000-0000-7000-8000-000000000003";
const paidStudentId = "01900000-0000-7000-8000-000000000004";
const freeStudentId = "01900000-0000-7000-8000-000000000005";
const chapterMotionId = "01900000-0000-7000-8000-000000000013";
const chapterFrictionId = "01900000-0000-7000-8000-000000000014";
const timelineId = "01900000-0000-7000-8000-000000000015";
const grantId = "01900000-0000-7000-8000-000000000016";
const videoTwoId = "01900000-0000-7000-8000-000000000017";
const mockId = "01900000-0000-7000-8000-000000000018";
const sessionId = "01900000-0000-7000-8000-000000000019";
const journeyConfigId = "01900000-0000-7000-8000-000000000020";
const mockTimelineId = "01900000-0000-7000-8000-000000000021";
const videoTwoTimelineId = "01900000-0000-7000-8000-000000000022";
const sessionTimelineId = "01900000-0000-7000-8000-000000000023";
const paymentOneId = "01900000-0000-7000-8000-000000000024";
const paymentTwoId = "01900000-0000-7000-8000-000000000025";
const instalmentIds = [
  "01900000-0000-7000-8000-000000000026",
  "01900000-0000-7000-8000-000000000027",
  "01900000-0000-7000-8000-000000000028",
  "01900000-0000-7000-8000-000000000029",
  "01900000-0000-7000-8000-000000000030",
];

async function main() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Refusing to seed while NODE_ENV is production.");
  }

  await prisma.$executeRawUnsafe(`
    TRUNCATE TABLE
      home_items,
      replan_activations,
      study_pauses,
      coin_ledger,
      plan_tasks,
      plan_days,
      journey_enrolments,
      journey_configs,
      refresh_tokens,
      otp_challenges,
      audit_log,
      events,
      logins,
      notifications,
      calls,
      followups,
      leads,
      enrolments,
      instalments,
      payments,
      access_grants,
      free_lesson_views,
      free_courses,
      gk_reads,
      gk_chapters,
      attempts,
      questions,
      mocks,
      schedule,
      sessions,
      doubt_votes,
      doubts,
      doubt_clusters,
      watch_intervals,
      video_progress,
      chapters,
      videos,
      timeline_items,
      courses,
      batches,
      files,
      users
    RESTART IDENTITY CASCADE
  `);

  await prisma.user.createMany({
    data: [
      { id: adminId, phone: sampleIds.adminPhone, name: "Admin", role: Role.admin, lang: "en" },
      { id: teacherId, phone: sampleIds.teacherPhone, name: "Kaushik Sir", role: Role.teacher, lang: "en" },
      {
        id: counselorId,
        phone: sampleIds.counselorPhone,
        name: "Pranjal Das",
        role: Role.counselor,
        lang: "en",
      },
      {
        id: paidStudentId,
        phone: sampleIds.paidStudentPhone,
        name: "Ankita Bora",
        district: "Guwahati",
        role: Role.student,
        plan: "paid",
        lang: "en",
        leadSource: "seed",
      },
      {
        id: freeStudentId,
        phone: sampleIds.freeStudentPhone,
        name: "Hemanta Boro",
        district: "Kokrajhar",
        role: Role.student,
        plan: "free",
        lang: "en",
        leadSource: "seed",
      },
    ],
  });

  await prisma.batch.create({
    data: {
      id: sampleIds.batchId,
      name: "ADRE 3.0 · Batch II",
      exam: "ADRE",
      price: 4999,
      mrp: 6999,
      language: "bilingual",
    },
  });

  await prisma.course.create({
    data: {
      id: sampleIds.courseId,
      batchId: sampleIds.batchId,
      name: "General Science",
      nameAs: "সাধাৰণ বিজ্ঞান",
      teacherId,
      color: "#1B60D8",
    },
  });

  await prisma.video.create({
    data: {
      id: sampleIds.videoId,
      courseId: sampleIds.courseId,
      n: 1,
      title: "Laws of Motion",
      youtubeId: "scordemy-laws-of-motion",
      durationS: 48 * 60,
    },
  });

  await prisma.video.create({
    data: {
      id: videoTwoId,
      courseId: sampleIds.courseId,
      n: 2,
      title: "Work, Energy & Power",
      youtubeId: "scordemy-work-energy-power",
      durationS: 52 * 60,
    },
  });

  await prisma.chapter.createMany({
    data: [
      { id: chapterMotionId, videoId: sampleIds.videoId, n: 1, title: "Laws of Motion", startS: 0 },
      { id: chapterFrictionId, videoId: sampleIds.videoId, n: 2, title: "Friction", startS: 7 * 60 + 35 },
    ],
  });

  await prisma.mock.create({
    data: {
      id: mockId,
      courseId: sampleIds.courseId,
      afterVideoId: sampleIds.videoId,
      minutes: 30,
      opensAt: new Date("2026-11-30T00:30:00Z"),
      closesAt: new Date("2027-12-31T18:30:00Z"),
      unlockGate: true,
      passMark: null,
    },
  });

  // Sample MCQs so the seeded "Motion & Energy" mock is actually startable.
  // approved: true — the mock engine only serves approved questions.
  await prisma.question.createMany({
    data: [
      {
        mockId,
        position: 1,
        text: "A body stays at rest or keeps moving in a straight line unless…",
        options: [
          "a net force acts on it",
          "its mass increases",
          "friction disappears",
          "it reaches terminal velocity",
        ],
        answerIdx: 0,
        explanation: "Newton's first law: motion changes only when a net force acts.",
        difficulty: "basic",
        approved: true,
      },
      {
        mockId,
        position: 2,
        text: "A force of 20 N moves a 4 kg body. What is the acceleration?",
        options: ["5 m/s²", "8 m/s²", "2 m/s²", "0.2 m/s²"],
        answerIdx: 0,
        explanation: "a = F/m = 20 / 4 = 5 m/s². Convert to kg and m/s² before substituting.",
        difficulty: "basic",
        approved: true,
      },
      {
        mockId,
        position: 3,
        text: "Every action has…",
        options: [
          "an equal and opposite reaction",
          "a greater reaction over time",
          "no reaction if the body is light",
          "a reaction only in fluids",
        ],
        answerIdx: 0,
        explanation: "Newton's third law: action and reaction are equal and opposite.",
        difficulty: "basic",
        approved: true,
      },
      {
        mockId,
        position: 4,
        text: "A 60 N force acts through 10 m in 2 s. What is the power delivered?",
        options: ["300 W", "150 W", "30 W", "600 W"],
        answerIdx: 0,
        explanation: "Work = F·d = 600 J; Power = Work/time = 600 / 2 = 300 W.",
        difficulty: "intermediate",
        approved: true,
      },
      {
        mockId,
        position: 5,
        text: "Friction on a body rolling without slipping acts at the point of contact as…",
        options: [
          "static friction",
          "kinetic friction",
          "viscous drag",
          "no friction at all",
        ],
        answerIdx: 0,
        explanation: "Rolling without slipping means no relative motion at the contact point, so friction is static.",
        difficulty: "intermediate",
        approved: true,
      },
    ],
  });

  await prisma.session.create({
    data: {
      id: sessionId,
      courseId: sampleIds.courseId,
      videoId: sampleIds.videoId,
      teacherId,
      startsAt: new Date("2026-11-29T12:30:00Z"),
      status: "scheduled",
    },
  });

  await prisma.schedule.createMany({
    data: [
      {
        id: sampleIds.scheduleClassId,
        courseId: sampleIds.courseId,
        teacherId,
        type: "class",
        title: "Video 2 · Work, Energy & Power",
        startsAt: new Date("2026-12-18T11:30:00Z"),
        topics: ["Work", "Kinetic energy", "Power"],
      },
      {
        id: sampleIds.scheduleSessionId,
        courseId: sampleIds.courseId,
        teacherId,
        type: "session",
        title: "Doubt session · Video 1",
        startsAt: new Date("2026-12-19T12:30:00Z"),
        topics: ["Laws of Motion", "Friction"],
      },
    ],
  });

  await prisma.timelineItem.createMany({
    data: [
      {
        id: timelineId,
        courseId: sampleIds.courseId,
        type: "video",
        refId: sampleIds.videoId,
        position: 1,
        title: "Laws of Motion",
        releaseAt: new Date("2026-11-01T00:30:00Z"),
        visible: true,
      },
      {
        id: mockTimelineId,
        courseId: sampleIds.courseId,
        type: "mock",
        refId: mockId,
        position: 2,
        title: "Motion & Energy",
        releaseAt: new Date("2026-11-30T00:30:00Z"),
        visible: true,
      },
      {
        id: videoTwoTimelineId,
        courseId: sampleIds.courseId,
        type: "video",
        refId: videoTwoId,
        position: 3,
        title: "Work, Energy & Power",
        releaseAt: new Date("2026-11-19T00:30:00Z"),
        visible: true,
      },
      {
        id: sessionTimelineId,
        courseId: sampleIds.courseId,
        type: "session",
        refId: sessionId,
        position: 4,
        title: "Doubt session · Video 1",
        releaseAt: new Date("2026-11-29T12:30:00Z"),
        visible: true,
      },
    ],
  });

  await writeSeedPdf(sampleIds.notesFileId, "Laws of Motion — notes", [
    "A body stays at rest, or keeps moving in a straight line, unless a net force acts on it.",
    "Force = mass × acceleration. Convert to kg and m/s² before substituting.",
    "Every action has an equal and opposite reaction.",
  ]);
  await prisma.video.update({
    where: { id: sampleIds.videoId },
    data: { pdfId: sampleIds.notesFileId },
  });
  await writeSeedPdf(sampleIds.gkFileId, "Assam Cabinet approves Orunodoi 3.0 expansion", [
    "Today's current affairs notes for the batch.",
    "Read the scheme name, the date, and the department before the mock.",
  ]);

  await prisma.timelineItem.create({
    data: {
      id: sampleIds.notesTimelineId,
      courseId: sampleIds.courseId,
      type: "pdf",
      refId: sampleIds.notesFileId,
      position: 1.5,
      title: "Laws of Motion — notes",
      releaseAt: new Date("2026-11-01T00:30:00Z"),
      visible: true,
    },
  });

  await prisma.gkChapter.create({
    data: {
      id: sampleIds.gkChapterId,
      date: new Date("2026-12-19"),
      title: "Assam Cabinet approves Orunodoi 3.0 expansion",
      pdfId: sampleIds.gkFileId,
      pages: 2,
      tags: ["Assam", "schemes"],
      audience: "paid",
      publishedAt: new Date("2026-12-19T00:30:00Z"),
    },
  });

  await prisma.accessGrant.create({
    data: {
      id: grantId,
      userId: paidStudentId,
      scopeType: "batch",
      scopeId: sampleIds.batchId,
      until: new Date("2027-03-04T18:30:00Z"),
      grantedById: adminId,
      reason: "Seed grant",
    },
  });

  await prisma.enrolment.create({
    data: {
      userId: paidStudentId,
      batchId: sampleIds.batchId,
      totalFee: 4999,
      counselorId,
    },
  });

  await prisma.payment.createMany({
    data: [
      {
        id: paymentOneId,
        userId: paidStudentId,
        batchId: sampleIds.batchId,
        amount: 1000,
        mode: "UPI",
        ref: "seed_pay_1",
        at: new Date("2026-11-05T06:00:00Z"),
      },
      {
        id: paymentTwoId,
        userId: paidStudentId,
        batchId: sampleIds.batchId,
        amount: 1000,
        mode: "UPI",
        ref: "seed_pay_2",
        at: new Date("2026-12-05T06:00:00Z"),
      },
    ],
  });

  await prisma.instalment.createMany({
    data: [
      { id: instalmentIds[0], userId: paidStudentId, batchId: sampleIds.batchId, amount: 1000, dueDate: new Date("2026-11-05"), status: "paid" },
      { id: instalmentIds[1], userId: paidStudentId, batchId: sampleIds.batchId, amount: 1000, dueDate: new Date("2026-12-05"), status: "paid" },
      { id: instalmentIds[2], userId: paidStudentId, batchId: sampleIds.batchId, amount: 1000, dueDate: new Date("2027-01-05"), status: "due" },
      { id: instalmentIds[3], userId: paidStudentId, batchId: sampleIds.batchId, amount: 1000, dueDate: new Date("2027-02-05"), status: "due" },
      { id: instalmentIds[4], userId: paidStudentId, batchId: sampleIds.batchId, amount: 999, dueDate: new Date("2027-03-05"), status: "due" },
    ],
  });

  // Sample Home cards. The admin screen that edits these is B11.
  await prisma.homeItem.createMany({
    data: [
      {
        kind: "promo",
        title: "ADRE 3.0 · Batch II",
        sub: "Classes, notes and mock tests in one place",
        kicker: "Sample",
        meta: "Assamese and English",
        theme: "blue",
        link: "/student/batch",
        position: 1,
        live: true,
      },
      {
        kind: "promo",
        title: "Motion & Energy mock",
        sub: "5 questions · 30 minutes",
        kicker: "Sample",
        meta: "Open now",
        theme: "mint",
        link: `/student/mocks?mock=${mockId}`,
        position: 2,
        live: true,
      },
      {
        kind: "trending",
        title: "General Science",
        titleAs: "সাধাৰণ বিজ্ঞান",
        meta: "2 videos",
        theme: "sky",
        link: `/student/batch?courseId=${sampleIds.courseId}`,
        position: 1,
        live: true,
      },
      {
        kind: "trending",
        title: "The Scordemy CA Book",
        meta: "GK & CA",
        theme: "indigo",
        link: "/student/gk",
        position: 2,
        live: true,
      },
    ],
  });

  await prisma.journeyConfig.create({
    data: {
      id: journeyConfigId,
      version: 1,
      body: journeyConfig,
    },
  });

  await prisma.lead.create({
    data: {
      userId: freeStudentId,
      status: "open",
    },
  });

  await prisma.login.createMany({
    data: [
      { userId: paidStudentId, at: new Date("2026-12-10T04:30:00Z"), device: "seed" },
      { userId: paidStudentId, at: new Date("2026-12-16T04:30:00Z"), device: "seed" },
      { userId: paidStudentId, at: new Date("2026-12-19T04:30:00Z"), device: "seed" },
    ],
  });
}

async function writeSeedPdf(fileId: string, title: string, lines: string[]) {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const pages = fileId === sampleIds.notesFileId ? 12 : 2;
  for (let n = 1; n <= pages; n += 1) {
    const page = pdf.addPage([420, 640]);
    page.drawText(title, { x: 36, y: 590, size: 14, font: bold, color: rgb(0.05, 0.11, 0.16) });
    page.drawText(`Page ${n} of ${pages}`, { x: 36, y: 568, size: 10, font, color: rgb(0.36, 0.42, 0.49) });
    lines.forEach((line, index) => {
      page.drawText(line, { x: 36, y: 530 - index * 22, size: 11, font, color: rgb(0.16, 0.22, 0.29) });
    });
  }
  const bytes = Buffer.from(await pdf.save());
  const key = `${fileId}/notes.pdf`;
  const path = join(process.cwd(), ".storage", key);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, bytes);
  await prisma.storedFile.create({
    data: { id: fileId, bucketKey: key, mime: "application/pdf" },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
