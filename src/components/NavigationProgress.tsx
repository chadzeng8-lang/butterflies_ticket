"use client";

import { Suspense, useEffect, useSyncExternalStore } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import {
  getNavigationBusy,
  startNavigationBusy,
  stopNavigationBusySoon,
  subscribeNavigationBusy,
} from "@/lib/navigation-busy";

function useNavigationBusy() {
  return useSyncExternalStore(
    subscribeNavigationBusy,
    getNavigationBusy,
    () => false
  );
}

function NavigationClickBinderInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // URL 变了还不够：RSC 内容可能仍在写入。等 DOM 安静后再熄进度条。
  useEffect(() => {
    if (!getNavigationBusy()) return;

    let idleTimer: ReturnType<typeof setTimeout> | null = null;
    let cancelled = false;

    const finish = () => {
      if (cancelled) return;
      stopNavigationBusySoon(160);
    };

    const bumpIdle = () => {
      if (idleTimer) clearTimeout(idleTimer);
      idleTimer = setTimeout(finish, 420);
    };

    const observer = new MutationObserver(bumpIdle);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
    });
    bumpIdle();

    return () => {
      cancelled = true;
      observer.disconnect();
      if (idleTimer) clearTimeout(idleTimer);
    };
  }, [pathname, searchParams]);

  useEffect(() => {
    function navKind(event: MouseEvent | PointerEvent): "hash" | "page" | null {
      if (event.button !== 0) return null;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null;

      const target = event.target;
      if (!(target instanceof Element)) return null;
      const anchor = target.closest("a");
      if (!anchor) return null;

      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("mailto:") || href.startsWith("tel:")) return null;
      if (anchor.target === "_blank" || anchor.hasAttribute("download")) return null;

      if (href.startsWith("#")) return "hash";

      try {
        const url = new URL(href, window.location.href);
        if (url.origin !== window.location.origin) return null;
        if (
          url.pathname === window.location.pathname &&
          url.search === window.location.search &&
          !url.hash
        ) {
          return null;
        }
      } catch {
        return null;
      }
      return "page";
    }

    // pointerdown 先亮；click 冒泡阶段再确认（不 capture，避免打断 Link）
    const onPointerDown = (event: PointerEvent) => {
      const kind = navKind(event);
      if (kind === "page") startNavigationBusy();
      else if (kind === "hash") startNavigationBusy(700);
    };
    const onClick = (event: MouseEvent) => {
      const kind = navKind(event);
      if (kind === "page") startNavigationBusy();
      else if (kind === "hash") startNavigationBusy(700);
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("click", onClick);
    };
  }, []);

  return null;
}

/** 放在 layout：只负责监听点击/路由，不渲染顶栏进度条。 */
export function NavigationBusyBinder() {
  return (
    <Suspense fallback={null}>
      <NavigationClickBinderInner />
    </Suspense>
  );
}

/** 菜单下方的金色进度条。 */
export function HeaderNavigationProgress() {
  const active = useNavigationBusy();

  return (
    <div
      className={`nav-progress nav-progress--header${active ? " is-active" : ""}`}
      role="progressbar"
      aria-hidden={!active}
      aria-busy={active}
      aria-label="页面加载中"
    >
      <span className="nav-progress-bar" />
    </div>
  );
}
