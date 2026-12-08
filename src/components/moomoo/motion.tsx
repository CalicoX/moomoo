"use client";

import { startTransition, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

import { scrollAppTo } from "@/lib/app-scroll";

import { afterDeviceLands } from "./hero-device";

/* Matches the route transition, so later slides never mount mid-animation. */
const ARRIVAL_MS = 850;

/**
 * Slides below the first screen. The server render and a first-load
 * hydration show them at once; a client-side arrival mounts them after the
 * route transition in an interruptible render, so entering the case never
 * blocks a frame on thousands of nodes.
 */
export function AfterArrival({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(
    () => typeof document === "undefined" || document.documentElement.dataset.hydrated !== "1",
  );

  useEffect(() => {
    if (ready) return;
    let idle = 0;
    let waitLanding = () => {};
    const show = () => startTransition(() => setReady(true));
    const timer = window.setTimeout(() => {
      // The slides' commit is thousands of nodes; keep it off the phone's flight.
      waitLanding = afterDeviceLands(() => {
        if ("requestIdleCallback" in window) idle = window.requestIdleCallback(show, { timeout: 500 });
        else show();
      });
    }, ARRIVAL_MS);
    return () => {
      window.clearTimeout(timer);
      waitLanding();
      if (idle) window.cancelIdleCallback(idle);
    };
  }, [ready]);

  return ready ? children : <div className="moo-deferred" aria-busy="true" />;
}

/**
 * Case root. One observer drives every `[data-reveal]` and `[data-count]`
 * below it, so server-rendered slides animate in without becoming client
 * components. Without JS (or before hydration) everything is visible.
 */
export function MoomooRoot({ className, children }: { className: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    root.dataset.motion = reduce ? "reduce" : "on";

    const count = (el: HTMLElement) => {
      const target = Number(el.dataset.count);
      if (!Number.isFinite(target)) return;
      if (reduce) {
        el.textContent = String(target);
        return;
      }
      const start = performance.now();
      const step = (now: number) => {
        const p = Math.min(1, (now - start) / 1200);
        el.textContent = String(Math.round(target * (1 - (1 - p) ** 3)));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          el.dataset.in = "";
          if (el.dataset.count !== undefined) count(el);
          io.unobserve(el);
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.01 },
    );
    const SELECTOR = "[data-reveal], [data-count]";
    const watch = (scope: HTMLElement) => {
      const found = [...scope.querySelectorAll<HTMLElement>(SELECTOR)];
      if (scope !== root && scope.matches(SELECTOR)) found.push(scope);
      for (const el of found) {
        if (el.dataset.in !== undefined) continue;
        if (el.dataset.count !== undefined && !reduce) el.textContent = "0";
        io.observe(el);
      }
    };
    watch(root);

    // In-page links (contents, "read on") glide instead of jumping. Slides
    // render lazily, so the target can shift while gliding: re-aim once.
    let settleTimer = 0;
    // Clear the docked contents bar, so a chapter lands just under it.
    const offset = () => (parseFloat(getComputedStyle(root).getPropertyValue("--moo-bar-h")) || 2.75) * 16;
    const topOf = (el: HTMLElement) => el.getBoundingClientRect().top + window.scrollY - offset();
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href^="#"]') : null;
      const id = link?.hash.slice(1);
      const target = id ? document.getElementById(decodeURIComponent(id)) : null;
      if (!link || !target) return;
      event.preventDefault();
      history.pushState(history.state, "", link.hash);
      // Lay every slide out for the trip so the target's position is final
      // up front; skipped slides would otherwise grow under the glide. Their
      // real heights are remembered once the trip has rendered them.
      root.dataset.measuring = "";
      window.clearTimeout(settleTimer);
      const release = (ms: number) => {
        settleTimer = window.setTimeout(() => delete root.dataset.measuring, ms);
      };
      target.focus({ preventScroll: true });
      if (reduce) {
        window.scrollTo({ top: topOf(target), behavior: "instant" });
        release(200);
        return;
      }
      scrollAppTo(topOf(target));
      settleTimer = window.setTimeout(() => {
        if (Math.abs(topOf(target) - window.scrollY) > 2) scrollAppTo(topOf(target));
        release(600);
      }, 950);
    };
    root.addEventListener("click", onClick);

    // Slides mounted after arrival join the same observer.
    const added = new MutationObserver((records) => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (node instanceof HTMLElement) watch(node);
        }
      }
    });
    added.observe(root, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      added.disconnect();
      root.removeEventListener("click", onClick);
      window.clearTimeout(settleTimer);
    };
  }, []);

  return (
    <div ref={ref} className={className} data-moomoo-case>
      {children}
    </div>
  );
}

