import { PrismaClient, Role } from "@prisma/client";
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
const journeyConfigId = "01900000-0000-7000-8000-000000000020";

async function main() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Refusing to seed while NODE_ENV is production.");
  }

  await prisma.$executeRawUnsafe(`
    TRUNCATE TABLE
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

  await prisma.chapter.createMany({
    data: [
      { id: chapterMotionId, videoId: sampleIds.videoId, n: 1, title: "Laws of Motion", startS: 0 },
      { id: chapterFrictionId, videoId: sampleIds.videoId, n: 2, title: "Friction", startS: 7 * 60 + 35 },
    ],
  });

  await prisma.timelineItem.create({
    data: {
      id: timelineId,
      courseId: sampleIds.courseId,
      type: "video",
      refId: sampleIds.videoId,
      position: 1,
      releaseAt: new Date("2026-11-01T00:30:00Z"),
      visible: true,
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
