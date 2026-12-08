"use client";

import { motion, useReducedMotion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";

import { useCoverDemoActive } from "@/lib/use-cover-demo-active";

const PAGE = "#0f1112";
const FIELD = "var(--paper)";
const SURFACE = "#1d1f21";
const TEXT = "#e8eaed";
const MUTE = "#999999";
const FAINT = "#7d7f83";
const ORANGE = "#ff6900";
const UP = "#16d764";
const DOWN = "#ff5a5a";
const BLUE = "#007aff";
const CARD_LINE = "#2c2f33";
const NAV = "#191919";

const PHONE_W = 402;
const PHONE_H = 874;
const CANVAS_INSET = 24;
const VIEW_INSET = 10;
const HOLD_MS = 2400;
const ASSET = "/covers/total-assets";
const DEFAULT_RANGE = 0;

/** Figma 435:4911 first half, then a smooth rise — the source cubics
 *  spiked at 266.5 / 304.5 (CPs 265.3,18.2 and 288.5,20). */
function chartRange(
  id: string,
  start: number,
  rise: number,
  dip: number,
  shelf: number,
  lift: number,
  late: number,
  tip: number,
) {
  const line = `M0.5 ${start}L24.5 ${rise}C36.5 ${rise + 1} 65.5 ${dip} 85.5 ${rise}C110.5 ${rise - 3} 113.5 ${shelf} 119.5 ${shelf}C124.3 ${shelf} 158.167 ${shelf} 174.5 ${shelf}H178L216 ${lift}C240 ${lift - 2.5} 280 ${late} 322 ${tip + 5.5}C344 ${tip + 2.5} 360 ${tip + 0.6} 370.5 ${tip}`;
  return {
    id,
    line,
    fill: `M0.5 75.5V${start}${line.slice(line.indexOf("L"))}V75.5H0.5Z`,
    tip: { x: 370.5, y: tip },
  };
}

const RANGES = [
  chartRange("1D", 47, 38.5, 40.9, 26.5, 23.5, 16, 4),
  chartRange("1W", 52, 44.5, 46, 31, 26, 18, 6),
  chartRange("1M", 58, 50, 51.5, 34, 28, 19, 5),
  chartRange("3M", 44, 40, 43, 30, 24, 14, 3),
  chartRange("1Y", 64, 57, 58.5, 40, 32, 18, 4),
  chartRange("ALL", 68, 61, 62, 44, 36, 20, 2),
] as const;

const ACTIONS = [
  { id: "deposit", label: "Deposit", src: `${ASSET}/icon-deposit.svg`, well: "rgba(255,102,0,0.12)" },
  { id: "withdraw", label: "Withdraw", src: `${ASSET}/icon-withdraw.svg`, well: "rgba(89,140,255,0.12)" },
  { id: "transfer", label: "Transfer", src: `${ASSET}/icon-transfer.svg`, well: "rgba(0,217,99,0.12)" },
  { id: "order", label: "Order", src: `${ASSET}/icon-notebook.svg`, well: "rgba(236,171,80,0.12)" },
  { id: "more", label: "More", src: `${ASSET}/icon-more.svg`, well: "rgba(140,140,140,0.12)" },
] as const;

const NAV_ITEMS = [
  { id: "home", label: "Home", src: `${ASSET}/icon-home.svg`, on: false },
  { id: "invest", label: "Investment", src: `${ASSET}/icon-invest.svg`, on: false },
  { id: "wealth", label: "Wealth", src: `${ASSET}/icon-wealth-nav.svg`, on: false },
  { id: "discover", label: "Discover", src: `${ASSET}/icon-discover.svg`, on: false },
  { id: "account", label: "Account", src: `${ASSET}/icon-wallet.svg`, on: true },
] as const;

/**
 * Full Figma Account page.
 * Canvas: width-scale, 24px gutters, hover-scroll, host clips.
 * Viewer: fit the whole 402×874 page in the square — no height crop.
 */
export function TotalAssetsCover({
  expanded = false,
  layout = "cover",
}: {
  expanded?: boolean;
  layout?: "cover" | "device";
}) {
  const [range, setRange] = useState(DEFAULT_RANGE);
  const [hover, setHover] = useState(false);
  const [host, setHost] = useState({
    w: expanded ? 440 : 340,
    h: expanded ? 440 : 280,
  });
  const rootRef = useRef<HTMLDivElement>(null);
  const fillId = `ta-fill-${useId().replace(/:/g, "")}`;
  const interactive = expanded;
  const reduce = useReducedMotion();
  const demoActive = useCoverDemoActive(rootRef, !interactive);
  const current = RANGES[range];
  const device = layout === "device";

  useEffect(() => {
    const node = rootRef.current;
    if (!node) return;
    const sync = () => {
      const w = node.clientWidth;
      const h = node.clientHeight;
      if (w > 0 && h > 0) {
        setHost({ w, h });
      }
    };
    sync();
    const observer = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (rect && rect.width > 0 && rect.height > 0) {
        setHost({ w: rect.width, h: rect.height });
      } else {
        sync();
      }
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!demoActive || reduce) return;
    const timer = window.setInterval(() => {
      setRange((value) => (value + 1) % RANGES.length);
    }, HOLD_MS);
    return () => window.clearInterval(timer);
  }, [demoActive, reduce]);

  const fade = reduce ? { duration: 0 } : { duration: 0.55, ease: [0.16, 1, 0.3, 1] as const };
  const fitScale = Math.min(
    (host.w - VIEW_INSET * 2) / PHONE_W,
    (host.h - VIEW_INSET * 2) / PHONE_H,
  );
  const widthScale = (host.w - CANVAS_INSET * 2) / PHONE_W;
  const scale = Math.max(0.01, interactive ? fitScale : widthScale);
  const frameW = PHONE_W * scale;
  const frameH = PHONE_H * scale;
  const yRest = CANVAS_INSET;
  const yEnd = host.h - CANVAS_INSET - frameH;
  const y = interactive ? (host.h - frameH) / 2 : hover ? yEnd : yRest;
  const x = interactive ? (host.w - frameW) / 2 : CANVAS_INSET;
  const slide = reduce ? { duration: 0 } : { duration: 1.8, ease: [0.22, 1, 0.36, 1] as const };

  if (device) {
    return (
      <AccountPage
        range={range}
        current={current}
        fillId={fillId}
        fade={{ duration: 0 }}
        interactive={false}
        onRange={setRange}
      />
    );
  }

  return (
    <div
      ref={rootRef}
      className={interactive ? "absolute inset-0" : "absolute inset-0 overflow-hidden"}
      style={{ background: FIELD }}
      aria-hidden={interactive ? undefined : true}
      onPointerEnter={() => {
        if (!interactive) setHover(true);
      }}
      onPointerLeave={() => setHover(false)}
    >
      <motion.div
        className="absolute top-0 overflow-hidden rounded-2xl"
        style={{
          left: x,
          width: frameW,
          height: frameH,
          pointerEvents: interactive ? "auto" : "none",
        }}
        initial={false}
        animate={{ y }}
        transition={slide}
      >
        <div
          style={{
            width: PHONE_W,
            height: PHONE_H,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
          }}
        >
          <AccountPage
            range={range}
            current={current}
            fillId={fillId}
            fade={fade}
            interactive={interactive}
            onRange={setRange}
          />
        </div>
      </motion.div>
    </div>
  );
}

