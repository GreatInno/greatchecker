import { useRouter } from "@tanstack/react-router";
import { useEffect } from "react";

const DEFAULT_FAVICON = "/favicon.png";
const MINIMUM_LOADING_MS = 550;
const FRAME_INTERVAL_MS = 70;

const LOADING_FRAMES = Array.from({ length: 12 }, (_, index) => {
  const rotation = index * 30;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="29" fill="#191817"/><circle cx="32" cy="32" r="20" fill="none" stroke="#4b4743" stroke-width="7"/><path d="M32 12a20 20 0 0 1 17.32 10" fill="none" stroke="#e79a4a" stroke-width="7" stroke-linecap="round" transform="rotate(${rotation} 32 32)"/><circle cx="32" cy="32" r="7" fill="#e79a4a"/></svg>`;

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

  useEffect(() => {
    let frame = 0;
    let startedAt = 0;
    let navigationPending = false;
    let frameTimer: ReturnType<typeof setInterval> | undefined;
    let restoreTimer: ReturnType<typeof setTimeout> | undefined;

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
      faviconLink().href = DEFAULT_FAVICON;
    };

    const restoreAfterMinimum = () => {
      clearRestoreTimer();
      const remaining = Math.max(0, MINIMUM_LOADING_MS - (performance.now() - startedAt));
      if (remaining > 0) {
        faviconLink().href = LOADING_FRAMES[frame] ?? DEFAULT_FAVICON;
      }
      restoreTimer = setTimeout(() => {
        if (!navigationPending) restore();
      }, remaining);
    };

    const start = () => {
      startedAt = performance.now();
      clearRestoreTimer();
      faviconLink().href = LOADING_FRAMES[frame] ?? DEFAULT_FAVICON;

      if (frameTimer === undefined) {
        frameTimer = setInterval(() => {
          frame = (frame + 1) % LOADING_FRAMES.length;
          faviconLink().href = LOADING_FRAMES[frame] ?? DEFAULT_FAVICON;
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
      if (frameTimer !== undefined) clearInterval(frameTimer);
      faviconLink().href = DEFAULT_FAVICON;
    };
  }, [router]);

  return null;
}