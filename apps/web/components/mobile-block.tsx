"use client";

import { useEffect, useState } from "react";

const PLAY_STORE_URL =
  process.env.NEXT_PUBLIC_PLAY_STORE_URL || "https://play.google.com/store/search?q=Scordemy&c=apps";
const APP_STORE_URL =
  process.env.NEXT_PUBLIC_APP_STORE_URL || "https://apps.apple.com/search?term=Scordemy";

function isPhoneOrTablet() {
  if (typeof window === "undefined") return false;
  const ua = navigator.userAgent || "";
  if (/Mobi|iPhone|iPod|iPad|Android|webOS|BlackBerry|IEMobile|Opera Mini|Tablet|PlayBook|Silk/i.test(ua)) {
    return true;
  }
  if (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1) return true;
  const hints = navigator as Navigator & { userAgentData?: { mobile?: boolean } };
  if (hints.userAgentData?.mobile) return true;
  if (window.matchMedia("(max-width: 1100px)").matches) return true;
  if (window.matchMedia("(pointer: coarse)").matches && window.innerWidth <= 1366) return true;
  return false;
}

export function MobileBlock() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let timer: number | undefined;

    function arm() {
      if (timer) window.clearTimeout(timer);
      if (!isPhoneOrTablet()) {
        setOpen(false);
        return;
      }
      timer = window.setTimeout(() => setOpen(true), 3000);
    }

    arm();
    window.addEventListener("resize", arm);
    return () => {
      if (timer) window.clearTimeout(timer);
      window.removeEventListener("resize", arm);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="device-block" role="dialog" aria-modal="true" aria-labelledby="device-block-title">
      <div className="device-block-card">
        <p className="device-block-kicker">Desktop only</p>
        <h2 id="device-block-title">Please use the Scordemy app</h2>
        <p>
          This website is for computer screens. On a phone or tablet, open the Scordemy app instead.
        </p>
        <div className="device-block-actions">
          <a className="device-block-btn android" href={PLAY_STORE_URL}>
            Android user
          </a>
          <a className="device-block-btn ios" href={APP_STORE_URL}>
            iOS user
          </a>
        </div>
      </div>
    </div>
  );
}