function AccountPage({
  range,
  current,
  fillId,
  fade,
  interactive,
  onRange,
}: {
  range: number;
  current: (typeof RANGES)[number];
  fillId: string;
  fade: { duration: number; ease?: readonly [number, number, number, number] };
  interactive: boolean;
  onRange: (index: number) => void;
}) {
  return (
    <div className="relative" style={{ width: PHONE_W, height: PHONE_H, background: PAGE }}>
      <div className="flex h-[62px] items-end justify-between px-6 pb-[19px]">
        <span className="text-[18px] leading-6 font-semibold tracking-[-0.3px] text-white">9:41</span>
        <StatusLevels />
      </div>

      <div className="flex h-[54px] items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <span
            className="corner-round size-9 rounded-full"
            style={{ background: "linear-gradient(160deg, #3a3d42, #1c1e22)", boxShadow: "0 0 0 2px #2c2f33" }}
          />
          <span className="flex flex-col">
            <span className="text-[12px] leading-4 tracking-[0.2px]" style={{ color: MUTE }}>
              Hello, Sam
            </span>
            <span className="text-[16px] leading-[22px] font-semibold" style={{ color: TEXT }}>
              2313131
            </span>
          </span>
        </div>
        <span
          className="corner-round flex size-8 items-center justify-center overflow-hidden rounded-full"
          style={{ background: "#2c2f33", boxShadow: "0 0 0 1px #363a40" }}
        >
          <Glyph src={`${ASSET}/icon-bell.svg`} size={20} />
        </span>
      </div>

      <div className="flex flex-col gap-4 px-4 pt-4">
        <TotalAssetsHero />

        <TotalAssetsChart
          range={range}
          current={current}
          fillId={fillId}
          fade={fade}
          interactive={interactive}
          onRange={onRange}
        />

        <div className="flex items-center justify-center py-2">
          <Glyph src={`${ASSET}/icon-chevron-up.svg`} size={14} />
        </div>
      </div>

      <div className="flex items-center gap-2 px-4 py-2.5">
        {ACTIONS.map((action) => (
          <span key={action.id} className="flex min-w-px flex-1 flex-col items-center gap-1.5">
            <span
              className="flex size-11 items-center justify-center overflow-hidden rounded-lg"
              style={{ background: action.well }}
            >
              <Glyph src={action.src} size={20} />
            </span>
            <span className="text-[11px] leading-[14px] tracking-[0.2px]" style={{ color: MUTE }}>
              {action.label}
            </span>
          </span>
        ))}
      </div>

      <div className="px-4">
        <div className="flex items-center justify-between py-3">
          <span className="text-[18px] leading-6 font-semibold tracking-[-0.3px] text-white">Details</span>
          <span className="text-[13px] leading-[18px] font-medium" style={{ color: ORANGE }}>
            View more
          </span>
        </div>

        <div className="flex flex-col gap-3">
          {ASSET_GROUPS.map((group) => (
            <GroupCard key={group.title} {...group} />
          ))}
        </div>
      </div>

      <div
        className="absolute right-0 bottom-0 left-0"
        style={{ background: NAV, borderTop: "0.33px solid #444" }}
      >
        <div className="flex h-[54px] items-center px-2">
          {NAV_ITEMS.map((item) => (
            <span key={item.id} className="flex min-w-px flex-1 flex-col items-center gap-0.5 py-1">
              <Glyph src={item.src} size={20} color={item.on ? ORANGE : FAINT} />
              <span
                className="text-[10px] leading-[14px] tracking-[-0.3px]"
                style={{ color: item.on ? ORANGE : FAINT, opacity: item.on ? 1 : 0.6 }}
              >
                {item.label}
              </span>
            </span>
          ))}
        </div>
        <div className="relative h-[34px]">
          <span className="corner-round absolute bottom-2 left-1/2 h-[5px] w-36 -translate-x-1/2 rounded-full bg-white" />
        </div>
      </div>
    </div>
  );
}

