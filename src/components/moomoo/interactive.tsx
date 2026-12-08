"use client";

import { useEffect, useRef, useState } from "react";

import { AssetStack } from "./screens";

const COLORS: [string, string, string, string][] = [
  ["Brand", "Primary", "#FF6900", "#FF6900"],
  ["Brand", "Highlight", "#F36F12", "#EA670C"],
  ["Brand", "Subtle", "#FFF3E8", "#702E00"],
  ["Text", "Primary", "#0F1112", "#E8EAED"],
  ["Text", "Secondary", "#606266", "#999999"],
  ["Text", "Tertiary", "#909499", "#7D7F83"],
  ["BG", "Page", "#F2F3F5", "#0F1112"],
  ["BG", "Surface", "#FFFFFF", "#1D1F21"],
  ["BG", "Card", "#FFFFFF", "#1D1F21"],
  ["BG", "Elevated", "#FFFFFF", "#202228"],
  ["Border", "Primary", "#E5E5E5", "#363A40"],
  ["Border", "Divider", "#E5E5E5", "#2A2C30"],
  ["Status", "Success", "#00A357", "#00A357"],
  ["Status", "Error", "#E02D48", "#E02D48"],
  ["Status", "Warning", "#FF9500", "#FF9500"],
  ["Stock", "Price Up", "#16D764", "#16D764"],
  ["Stock", "Price Down", "#F5455C", "#F5455C"],
  ["Nav", "Active", "#FF6900", "#FF6900"],
  ["Nav", "Inactive", "#999999", "#7D7F83"],
  ["Nav", "Bar BG", "#FFFFFF", "#191919"],
];

const RAMPS: [string, string[]][] = [
  ["Orange", ["#FF6900", "#FF7F2A", "#F06A0A", "#D65A05", "#702E00"]],
  ["Gray", ["#E8EAED", "#A3A5A8", "#7D7F83", "#5A5C60", "#363A40"]],
  ["Dark", ["#202228", "#1D1F21", "#191919", "#0F1112", "#000000"]],
];

/** Slide 7: pick any token; the swatch card previews it in either mode. */
export function ColorBoard() {
  const [active, setActive] = useState(0);
  const [mode, setMode] = useState<"dark" | "light">("dark");
  const [group, name, light, dark] = COLORS[active];
  const hex = mode === "dark" ? dark : light;

  return (
    <div className="moo-colors">
      <aside className="moo-swatch-card" data-mode={mode} data-reveal>
        <div className="moo-swatch-modes" role="group" aria-label="颜色模式">
          {(["dark", "light"] as const).map((item) => (
            <button key={item} type="button" aria-pressed={mode === item} onClick={() => setMode(item)}>
              {item === "dark" ? "Dark" : "Light"}
            </button>
          ))}
        </div>
        <span className="moo-swatch-big" style={{ background: hex }} />
        <p className="moo-ui moo-ui-hex" aria-live="polite">
          {hex}
        </p>
        <p className="type-card">
          {group} {name}
        </p>
        <p className="type-copy moo-dim">
          189 color variables across 5 collections.
          <br />
          Primitives + Semantic with Light &amp; Dark modes.
          <br />
          17 semantic categories for full theme support.
        </p>
        {RAMPS.map(([label, ramp]) => (
          <div key={label} className="moo-ramp">
            <p className="meta moo-dim">{label}</p>
            <div>
              {ramp.map((color) => (
                <span key={color} style={{ background: color }} />
              ))}
            </div>
          </div>
        ))}
      </aside>
      <div className="moo-color-table" role="list" aria-label="语义颜色">
        {COLORS.map(([g, n, l, d], index) => (
          <button
            key={`${g}-${n}`}
            type="button"
            role="listitem"
            className="moo-color-row"
            aria-current={index === active}
            onPointerEnter={() => setActive(index)}
            onFocus={() => setActive(index)}
            onClick={() => setActive(index)}
            style={{ "--i": index } as React.CSSProperties}
          >
            <span className="moo-color-group">{g}</span>
            <span className="moo-color-name">{n}</span>
            <span className="moo-color-chip" style={{ background: l }} />
            <span className="moo-color-hex">{l}</span>
            <span className="moo-color-chip" style={{ background: d }} />
            <span className="moo-color-hex">{d}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/** Slide 9 right: the collapsed stack opens into the expanded card, on a loop while visible. */
export function DisclosureDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [auto, setAuto] = useState(true);

  useEffect(() => {
    const node = ref.current;
    if (!node || !auto) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    const io = new IntersectionObserver(([entry]) => {
      window.clearInterval(timer);
      if (entry?.isIntersecting) timer = window.setInterval(() => setOpen((value) => !value), 2600);
    });
    io.observe(node);
    return () => {
      io.disconnect();
      window.clearInterval(timer);
    };
  }, [auto]);

  return (
    <div ref={ref} className="moo-disclosure">
      <div className="moo-disclosure-card" data-open={open ? "" : undefined}>
        <div className="moo-disclosure-face" aria-hidden={open}>
          <AssetStack expanded={false} />
        </div>
        <div className="moo-disclosure-face" aria-hidden={!open}>
          <AssetStack expanded />
        </div>
      </div>
      <button
        type="button"
        className="moo-pill corner-round"
        aria-pressed={open}
        onClick={() => {
          setAuto(false);
          setOpen((value) => !value);
        }}
      >
        渐进式披露
        <svg viewBox="0 0 12 12" aria-hidden>
          <path d="M6 2v8M2.5 6.5 6 10l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </div>
  );
}
