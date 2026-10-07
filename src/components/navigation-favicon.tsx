import { useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";

const DEFAULT_FAVICON = "/favicon-great-media.png";
const MINIMUM_LOADING_MS = 550;
const FRAME_INTERVAL_MS = 28;
const PROGRESS_SETTLE_MS = 180;

type ProgressPhase = "hidden" | "starting" | "moving" | "waiting" | "complete";

const PROGRESS_WIDTH: Record<ProgressPhase, string> = {
  hidden: "w-0",
  starting: "w-[12%]",
  moving: "w-[72%]",
  waiting: "w-[88%]",
  complete: "w-full",
};

// Clean ring spinner: faint full track + bright brand arc with a fading tail,
// the same style browsers and report tools use for "processing".
const SPINNER_FRAME_COUNT = 36;
const SPINNER_RADIUS = 24;
const SPINNER_CIRCUMFERENCE = 2 * Math.PI * SPINNER_RADIUS;

const LOADING_FRAMES = Array.from({ length: SPINNER_FRAME_COUNT }, (_, index) => {
  const rotation = (index * 360) / SPINNER_FRAME_COUNT - 90;
  const head = SPINNER_CIRCUMFERENCE * 0.22;
  const tail = SPINNER_CIRCUMFERENCE * 0.38;
  const ring = (length: number, offset: number, color: string, opacity: number) =>
    `<circle cx="32" cy="32" r="${SPINNER_RADIUS}" fill="none" stroke="${color}" stroke-opacity="${opacity}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${length} ${SPINNER_CIRCUMFERENCE}" stroke-dashoffset="${offset}" transform="rotate(${rotation} 32 32)"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="${SPINNER_RADIUS}" fill="none" stroke="#94a3b8" stroke-opacity="0.28" stroke-width="7"/>${ring(tail, 0, "#078B63", 0.35)}${ring(head, -(tail - head), "#078B63", 1)}</svg>`;

  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
});

function faviconLink() {
  let link = document.querySelector<HTMLLinkElement>("#navigation-favicon");

  if (!link) {
    link = document.createElement("link");
    link.id = "navigation-favicon";
    link.rel = "icon";
    link.type = "image/svg+xml";
    link.href = DEFAULT_FAVICON;
    document.head.append(link);
  }

  return link;
}

function setFavicon(href: string, type: string) {
  const link = faviconLink();
  link.type = type;
  link.href = href;
}

function isInternalNavigationClick(event: MouseEvent) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
    return false;
  }

  const target = event.target;
  if (!(target instanceof Element)) return false;

  const anchor = target.closest<HTMLAnchorElement>("a[href]");
  if (!anchor || anchor.hasAttribute("download")) return false;

  try {
    const destination = new URL(anchor.href, window.location.href);
    return destination.origin === window.location.origin;
  } catch {
    return false;
  }
}

export function NavigationFavicon() {
  const router = useRouter();
  const [progressPhase, setProgressPhase] = useState<ProgressPhase>("hidden");

  useEffect(() => {
    let frame = 0;
    let startedAt = 0;
    let navigationPending = false;
    let frameTimer: ReturnType<typeof setInterval> | undefined;
    let restoreTimer: ReturnType<typeof setTimeout> | undefined;
    let progressTimer: ReturnType<typeof setTimeout> | undefined;
    let hideProgressTimer: ReturnType<typeof setTimeout> | undefined;
    let progressFrame: number | undefined;

    const clearProgressTimers = () => {
      if (progressTimer !== undefined) clearTimeout(progressTimer);
      if (hideProgressTimer !== undefined) clearTimeout(hideProgressTimer);
      if (progressFrame !== undefined) cancelAnimationFrame(progressFrame);
      progressTimer = undefined;
      hideProgressTimer = undefined;
      progressFrame = undefined;
    };

    const startProgress = () => {
      clearProgressTimers();
      setProgressPhase("starting");
      progressFrame = requestAnimationFrame(() => {
        setProgressPhase("moving");
        progressTimer = setTimeout(() => setProgressPhase("waiting"), 240);
      });
    };

    const completeProgress = () => {
      setProgressPhase("complete");
      hideProgressTimer = setTimeout(() => setProgressPhase("hidden"), PROGRESS_SETTLE_MS);
    };

    const clearRestoreTimer = () => {
      if (restoreTimer !== undefined) {
        clearTimeout(restoreTimer);
        restoreTimer = undefined;
      }
    };

    const restore = () => {
      clearRestoreTimer();
      if (frameTimer !== undefined) {
        clearInterval(frameTimer);
        frameTimer = undefined;
      }
      setFavicon(DEFAULT_FAVICON, "image/png");
      completeProgress();
    };

    const restoreAfterMinimum = () => {
      clearRestoreTimer();
      const remaining = Math.max(0, MINIMUM_LOADING_MS - (performance.now() - startedAt));
      if (remaining > 0) {
        setFavicon(LOADING_FRAMES[frame] ?? DEFAULT_FAVICON, "image/svg+xml");
      }
      restoreTimer = setTimeout(() => {
        if (!navigationPending) restore();
      }, remaining);
    };

    const start = () => {
      startedAt = performance.now();
      clearRestoreTimer();
      setFavicon(LOADING_FRAMES[frame] ?? DEFAULT_FAVICON, "image/svg+xml");
      startProgress();

      if (frameTimer === undefined) {
        frameTimer = setInterval(() => {
          frame = (frame + 1) % LOADING_FRAMES.length;
          setFavicon(LOADING_FRAMES[frame] ?? DEFAULT_FAVICON, "image/svg+xml");
        }, FRAME_INTERVAL_MS);
      }
    };

    const handleClick = (event: MouseEvent) => {
      if (!isInternalNavigationClick(event)) return;
      navigationPending = false;
      start();
      restoreAfterMinimum();
    };

    document.addEventListener("click", handleClick, true);

    const unsubscribeBeforeNavigate = router.subscribe("onBeforeNavigate", () => {
      navigationPending = true;
      start();
    });
    const unsubscribeResolved = router.subscribe("onResolved", () => {
      navigationPending = false;
      restoreAfterMinimum();
    });

    return () => {
      document.removeEventListener("click", handleClick, true);
      unsubscribeBeforeNavigate();
      unsubscribeResolved();
      clearRestoreTimer();
      clearProgressTimers();
      if (frameTimer !== undefined) clearInterval(frameTimer);
      faviconLink().href = DEFAULT_FAVICON;
    };
  }, [router]);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-x-0 top-0 z-[100] h-[3px] overflow-hidden transition-opacity duration-200 motion-reduce:transition-none ${
        progressPhase === "hidden" ? "opacity-0" : "opacity-100"
      }`}
    >
      <div
        className={`bg-navigation-progress h-full shadow-[0_0_10px_var(--color-navigation-progress)] transition-[width] duration-500 ease-out motion-reduce:duration-0 ${PROGRESS_WIDTH[progressPhase]}`}
      />
    </div>
  );
}