function StatusLevels() {
  return (
    <span className="flex items-center gap-[6px]" aria-hidden>
      <svg width="19" height="12" viewBox="0 0 19 12" fill="none">
        <rect x="0" y="7.5" width="3" height="4.5" rx="0.6" fill="white" />
        <rect x="5" y="5" width="3" height="7" rx="0.6" fill="white" />
        <rect x="10" y="2.5" width="3" height="9.5" rx="0.6" fill="white" />
        <rect x="15" y="0" width="3" height="12" rx="0.6" fill="white" />
      </svg>
      <svg width="17" height="12" viewBox="0 0 17 12" fill="none">
        <path
          d="M8.5 3.2c2.2 0 4.2.9 5.7 2.3l-1.1 1.1A6.1 6.1 0 0 0 8.5 5a6.1 6.1 0 0 0-4.6 1.6L2.8 5.5A7.7 7.7 0 0 1 8.5 3.2Zm0 3.1c1.3 0 2.5.5 3.4 1.4L10.8 8.8A2.9 2.9 0 0 0 8.5 8a2.9 2.9 0 0 0-2.3.8L5.1 7.7A4.5 4.5 0 0 1 8.5 6.3Zm0 3.1c.5 0 .9.2 1.2.5L8.5 11 7.3 9.9c.3-.3.7-.5 1.2-.5Z"
          fill="white"
        />
      </svg>
      <svg width="27" height="13" viewBox="0 0 27 13" fill="none">
        <rect x="0.6" y="0.6" width="23" height="11.8" rx="2.4" stroke="white" strokeOpacity="0.4" />
        <rect x="2.2" y="2.2" width="20" height="8.6" rx="1.4" fill="white" />
        <path d="M24.6 4.6h1c.6 0 1 .4 1 1v1.8c0 .6-.4 1-1 1h-1V4.6Z" fill="white" fillOpacity="0.45" />
      </svg>
    </span>
  );
}

