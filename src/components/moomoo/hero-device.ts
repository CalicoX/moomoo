import type { DeviceSpin } from "@/lib/device-spin/create-scene";

const TAU = Math.PI * 2;
/** Matches HERO_YAW in the scene: adding it back faces the phone straight on. */
const FACE_FRONT = (12 * Math.PI) / 180;
const INTRO_MS = 1800;
const IDLE_RAMP_MS = 1400;
/** A real unmount disposes after this; StrictMode re-attaches well before it. */
const PARK_MS = 120;

type Phase = "loading" | "intro" | "live" | "failed";

function clamp(value: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value));
}

function easeInOut(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

function easeOut(t: number) {
  return 1 - (1 - t) ** 4;
}

/**
 * The cover's 3D phone renderer. Lives outside React so a StrictMode
 * remount re-attaches instead of tearing the GPU context down.
 */
class HeroDevice {
  readonly canvas: HTMLCanvasElement;
  private spin: DeviceSpin | null = null;
  private phase: Phase = "loading";
  private phaseStart = 0;
  private liveStart = 0;
  private raf = 0;
  private visible = true;
  private disposed = false;
  private host: HTMLElement | null = null;
  private slot: HTMLElement | null = null;
  private root: HTMLElement | null = null;
  private pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  private scroll = 0;
  private cleanup: (() => void)[] = [];
  private readonly mobile: boolean;
  private readonly reduce: boolean;
  /** The canvas covers only the phone (plus room to sway) once it has landed. */
  private framed = false;
  parkTimer = 0;

  constructor({ mobile, reduce }: { mobile: boolean; reduce: boolean }) {
    this.reduce = reduce;
    this.mobile = mobile;
    this.canvas = document.createElement("canvas");
    this.canvas.className = "moo-hero-canvas";
    this.canvas.setAttribute("role", "img");
    this.canvas.setAttribute("aria-label", "Moomoo 账户首页 3D 手机模型");
  }

  attach(host: HTMLElement, slot: HTMLElement, root: HTMLElement) {
    window.clearTimeout(this.parkTimer);
    this.host = host;
    this.slot = slot;
    this.root = root;
    if (this.canvas.parentNode !== host) host.appendChild(this.canvas);
    this.mark();

    if (this.phase === "loading" && !this.spin) {
      this.boot();
    }

    const resize = new ResizeObserver(() => {
      if (!this.spin) return;
      if (this.framed) {
        this.fitWindow();
      } else {
        this.spin.resize();
      }
      this.syncPlacement();
    });
    resize.observe(host);
    resize.observe(slot);
    const io = new IntersectionObserver(([entry]) => {
      this.visible = entry?.isIntersecting ?? false;
      this.spin?.setActive(this.visible);
      if (this.visible) this.start();
    });
    io.observe(root);
    const onPointer = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      this.pointer.x = clamp((event.clientX / window.innerWidth) * 2 - 1, -1, 1);
      this.pointer.y = clamp((event.clientY / window.innerHeight) * 2 - 1, -1, 1);
      this.start();
    };
    const onScroll = () => {
      const box = root.getBoundingClientRect();
      this.scroll = clamp(-box.top / Math.max(1, box.height));
      this.start();
    };
    const onVisibility = () => {
      if (document.hidden) this.stop();
      else this.start();
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("app-scroll", onScroll);
    document.addEventListener("visibilitychange", onVisibility);
    onScroll();
    this.cleanup = [
      () => resize.disconnect(),
      () => io.disconnect(),
      () => window.removeEventListener("pointermove", onPointer),
      () => window.removeEventListener("scroll", onScroll),
      () => window.removeEventListener("app-scroll", onScroll),
      () => document.removeEventListener("visibilitychange", onVisibility),
    ];
    this.start();
  }

  detach() {
    this.stop();
    for (const undo of this.cleanup) undo();
    this.cleanup = [];
    this.host = null;
    this.slot = null;
    this.root = null;
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.detach();
    this.spin?.dispose();
    this.spin = null;
    this.canvas.remove();
  }

  private mark() {
    if (!this.root) return;
    this.root.dataset.device =
      this.phase === "failed" ? "html" : this.phase === "loading" ? "loading" : "live";
  }

  private fail = () => {
    if (this.disposed || this.phase === "failed") return;
    this.phase = "failed";
    this.stop();
    this.spin?.setActive(false);
    this.mark();
  };

  private boot() {
    void import("@/lib/device-spin/create-scene")
      .then(async ({ createDeviceSpin }) => {
        if (this.disposed || this.phase === "failed") return;
        const spin = createDeviceSpin(this.canvas, {
          mobile: this.mobile,
          hero: true,
          onError: this.fail,
          onContextLost: this.fail,
        });
        this.spin = spin;
        this.syncPlacement();
        spin.setHeroMotion({ yaw: FACE_FRONT, spin: this.reduce ? 0 : TAU });
        spin.setActive(this.visible);
        const timeout = window.setTimeout(this.fail, 20000);
        await spin.ready;
        window.clearTimeout(timeout);
        // `fail` may have run while the scene loaded.
        if (this.disposed || (this.phase as Phase) === "failed" || this.canvas.dataset.ready !== "1") return;
        this.phase = this.reduce ? "live" : "intro";
        this.phaseStart = performance.now();
        this.liveStart = this.phaseStart;
        this.fitWindow();
        this.mark();
        this.start();
      })
      .catch(this.fail);
  }

  /**
   * Shrink the canvas to the phone. The scene keeps rendering the full host
   * frame through a view offset, so nothing moves; the buffer just gets far
   * smaller, which buys a 2x pixel ratio for a sharp screen at lower cost.
   */
  private fitWindow() {
    const { spin, host, slot, canvas } = this;
    if (!spin || !host || !slot) return;
    const box = host.getBoundingClientRect();
    const target = slot.getBoundingClientRect();
    if (box.width < 4 || target.height < 4) return;
    const padX = target.width * 0.24;
    // Room for the scroll lift (8% of the frame) as the cover scrolls away.
    const padY = target.height * 0.16;
    const left = Math.max(0, Math.floor(target.left - box.left - padX));
    const top = Math.max(0, Math.floor(target.top - box.top - padY));
    const right = Math.min(box.width, Math.ceil(target.right - box.left + padX));
    const bottom = Math.min(box.height, Math.ceil(target.bottom - box.top + padY));
    Object.assign(canvas.style, {
      inset: "auto",
      left: `${left}px`,
      top: `${top}px`,
      width: `${right - left}px`,
      height: `${bottom - top}px`,
    });
    this.framed = true;
    spin.setFrame({ width: box.width, height: box.height, x: left, y: top });
  }

  /** Slot centre and height in host pixels. */
  private syncPlacement() {
    const { spin, host, slot } = this;
    if (!spin || !host || !slot) return;
    const box = host.getBoundingClientRect();
    const target = slot.getBoundingClientRect();
    if (target.height < 4) return;
    spin.setHero({
      cx: target.left - box.left + target.width / 2,
      cy: target.top - box.top + target.height / 2,
      height: target.height,
    });
  }

  private start() {
    if (this.raf || this.disposed || document.hidden || !this.visible) return;
    this.raf = requestAnimationFrame(this.tick);
  }

  private stop() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  private tick = (now: number) => {
    this.raf = 0;
    const spin = this.spin;
    if (!spin || this.disposed || this.phase === "failed") return;
    let turn = 0;
    let yaw = 0;
    let pitch = 0;
    const roll = 0;
    let lift = 0;

    if (this.phase === "intro") {
      const p = clamp((now - this.phaseStart) / INTRO_MS);
      const e = easeOut(p);
      yaw = FACE_FRONT * (1 - e);
      turn = TAU * (1 - e);
      lift = -0.03 * (1 - e);
      if (p >= 1) {
        this.phase = "live";
        this.liveStart = now;
      }
    }

    // Live motion is driven by the pointer and the scroll only, and frames
    // stop as soon as both settle: a resting cover costs no GPU time.
    let settling = false;
    if (!this.reduce && (this.phase === "live" || this.phase === "intro")) {
      const ramp = this.phase === "live" ? clamp((now - this.liveStart) / IDLE_RAMP_MS) : 0;
      const idle = easeInOut(ramp);
      const p = this.pointer;
      p.sx += (p.x - p.sx) * 0.08;
      p.sy += (p.y - p.sy) * 0.08;
      if (Math.abs(p.x - p.sx) < 5e-4 && Math.abs(p.y - p.sy) < 5e-4) {
        p.sx = p.x;
        p.sy = p.y;
      } else {
        settling = true;
      }
      if (ramp < 1 && (p.x !== 0 || p.y !== 0)) settling = true;
      yaw += idle * p.sx * 0.2 + this.scroll * 0.7;
      pitch += idle * p.sy * 0.07 - this.scroll * 0.1;
      lift += this.scroll * 0.08;
    }

    spin.setHeroMix(1);
    spin.setHeroMotion({ yaw, pitch, roll, lift, spin: turn });

    const animating = this.phase === "intro" || (this.visible && settling);
    if (animating) this.start();
  };
}

let current: HeroDevice | null = null;

/** Run `task` immediately in standalone mode (no cross-page handoff flight). */
export function afterDeviceLands(task: () => void) {
  task();
  return () => {};
}

/** Attach the cover phone to this mount; returns the detach for the effect. */
export function mountHeroDevice(
  host: HTMLElement,
  slot: HTMLElement,
  root: HTMLElement,
  options: { mobile: boolean; reduce: boolean },
) {
  if (!current) current = new HeroDevice(options);
  const device = current;
  device.attach(host, slot, root);
  return () => {
    device.detach();
    device.parkTimer = window.setTimeout(() => {
      if (current === device) current = null;
      device.dispose();
    }, PARK_MS);
  };
}
