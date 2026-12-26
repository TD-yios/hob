import RFB from "@novnc/novnc";
import { desktopVncUrl } from "./desktop-vnc.ts";

/**
 * 一块屏幕的画面。只看、接管、全屏是几个组件，换来换去时画面接着用：
 * 上一个组件刚松手的连接直接接过来，不重新连；非得新建时，先垫着最后一帧，等新画面画出来再撤。
 */
export interface DesktopLink {
  rfb: RFB;
  /** 打开时手上就有画面（接过来的，或垫着最后一帧），不用显示「正在连接」 */
  carried: boolean;
  /** 组件不用它了：等一小会儿看有没有人接手，没有就断开 */
  close(): void;
}

interface Live { rfb: RFB; host: HTMLDivElement; screen: string; preview: boolean; ready: boolean; idle?: ReturnType<typeof setTimeout> }
const lives = new Set<Live>();
const HANDOVER_MS = 500;

/** 这块屏幕现在有没有正连着的画面。 */
export function desktopLive(screen: string): boolean {
  return [...lives].some((live) => live.screen === screen && live.ready);
}

export function openDesktopLink(target: HTMLElement, { id, screen, preview = false, on }: { id: string; screen: string; preview?: boolean; on: Record<string, (event: Event) => void> }): DesktopLink {
  let live = [...lives].find((entry) => entry.idle && entry.screen === screen && entry.preview === preview);
  const last = live ? undefined : [...lives].find((entry) => entry.screen === screen && entry.ready);
  const adopted = Boolean(live);
  if (live) {
    clearTimeout(live.idle);
    live.idle = undefined;
    target.append(live.host);
  } else {
    const host = document.createElement("div");
    host.className = "desktop-link";
    target.append(host);
    const made: Live = { rfb: new RFB(host, desktopVncUrl(id, screen, preview)), host, screen, preview, ready: false };
    made.rfb.addEventListener("connect", () => { made.ready = true; });
    made.rfb.addEventListener("disconnect", () => { clearTimeout(made.idle); lives.delete(made); });
    lives.add(made);
    if (last) holdLastFrame(last.host, host);
    live = made;
  }
  const { rfb, host, ready } = live;
  for (const [type, fn] of Object.entries(on)) rfb.addEventListener(type, fn);
  if (adopted && ready) queueMicrotask(() => { if (!closed) on.connect?.(new Event("connect")); });
  let closed = false;
  const mine = live;
  return {
    rfb,
    carried: adopted ? ready : Boolean(last),
    close() {
      if (closed) return;
      closed = true;
      for (const [type, fn] of Object.entries(on)) rfb.removeEventListener(type, fn);
      rfb.viewOnly = true;
      if (!lives.has(mine)) { host.remove(); return; }
      mine.idle = setTimeout(() => { lives.delete(mine); host.remove(); rfb.disconnect(); }, HANDOVER_MS);
    },
  };
}

/** 新画面画出来之前盖着旧画面的最后一帧。 */
function holdLastFrame(from: HTMLElement, host: HTMLElement): void {
  const source = from.querySelector("canvas");
  if (!source?.width || !source.height) return;
  const still = document.createElement("canvas");
  still.className = "desktop-still";
  still.width = source.width;
  still.height = source.height;
  still.getContext("2d")!.drawImage(source, 0, 0);
  host.append(still);
  const since = Date.now();
  const timer = setInterval(() => {
    const canvas = host.querySelector<HTMLCanvasElement>("canvas:not(.desktop-still)");
    // 没画过的地方是透明的
    const painted = canvas?.width && canvas.getContext("2d")!.getImageData(canvas.width >> 1, canvas.height >> 1, 1, 1).data[3];
    if (!painted && Date.now() - since < 8_000) return;
    clearInterval(timer);
    still.remove();
  }, 50);
}