const ASSET_GROUPS = [
  {
    title: "Savings",
    hint: "Demand + Fixed",
    amount: "$799,678.48",
    change: "+$512.30",
    rows: [
      { icon: `${ASSET}/icon-trade.svg`, name: "Demand Deposit", note: "Savings", amount: "$267,226.16", change: "+0.08%" },
      { icon: `${ASSET}/icon-fixed.svg`, name: "Fixed Deposit", note: "12-month term", amount: "$267,226.16", change: "+0.08%" },
    ],
  },
  {
    title: "Cash Investment",
    hint: "US & HK Stocks",
    amount: "$970,733.45",
    change: "+$1,245.38",
    rows: [
      { icon: `${ASSET}/icon-trade.svg`, name: "US & HK Stocks", note: "Savings", amount: "$543,210.85", change: "+0.42%" },
      { icon: `${ASSET}/icon-fund.svg`, name: "Mutual Funds", note: "Savings", amount: "$312,458.30", change: "+0.18%" },
      { icon: `${ASSET}/icon-wealth-nav.svg`, name: "Crypto", note: "12-month term", amount: "$115,064.30", change: "-1.25%", down: true },
    ],
  },
  {
    title: "Margin Investment",
    hint: "Demand + Fixed",
    amount: "$367,766.15",
    change: "+$180.34",
    rows: [
      { icon: `${ASSET}/icon-trade.svg`, name: "Demand Deposit", note: "Savings", amount: "$183,883.06", change: "+0.08%" },
      { icon: `${ASSET}/icon-fixed.svg`, name: "Fixed Deposit", note: "12-month term", amount: "$183,883.09", change: "+0.06%" },
    ],
  },
] as const;

export function TotalAssetsHero() {
  return (
    <div className="flex items-start justify-between">
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <span className="text-[11px] leading-[14px] tracking-[0.2px]" style={{ color: MUTE }}>
            Total assets
          </span>
          <span
            className="flex items-center gap-0.5 rounded-lg py-0.5 pr-1 pl-2"
            style={{ background: SURFACE, boxShadow: "0 0 0 1px #363a40" }}
          >
            <span className="text-[10px] leading-[14px] font-medium tracking-[0.2px]" style={{ color: TEXT }}>
              USD
            </span>
            <Glyph src={`${ASSET}/icon-chevron.svg`} size={12} />
          </span>
          <Glyph src={`${ASSET}/icon-eye.svg`} size={16} />
        </div>
        <div className="flex items-baseline gap-0.5">
          <span className="text-[24px] leading-8 font-semibold tracking-[-0.3px]" style={{ color: "#ea670c" }}>
            $
          </span>
          <span className="text-[32px] leading-10 font-bold tracking-[-0.3px]" style={{ color: TEXT }}>
            2,138,178
          </span>
          <span className="text-[24px] leading-8 font-semibold tracking-[-0.3px]" style={{ color: MUTE }}>
            .08
          </span>
        </div>
      </div>
      <div className="flex flex-col items-end">
        <span className="text-[11px] leading-[14px] tracking-[0.2px]" style={{ color: MUTE }}>
          Daily P/L
        </span>
        <span className="flex items-center gap-0.5">
          <Glyph src={`${ASSET}/icon-arrow-up-right.svg`} size={12} />
          <span className="text-[12px] leading-4 font-medium tracking-[0.2px]" style={{ color: UP }}>
            +$1,938.02
          </span>
        </span>
        <span className="text-[10px] leading-[14px] tracking-[0.2px]" style={{ color: UP }}>
          +0.09%
        </span>
      </div>
    </div>
  );
}