/** Layout box relative to `scope`, ignoring transforms so reveal motion never skews a wire. */
function layoutBox(el: HTMLElement | null, scope: HTMLElement) {
  if (!el) return null;
  let left = 0;
  let top = 0;
  let node: HTMLElement | null = el;
  while (node && node !== scope) {
    left += node.offsetLeft;
    top += node.offsetTop;
    const parent = node.offsetParent as HTMLElement | null;
    if (parent && parent !== scope && !scope.contains(parent)) return null;
    node = parent;
  }
  if (node !== scope) return null;
  return { left, top, width: el.offsetWidth, height: el.offsetHeight };
}

/** `step` replaces the wire's list index as its `--i` draw order. */
type Wire = { from: string; to: string; tone?: "accent" | "mute"; wide?: boolean; step?: number };
type WirePath = { d: string; tone: string; key: string; end: [number, number]; order: number };

/**
 * SVG connectors between `[data-wire="id"]` elements inside the parent.
 * Side-by-side boxes get a horizontal S-curve, stacked ones a vertical one.
 * `wide` links only draw while the diagram is a grid at least `minWidth` wide.
 */
export function Wires({
  wires,
  minWidth = 900,
  className = "",
}: {
  wires: Wire[];
  minWidth?: number;
  className?: string;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [paths, setPaths] = useState<WirePath[]>([]);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const svg = svgRef.current;
    const scope = svg?.parentElement;
    if (!svg || !scope) return;

    const measure = () => {
      const box = { width: scope.offsetWidth, height: scope.offsetHeight };
      const find = (id: string) => scope.querySelector<HTMLElement>(`[data-wire="${id}"]`);
      const roomy = box.width >= minWidth && getComputedStyle(scope).display === "grid";
      const next: WirePath[] = [];
      for (const [index, wire] of wires.entries()) {
        if (wire.wide && !roomy) continue;
        const a = layoutBox(find(wire.from), scope);
        const b = layoutBox(find(wire.to), scope);
        if (!a || !b || !a.width || !b.width) continue;
        const { left: ax, top: ay } = a;
        const { left: bx, top: by } = b;
        let d: string;
        let end: [number, number];
        if (bx >= ax + a.width - 2) {
          const x1 = ax + a.width;
          const y1 = ay + a.height / 2;
          const y2 = by + b.height / 2;
          const k = Math.max(24, (bx - x1) * 0.5);
          d = `M${x1.toFixed(1)} ${y1.toFixed(1)}C${(x1 + k).toFixed(1)} ${y1.toFixed(1)} ${(bx - k).toFixed(1)} ${y2.toFixed(1)} ${bx.toFixed(1)} ${y2.toFixed(1)}`;
          end = [bx, y2];
        } else if (bx + b.width <= ax + 2) {
          const x1 = ax;
          const y1 = ay + a.height / 2;
          const x2 = bx + b.width;
          const y2 = by + b.height / 2;
          const k = Math.max(24, (x1 - x2) * 0.5);
          d = `M${x1.toFixed(1)} ${y1.toFixed(1)}C${(x1 - k).toFixed(1)} ${y1.toFixed(1)} ${(x2 + k).toFixed(1)} ${y2.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
          end = [x2, y2];
        } else {
          const down = by >= ay;
          const x1 = ax + a.width / 2;
          const y1 = down ? ay + a.height : ay;
          const x2 = bx + b.width / 2;
          const y2 = down ? by : by + b.height;
          const k = Math.max(16, Math.abs(y2 - y1) * 0.5) * (down ? 1 : -1);
          d =
            Math.abs(x2 - x1) < 1
              ? `M${x1.toFixed(1)} ${y1.toFixed(1)}V${y2.toFixed(1)}`
              : `M${x1.toFixed(1)} ${y1.toFixed(1)}C${x1.toFixed(1)} ${(y1 + k).toFixed(1)} ${x2.toFixed(1)} ${(y2 - k).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
          end = [x2, y2];
        }
        next.push({ d, end, tone: wire.tone ?? "accent", key: `${wire.from}-${wire.to}`, order: wire.step ?? index });
      }
      setSize({ w: box.width, h: box.height });
      setPaths(next);
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(scope);
    for (const el of scope.querySelectorAll("[data-wire]")) observer.observe(el);
    void document.fonts?.ready.then(measure);
    return () => observer.disconnect();
  }, [wires, minWidth]);

  return (
    <svg
      ref={svgRef}
      className={`moo-wires ${className}`}
      width={size.w}
      height={size.h}
      viewBox={`0 0 ${Math.max(1, size.w)} ${Math.max(1, size.h)}`}
      aria-hidden
    >
      {paths.map((path) => (
        <g key={path.key} className="moo-wire" data-tone={path.tone} style={{ "--i": path.order } as CSSProperties}>
          <path className="moo-wire-line" d={path.d} pathLength={1} />
          <path className="moo-wire-pulse" d={path.d} pathLength={1} />
          <circle className="moo-wire-end" cx={path.end[0]} cy={path.end[1]} r="2.5" />
        </g>
      ))}
    </svg>
  );
}
