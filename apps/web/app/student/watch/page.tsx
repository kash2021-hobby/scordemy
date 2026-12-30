"use client";

import { YoutubePlayer } from "../../../components/youtube-player";
import { useI18n } from "../../../lib/i18n-context";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function WatchInner() {
  const params = useSearchParams();
  const { t } = useI18n();
  const courseId = params.get("courseId") ?? "";
  const videoId = params.get("videoId") ?? "";
  if (!courseId || !videoId) {
    return (
      <p style={{ color: "#5b6b7e", fontSize: 14 }}>
        {t("openVideoFrom")} <Link href="/student/batch">{t("myBatch")}</Link>
      </p>
    );
  }
  return <YoutubePlayer courseId={courseId} videoId={videoId} />;
}

export default function StudentWatchPage() {
  return (
    <Suspense fallback={null}>
      <WatchInner />
    </Suspense>
  );
}