export function TotalAssetsChart({
  range = DEFAULT_RANGE,
  current = RANGES[DEFAULT_RANGE],
  fillId,
  fade = { duration: 0 },
  interactive = false,
  onRange,
}: {
  range?: number;
  current?: (typeof RANGES)[number];
  fillId: string;
  fade?: { duration: number; ease?: readonly [number, number, number, number] };
  interactive?: boolean;
  onRange?: (index: number) => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <div className="flex h-1.5 overflow-hidden rounded-sm">
          <span className="min-w-px flex-1" style={{ background: BLUE }} />
          <span className="w-[166px]" style={{ background: UP }} />
          <span className="w-[63px]" style={{ background: ORANGE }} />
        </div>
        <div className="flex gap-3">
          <LegendDot color={BLUE} label="Savings" />
          <LegendDot color={UP} label="Cash Investment" />
          <LegendDot color={ORANGE} label="Margin Investment" />
        </div>
      </div>
      <svg
        viewBox="0 0 370.5 75.5"
        fill="none"
        className="mx-auto block h-[74.5px] w-full"
        aria-hidden
      >
        <motion.path
          d={current.fill}
          fill={`url(#${fillId})`}
          initial={false}
          animate={{ d: current.fill }}
          transition={fade}
        />
        <motion.path
          d={current.line}
          stroke={UP}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={false}
          animate={{ d: current.line }}
          transition={fade}
        />
        <motion.circle
          r={4}
          fill={UP}
          initial={false}
          animate={{ cx: current.tip.x, cy: current.tip.y }}
          transition={fade}
        />
        <defs>
          <linearGradient id={fillId} x1="185.5" y1="4" x2="185.5" y2="75.5" gradientUnits="userSpaceOnUse">
            <stop stopColor="#16D764" stopOpacity="0.4" />
            <stop offset="1" stopColor="#16D764" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>
      <div className="flex items-center justify-between">
        {RANGES.map((item, index) => {
          const on = index === range;
          return (
            <Hit
              key={item.id}
              interactive={interactive}
              className="corner-round flex w-10 flex-col items-center justify-center rounded-full px-2 py-1"
              style={{ background: on ? SURFACE : "transparent" }}
              ariaLabel={item.id}
              ariaPressed={on}
              onClick={() => onRange?.(index)}
            >
              <span className="text-[12px] leading-4 tracking-[0.2px] text-white">{item.id}</span>
            </Hit>
          );
        })}
      </div>
    </div>
  );
}

export function TotalAssetsSummary() {
  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-[16px] leading-6 font-medium" style={{ color: TEXT }}>
          My Assets
        </span>
        <span className="text-[13px] leading-[18px] font-medium" style={{ color: ORANGE }}>
          View more
        </span>
      </div>
      {ASSET_GROUPS.map((group) => (
        <div key={group.title} className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span
              className="corner-round size-2 rounded-full"
              style={{
                background:
                  group.title === "Savings" ? BLUE : group.title === "Cash Investment" ? UP : ORANGE,
              }}
            />
            <span className="flex flex-col gap-0.5">
              <span className="text-[13px] leading-[18px] font-medium" style={{ color: TEXT }}>
                {group.title}
              </span>
              <span className="text-[11px] leading-[14px] tracking-[0.2px]" style={{ color: FAINT }}>
                {group.hint}
              </span>
            </span>
          </div>
          <span className="flex flex-col items-end gap-0.5">
            <span className="text-[13px] leading-[18px] font-medium tabular-nums" style={{ color: TEXT }}>
              {group.amount}
            </span>
            <span className="text-[11px] leading-[14px] tracking-[0.2px]" style={{ color: UP }}>
              {group.change}
            </span>
          </span>
        </div>
      ))}
    </div>
  );
}

