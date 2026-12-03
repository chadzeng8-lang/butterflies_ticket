type Listener = () => void;

let busy = false;
let hideTimer: ReturnType<typeof setTimeout> | null = null;
const listeners = new Set<Listener>();

/** 导航卡住时的兜底熄灭时间（真正结束靠路由完成后再关） */
const SAFETY_MS = 12000;

function emit() {
  listeners.forEach((listener) => listener());
}

export function getNavigationBusy() {
  return busy;
}

export function subscribeNavigationBusy(listener: Listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function scheduleBusyOff(delayMs: number) {
  if (hideTimer) clearTimeout(hideTimer);
  hideTimer = setTimeout(() => {
    busy = false;
    hideTimer = null;
    emit();
  }, delayMs);
}

/**
 * 开启顶栏进度条。用 microtask 推迟 emit，避免打断同一次 <Link> 点击。
 * 不会在 1s 内自动关掉——等 stopNavigationBusySoon（路由完成）或 safety 兜底。
 */
export function startNavigationBusy(safetyMs = SAFETY_MS) {
  if (hideTimer) {
    clearTimeout(hideTimer);
    hideTimer = null;
  }
  queueMicrotask(() => {
    if (!busy) {
      busy = true;
      emit();
    }
    // 仅作兜底，避免导航失败时进度条一直转
    scheduleBusyOff(safetyMs);
  });
}

/** 路由已切换后稍后再关；页面仍在灌 RSC 时可被外层推迟调用。 */
export function stopNavigationBusySoon(delayMs = 280) {
  if (!busy) return;
  scheduleBusyOff(delayMs);
}
