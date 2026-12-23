"use client";

import { YoutubePlayer } from "../../../components/youtube-player";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function WatchInner() {
  const params = useSearchParams();
  const courseId = params.get("courseId") ?? "";
  const videoId = params.get("videoId") ?? "";
  if (!courseId || !videoId) {
    return (
      <p style={{ color: "#5b6b7e", fontSize: 14 }}>
        Open a video from <Link href="/student/batch">My batch</Link>.
      </p>
    );
  }
  return <YoutubePlayer courseId={courseId} videoId={videoId} />;
}

export default function StudentWatchPage() {
  return (
    <Suspense fallback={<p style={{ color: "#5b6b7e" }}>Loading player…</p>}>
      <WatchInner />
    </Suspense>
  );
}