export function TotalAssetsSavingsCard() {
  return <GroupCard {...ASSET_GROUPS[0]} />;
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1">
      <span className="corner-round size-2 rounded-full" style={{ background: color }} />
      <span className="text-[11px] leading-[14px] tracking-[0.2px]" style={{ color: MUTE }}>
        {label}
      </span>
    </span>
  );
}

function GroupCard({
  title,
  hint,
  amount,
  change,
  rows,
}: {
  title: string;
  hint: string;
  amount: string;
  change: string;
  rows: ReadonlyArray<{
    icon: string;
    name: string;
    note: string;
    amount: string;
    change: string;
    down?: boolean;
  }>;
}) {
  return (
    <div
      className="flex w-full flex-col gap-3 rounded-[inherit] p-3"
      style={{ background: SURFACE, boxShadow: `0 0 0 0.5px ${CARD_LINE}` }}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="corner-round size-2 rounded-full" style={{ background: BLUE }} />
          <span className="flex flex-col gap-0.5">
            <span className="text-[16px] leading-6 font-medium" style={{ color: TEXT }}>
              {title}
            </span>
            <span className="text-[11px] leading-[14px] tracking-[0.2px]" style={{ color: FAINT }}>
              {hint}
            </span>
          </span>
        </div>
        <div className="flex flex-col items-end gap-0.5">
          <span className="text-[16px] leading-6 font-medium tabular-nums" style={{ color: TEXT }}>
            {amount}
          </span>
          <span className="flex items-center gap-0.5">
            <Glyph src={`${ASSET}/icon-arrow-up-right.svg`} size={12} />
            <span className="text-[11px] leading-[14px] tracking-[0.2px]" style={{ color: UP }}>
              {change}
            </span>
          </span>
        </div>
      </div>
      {rows.map((row) => (
        <div key={row.name}>
          <div className="mb-3 h-px w-full" style={{ background: CARD_LINE }} />
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span
                className="flex size-7 items-center justify-center overflow-hidden rounded-md"
                style={{ background: "#262930" }}
              >
                <Glyph src={row.icon} size={16} />
              </span>
              <span className="flex flex-col gap-0.5">
                <span className="text-[13px] leading-[18px] font-medium" style={{ color: TEXT }}>
                  {row.name}
                </span>
                <span className="text-[11px] leading-[14px] tracking-[0.2px]" style={{ color: FAINT }}>
                  {row.note}
                </span>
              </span>
            </div>
            <span className="flex flex-col items-end gap-0.5">
              <span className="text-[13px] leading-[18px] font-medium tabular-nums" style={{ color: TEXT }}>
                {row.amount}
              </span>
              <span
                className="text-[11px] leading-[14px] tracking-[0.2px]"
                style={{ color: row.down ? DOWN : UP }}
              >
                {row.change}
              </span>
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

function Glyph({
  src,
  size,
  color,
}: {
  src: string;
  size: number;
  color?: string;
}) {
  if (color) {
    return (
      <span
        className="relative shrink-0"
        style={{
          width: size,
          height: size,
          background: color,
          WebkitMaskImage: `url(${src})`,
          maskImage: `url(${src})`,
          WebkitMaskSize: "contain",
          maskSize: "contain",
          WebkitMaskRepeat: "no-repeat",
          maskRepeat: "no-repeat",
          WebkitMaskPosition: "center",
          maskPosition: "center",
        }}
      />
    );
  }

  return (
    <span className="relative shrink-0 overflow-clip" style={{ width: size, height: size }}>
      <img src={src} alt="" width={size} height={size} className="size-full max-w-none" />
    </span>
  );
}

function Hit({
  interactive,
  className,
  style,
  ariaLabel,
  ariaPressed,
  onClick,
  children,
}: {
  interactive: boolean;
  className?: string;
  style?: React.CSSProperties;
  ariaLabel?: string;
  ariaPressed?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  if (interactive && onClick) {
    return (
      <button
        type="button"
        className={className}
        style={style}
        aria-label={ariaLabel}
        aria-pressed={ariaPressed}
        onClick={(event) => {
          event.stopPropagation();
          onClick();
        }}
        onPointerDown={(event) => event.stopPropagation()}
      >
        {children}
      </button>
    );
  }

  return (
    <span className={className} style={style}>
      {children}
    </span>
  );
}
