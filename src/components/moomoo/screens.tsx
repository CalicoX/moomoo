"use client";

import { useState, type CSSProperties, type ReactNode } from "react";

import { TotalAssetsChart, TotalAssetsCover, TotalAssetsHero } from "@/components/total-assets-cover";

const ASSET = "/covers/total-assets";

/* ---------------------------------------------------------------- atoms */

function Glyph({ src, size = 20, tint }: { src: string; size?: number; tint?: string }) {
  if (tint) {
    return (
      <span
        className="moo-ui-glyph"
        style={{ width: size, height: size, background: tint, maskImage: `url(${src})`, WebkitMaskImage: `url(${src})` }}
      />
    );
  }
  return <img src={src} alt="" width={size} height={size} className="block shrink-0" draggable={false} />;
}

export function StatusBar({ tight = false }: { tight?: boolean }) {
  return (
    <div className={`flex items-end justify-between px-7 ${tight ? "h-[50px] pb-2" : "h-[62px] pb-[19px]"}`}>
      <span className="text-[17px] leading-6 font-semibold text-white">9:41</span>
      <span className="flex items-center gap-[6px]" aria-hidden>
        <svg width="19" height="12" viewBox="0 0 19 12">
          <rect x="0" y="7.5" width="3" height="4.5" rx="0.6" fill="white" />
          <rect x="5" y="5" width="3" height="7" rx="0.6" fill="white" />
          <rect x="10" y="2.5" width="3" height="9.5" rx="0.6" fill="white" />
          <rect x="15" y="0" width="3" height="12" rx="0.6" fill="white" />
        </svg>
        <svg width="17" height="12" viewBox="0 0 17 12">
          <path
            d="M8.5 1.2c2.9 0 5.4 1.1 7.4 3l-1.3 1.3A8.6 8.6 0 0 0 8.5 3a8.6 8.6 0 0 0-6.1 2.5L1.1 4.2a10.5 10.5 0 0 1 7.4-3Zm0 3.6c1.9 0 3.5.7 4.8 1.9L12 8a5 5 0 0 0-3.5-1.4A5 5 0 0 0 5 8L3.7 6.7a6.8 6.8 0 0 1 4.8-1.9Zm0 3.6c.9 0 1.6.3 2.2.9L8.5 11.5 6.3 9.3c.6-.6 1.3-.9 2.2-.9Z"
            fill="white"
          />
        </svg>
        <svg width="27" height="13" viewBox="0 0 27 13">
          <rect x="0.6" y="0.6" width="23" height="11.8" rx="3" fill="none" stroke="white" strokeOpacity="0.4" />
          <rect x="2.2" y="2.2" width="20" height="8.6" rx="1.8" fill="white" />
          <path d="M24.6 4.6h1c.6 0 1 .4 1 1v1.8c0 .6-.4 1-1 1h-1V4.6Z" fill="white" fillOpacity="0.45" />
        </svg>
      </span>
    </div>
  );
}

function Avatar({ size = 36 }: { size?: number }) {
  return (
    <span
      className="corner-round block shrink-0 overflow-hidden rounded-full"
      style={{ width: size, height: size, boxShadow: "0 0 0 2px var(--moo-a)" }}
    >
      <img src={`${ASSET}/avatar.png`} alt="" width={size} height={size} className="block size-full object-cover" />
    </span>
  );
}

function Greeting() {
  return (
    <div className="flex h-[54px] items-center justify-between px-4">
      <div className="flex items-center gap-2.5">
        <Avatar />
        <span className="flex flex-col">
          <span className="text-[12px] leading-4 text-(--moo-mu)">Hello, Sam</span>
          <span className="text-[16px] leading-[22px] font-semibold text-(--moo-tx)">2313131</span>
        </span>
      </div>
      <span className="corner-round flex size-8 items-center justify-center rounded-full bg-[#2c2f33]">
        <Glyph src={`${ASSET}/icon-bell.svg`} size={20} />
      </span>
    </div>
  );
}

function UsdChip() {
  return (
    <span className="flex items-center gap-0.5 rounded-sm py-px pr-1 pl-1.5 shadow-[0_0_0_1px_#4a4d52]">
      <span className="text-[10px] leading-[14px] font-medium text-(--moo-tx)">USD</span>
      <Glyph src={`${ASSET}/icon-chevron-up.svg`} size={10} />
    </span>
  );
}

function Money({ int, dec, size = "xl" }: { int: string; dec: string; size?: "xl" | "lg" | "md" }) {
  const big = size === "xl" ? "text-[32px] leading-10" : size === "lg" ? "text-[26px] leading-8" : "text-[20px] leading-7";
  const small = size === "xl" ? "text-[22px]" : size === "lg" ? "text-[18px]" : "text-[15px]";
  return (
    <span className="flex items-baseline gap-1 tabular-nums">
      <span className={`${small} font-semibold text-(--moo-a)`}>$</span>
      <span className={`${big} font-bold tracking-[-0.3px] text-(--moo-tx)`}>{int}</span>
      <span className={`${small} font-medium text-(--moo-mu)`}>{dec}</span>
    </span>
  );
}

function TotalLine({ eye = true }: { eye?: boolean }) {
  return (
    <span className="flex items-center gap-2">
      <span className="text-[11px] leading-[14px] text-(--moo-mu)">Total assets</span>
      <UsdChip />
      {eye ? <Glyph src={`${ASSET}/icon-eye.svg`} size={15} /> : null}
    </span>
  );
}

function DailyPL({ value = "+$1,938.02", pct = "+0.09%", down = false }: { value?: string; pct?: string; down?: boolean }) {
  const tone = down ? "text-(--moo-dn)" : "text-(--moo-up)";
  return (
    <span className="flex flex-col items-end">
      <span className="text-[11px] leading-[14px] text-(--moo-mu)">Daily P/L</span>
      <span className={`flex items-center gap-0.5 text-[12px] leading-4 font-medium ${tone}`}>
        <svg width="9" height="9" viewBox="0 0 9 9" aria-hidden className={down ? "rotate-90" : ""}>
          <path d="M1.5 7.5 7.5 1.5M3 1.5h4.5V6" stroke="currentColor" strokeWidth="1.2" fill="none" />
        </svg>
        {value}
      </span>
      <span className={`text-[10px] leading-[14px] ${tone}`}>{pct}</span>
    </span>
  );
}

const ALLOC = [
  { label: "Savings", color: "var(--moo-blue)", share: 37.4 },
  { label: "Cash Investment", color: "var(--moo-up)", share: 45.4 },
  { label: "Margin Investment", color: "var(--moo-a)", share: 17.2 },
];

function Allocation() {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex h-1.5 gap-[3px]">
        {ALLOC.map((item) => (
          <span
            key={item.label}
            className="moo-ui-grow block rounded-sm"
            style={{ width: `${item.share}%`, background: item.color }}
          />
        ))}
      </div>
      <div className="flex gap-3">
        {ALLOC.map((item) => (
          <span key={item.label} className="flex items-center gap-1">
            <span className="corner-round size-[7px] rounded-full" style={{ background: item.color }} />
            <span className="text-[11px] leading-[14px] text-(--moo-mu)">{item.label}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

const ACTIONS = [
  { label: "Deposit", src: `${ASSET}/icon-deposit.svg`, well: "rgba(255,102,0,0.14)" },
  { label: "Withdraw", src: `${ASSET}/icon-withdraw.svg`, well: "rgba(89,140,255,0.14)" },
  { label: "Transfer", src: `${ASSET}/icon-transfer.svg`, well: "rgba(0,217,99,0.14)" },
  { label: "Order", src: `${ASSET}/icon-notebook.svg`, well: "rgba(236,171,80,0.14)" },
  { label: "More", src: `${ASSET}/icon-more.svg`, well: "rgba(140,140,140,0.16)" },
];

function Actions() {
  return (
    <div className="flex items-center gap-2 px-4 py-2.5">
      {ACTIONS.map((action) => (
        <span key={action.label} className="flex min-w-px flex-1 flex-col items-center gap-1.5">
          <span className="flex size-11 items-center justify-center rounded-md" style={{ background: action.well }}>
            <Glyph src={action.src} size={20} />
          </span>
          <span className="text-[11px] leading-[14px] text-(--moo-mu)">{action.label}</span>
        </span>
      ))}
    </div>
  );
}

function TabBar() {
  const items = [
    ["Home", "icon-home"],
    ["Investment", "icon-invest"],
    ["Wealth", "icon-wealth-nav"],
    ["Discover", "icon-discover"],
    ["Account", "icon-wallet"],
  ] as const;
  return (
    <div className="absolute inset-x-0 bottom-0 border-t-[0.5px] border-[#444] bg-[#191919]">
      <div className="flex h-[54px] items-center px-2">
        {items.map(([label, icon]) => {
          const on = label === "Account";
          return (
            <span key={label} className="flex min-w-px flex-1 flex-col items-center gap-0.5 py-1">
              <Glyph src={`${ASSET}/${icon}.svg`} size={20} tint={on ? "var(--moo-a)" : "var(--moo-fa)"} />
              <span className={`text-[10px] leading-[14px] ${on ? "text-(--moo-a)" : "text-(--moo-fa)/70"}`}>{label}</span>
            </span>
          );
        })}
      </div>
      <div className="relative h-[30px]">
        <span className="corner-round absolute bottom-2 left-1/2 h-[5px] w-36 -translate-x-1/2 rounded-full bg-white" />
      </div>
    </div>
  );
}

function Spark({ id, className = "" }: { id: string; className?: string }) {
  const line = "M1 30 9 24 15 27 22 18 28 22 35 14 41 19 48 11 54 16 61 8 67 13 74 4 79 2";
  return (
    <svg viewBox="0 0 80 36" className={className} aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--moo-a)" stopOpacity="0.38" />
          <stop offset="1" stopColor="var(--moo-a)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${line}V36H1Z`} fill={`url(#${id})`} />
      <path className="moo-ui-draw" d={line} fill="none" stroke="var(--moo-a)" strokeWidth="1.4" strokeLinejoin="round" pathLength={1} />
    </svg>
  );
}

function Chevron({ open = true, size = 12 }: { open?: boolean; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 12 12"
      aria-hidden
      className="moo-ui-chev"
      style={{ rotate: open ? "0deg" : "180deg" }}
    >
      <path d="M2.5 7.5 6 4l3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function FlagUS() {
  return (
    <svg viewBox="0 0 20 20" className="size-5 shrink-0" aria-hidden>
      <defs>
        <clipPath id="moo-us">
          <circle cx="10" cy="10" r="10" />
        </clipPath>
      </defs>
      <g clipPath="url(#moo-us)">
        <rect width="20" height="20" fill="#f4f4f4" />
        {[0, 3, 6, 9, 12, 15, 18].map((y) => (
          <rect key={y} y={y} width="20" height="1.5" fill="#d8232a" />
        ))}
        <rect width="10" height="10.5" fill="#24418f" />
      </g>
    </svg>
  );
}

function FlagHK() {
  return (
    <svg viewBox="0 0 20 20" className="size-5 shrink-0" aria-hidden>
      <circle cx="10" cy="10" r="10" fill="#e5232a" />
      {[0, 72, 144, 216, 288].map((r) => (
        <path key={r} d="M10 10c-1.4-1.5-1.5-3.6.2-5.6.6 1.4.9 3.2-.2 5.6Z" fill="white" transform={`rotate(${r} 10 10)`} />
      ))}
    </svg>
  );
}

/* ------------------------------------------------------- account details */

type Row = { sym: string; name: string; pos: string; qty: string; cur: string; avg: string; pl: string; down?: boolean };
type Kind = {
  label: string;
  total: [string, string];
  daily: [string, string];
  down?: boolean;
  stats: [string, string, "up" | "dn" | "tx"][];
  groups: { market: "US" | "HK"; label: string; cap: string; rows: Row[] }[];
};

const SEC_US: Row[] = [
  { sym: "NVDA", name: "NVIDIA", pos: "1,660.00", qty: "10", cur: "166.60", avg: "190.02", pl: "166.60" },
  { sym: "SQQQ", name: "ProShares UltraPro", pos: "1,660.00", qty: "10", cur: "166.60", avg: "190.02", pl: "-26.60", down: true },
];
const SEC_HK: Row[] = [
  { sym: "00700", name: "Tencent", pos: "3,880.00", qty: "10", cur: "388.00", avg: "352.40", pl: "356.00" },
  { sym: "09988", name: "Alibaba", pos: "1,920.00", qty: "20", cur: "96.00", avg: "104.80", pl: "-176.00", down: true },
];

function kindsFor(account: number, scheme: 1 | 2): Kind[] {
  if (account === 0) {
    return [
      {
        label: "Demand",
        total: ["532,452", ".32"],
        daily: ["+$256.15", "+0.05%"],
        stats: [
          ["Balance", "532,452", "tx"],
          ["Interest", "+1,256.40", "up"],
          ["APY", "4.10%", "tx"],
          ["Available", "532,452", "tx"],
          ["Accrued", "+256.15", "up"],
          ["Term", "Flexible", "tx"],
        ],
        groups: [],
      },
      {
        label: "Fixed",
        total: ["267,226", ".16"],
        daily: ["+$256.15", "+0.10%"],
        stats: [
          ["Principal", "260,000", "tx"],
          ["Interest", "+7,226.16", "up"],
          ["APY", "4.60%", "tx"],
          ["Matures", "2027-03", "tx"],
          ["Accrued", "+256.15", "up"],
          ["Term", "12 months", "tx"],
        ],
        groups: [],
      },
    ];
  }
  const margin = account === 2;
  return [
    {
      label: "Securities",
      total: margin ? ["367,766", ".15"] : scheme === 1 ? ["970,733", ".45"] : ["970,733", ".45"],
      daily: margin ? ["-$1,938.02", "-0.52%"] : ["+$1,938.02", "+0.09%"],
      down: margin,
      stats: [
        ["Total securities value", scheme === 1 ? "132,321" : "812,450", "tx"],
        ["P&L", scheme === 1 ? "+21,938.02" : "+13,280.55", "up"],
        ["Excess liquidity", scheme === 1 ? "132,321" : "158,283", "tx"],
        ["Est. Cash balance", scheme === 1 ? "132,321" : "158,283", "tx"],
        ["Max BP", "+341,938.02", "up"],
        ["Leverage", margin ? "1.8×" : "No Leverage", "tx"],
      ],
      groups: [
        { market: "US", label: "US Mkt Cap", cap: "22,268", rows: SEC_US },
        { market: "HK", label: "HK Mkt Cap", cap: "22,268", rows: SEC_HK },
      ],
    },
    {
      label: "Mutual Funds",
      total: margin ? ["98,420", ".60"] : ["312,458", ".30"],
      daily: ["+$562.40", "+0.18%"],
      stats: [
        ["Fund value", margin ? "98,420" : "312,458", "tx"],
        ["P&L", "+8,420.16", "up"],
        ["Pending", "0", "tx"],
        ["Est. Cash balance", "12,300", "tx"],
        ["Dividends", "+1,204.88", "up"],
        ["Leverage", margin ? "1.2×" : "No Leverage", "tx"],
      ],
      groups: [
        {
          market: "US",
          label: "US Funds",
          cap: "18,240",
          rows: [
            { sym: "VOO", name: "Vanguard S&P 500", pos: "9,120.00", qty: "18", cur: "506.70", avg: "472.10", pl: "622.80" },
            { sym: "QQQ", name: "Invesco QQQ Trust", pos: "9,120.00", qty: "21", cur: "434.30", avg: "441.00", pl: "-140.70", down: true },
          ],
        },
        {
          market: "HK",
          label: "HK Funds",
          cap: "6,120",
          rows: [
            { sym: "02800", name: "Tracker Fund HK", pos: "6,120.00", qty: "300", cur: "20.40", avg: "18.90", pl: "450.00" },
          ],
        },
      ],
    },
    {
      label: "Crypto",
      total: margin ? ["42,118", ".20"] : ["115,064", ".30"],
      daily: ["-$1,456.10", "-1.25%"],
      down: true,
      stats: [
        ["Holdings value", margin ? "42,118" : "115,064", "tx"],
        ["P&L", "-3,820.44", "dn"],
        ["Excess liquidity", "21,040", "tx"],
        ["Est. Cash balance", "8,200", "tx"],
        ["Max BP", "+64,300.00", "up"],
        ["Leverage", margin ? "2.0×" : "No Leverage", "tx"],
      ],
      groups: [
        {
          market: "US",
          label: "US Spot",
          cap: "12,880",
          rows: [
            { sym: "BTC", name: "Bitcoin", pos: "96,420.00", qty: "1", cur: "96,420", avg: "98,110", pl: "-1,690.00", down: true },
            { sym: "ETH", name: "Ethereum", pos: "18,644.30", qty: "5", cur: "3,728.86", avg: "3,602.10", pl: "633.80" },
          ],
        },
      ],
    },
  ];
}

const ACCOUNTS = ["Savings", "Cash Invest", "Margin"];

function PortfolioGroup({
  group,
  open,
  onToggle,
  interactive,
}: {
  group: Kind["groups"][number];
  open: boolean;
  onToggle: () => void;
  interactive: boolean;
}) {
  const head = (
    <>
      <span className="flex items-center gap-2">
        {group.market === "US" ? <FlagUS /> : <FlagHK />}
        <span className="text-[15px] leading-5 font-medium text-(--moo-tx)">{group.label}</span>
      </span>
      <span className="flex items-center gap-1.5 text-[15px] leading-5 font-medium text-(--moo-up) tabular-nums">
        {group.cap}
        <span className="text-(--moo-mu)">
          <Chevron open={open} />
        </span>
      </span>
    </>
  );
  return (
    <div className="border-t border-(--moo-line)">
      {interactive ? (
        <button type="button" className="flex w-full items-center justify-between py-3.5" aria-expanded={open} onClick={onToggle}>
          {head}
        </button>
      ) : (
        <div className="flex w-full items-center justify-between py-3.5">{head}</div>
      )}
      <div className="moo-ui-fold" data-open={open ? "" : undefined}>
        <div className="overflow-hidden">
          <div className="grid grid-cols-[1.25fr_1fr_1fr_0.8fr] pb-1 text-[10px] leading-[14px] text-(--moo-fa)">
            <span>Name</span>
            <span className="text-right">Position | Mkt</span>
            <span className="text-right">Current | Avg Price</span>
            <span className="text-right">P&L</span>
          </div>
          {group.rows.map((row, index) => (
            <div
              key={row.sym}
              className={`grid grid-cols-[1.25fr_1fr_1fr_0.8fr] py-2.5 tabular-nums ${index ? "border-t border-(--moo-line)" : ""}`}
            >
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-[13px] leading-[18px] font-medium text-(--moo-tx)">{row.sym}</span>
                <span className="truncate text-[10px] leading-[14px] text-(--moo-fa)">{row.name}</span>
              </span>
              <span className="flex flex-col items-end">
                <span className="text-[13px] leading-[18px] text-(--moo-tx)">{row.pos}</span>
                <span className="text-[10px] leading-[14px] text-(--moo-fa)">{row.qty}</span>
              </span>
              <span className="flex flex-col items-end">
                <span className="text-[13px] leading-[18px] text-(--moo-tx)">{row.cur}</span>
                <span className="text-[10px] leading-[14px] text-(--moo-fa)">{row.avg}</span>
              </span>
              <span className={`text-right text-[13px] leading-[18px] font-medium ${row.down ? "text-(--moo-dn)" : "text-(--moo-up)"}`}>
                {row.pl}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Tap({
  interactive,
  on,
  onClick,
  className,
  children,
}: {
  interactive: boolean;
  on: boolean;
  onClick: () => void;
  className: string;
  children: ReactNode;
}) {
  if (!interactive) return <span className={className}>{children}</span>;
  return (
    <button type="button" className={className} aria-pressed={on} onClick={onClick}>
      {children}
    </button>
  );
}

function StatGrid({ stats, align = "split" }: { stats: Kind["stats"]; align?: "split" | "left" }) {
  return (
    <div className="grid grid-cols-3 gap-x-3 gap-y-3">
      {stats.map(([label, value, tone], index) => (
        <span
          key={label}
          className={`flex min-w-0 flex-col gap-0.5 ${align === "split" && index % 3 === 2 ? "items-end text-right" : ""}`}
        >
          <span className="truncate text-[11px] leading-[14px] text-(--moo-mu)">{label}</span>
          <span
            className={`text-[13px] leading-[18px] tabular-nums ${
              tone === "up" ? "text-(--moo-up)" : tone === "dn" ? "text-(--moo-dn)" : "text-(--moo-tx)"
            }`}
          >
            {value}
          </span>
        </span>
      ))}
    </div>
  );
}

/** Kind summary: total, daily P/L and the six account figures. */
function KindSummary({ kind }: { kind: Kind }) {
  return (
    <div key={kind.label} className="moo-ui-swap flex flex-col gap-3">
      <div className="flex items-start justify-between">
        <span className="flex flex-col gap-0.5">
          <span className="text-[11px] leading-[14px] text-(--moo-mu)">Total assets</span>
          <Money int={kind.total[0]} dec={kind.total[1]} size="lg" />
        </span>
        <DailyPL value={kind.daily[0]} pct={kind.daily[1]} down={kind.down} />
      </div>
      <StatGrid stats={kind.stats} />
    </div>
  );
}

/**
 * Account Details. Scheme 1 uses underline tabs and an open page;
 * scheme 2 uses pill tabs and grouped cards.
 */
export function AccountDetails({
  scheme = 1,
  interactive = false,
  initialAccount = 1,
}: {
  scheme?: 1 | 2;
  interactive?: boolean;
  initialAccount?: number;
}) {
  const [account, setAccount] = useState(initialAccount);
  const [kindIndex, setKindIndex] = useState(0);
  const [closed, setClosed] = useState<Record<string, boolean>>({});
  const kinds = kindsFor(account, scheme);
  const kind = kinds[Math.min(kindIndex, kinds.length - 1)];
  const count = kind.groups.reduce((sum, group) => sum + group.rows.length, 0);
  const sparkId = `moo-spark-${scheme}`;

  const pickAccount = (index: number) => {
    setAccount(index);
    setKindIndex(0);
  };

  const accountTabs =
    scheme === 1 ? (
      <div className="relative grid grid-cols-3 border-b border-(--moo-line)">
        {ACCOUNTS.map((label, index) => (
          <Tap
            key={label}
            interactive={interactive}
            on={index === account}
            onClick={() => pickAccount(index)}
            className={`py-2.5 text-center text-[16px] leading-6 transition-colors duration-300 ${
              index === account ? "text-(--moo-a)" : "text-(--moo-tx)"
            }`}
          >
            {label}
          </Tap>
        ))}
        <span
          className="moo-ui-ink absolute bottom-[-1px] h-0.5 w-1/3 bg-(--moo-a)"
          style={{ translate: `${account * 100}% 0` }}
          aria-hidden
        />
      </div>
    ) : (
      <div className="grid grid-cols-3 gap-2 px-4">
        {ACCOUNTS.map((label, index) => (
          <Tap
            key={label}
            interactive={interactive}
            on={index === account}
            onClick={() => pickAccount(index)}
            className={`corner-round rounded-full py-1.5 text-center text-[13px] leading-[18px] transition-colors duration-300 ${
              index === account ? "bg-(--moo-a) text-(--moo-on-a)" : "text-(--moo-tx) shadow-[inset_0_0_0_1px_#3a3d42]"
            }`}
          >
            {label}
          </Tap>
        ))}
      </div>
    );

  const kindTabs =
    scheme === 1 ? (
      <div className="flex gap-2">
        {kinds.map((item, index) => (
          <Tap
            key={item.label}
            interactive={interactive}
            on={item === kind}
            onClick={() => setKindIndex(index)}
            className={`corner-round rounded-full px-3.5 py-1.5 text-[14px] leading-5 transition-colors duration-300 ${
              item === kind ? "bg-(--moo-a) text-(--moo-on-a)" : "text-(--moo-tx) shadow-[inset_0_0_0_1px_#3a3d42]"
            }`}
          >
            {item.label}
          </Tap>
        ))}
      </div>
    ) : (
      <div className="flex gap-5 px-4">
        {kinds.map((item, index) => (
          <Tap
            key={item.label}
            interactive={interactive}
            on={item === kind}
            onClick={() => setKindIndex(index)}
            className={`relative pb-1.5 text-[15px] leading-5 transition-colors duration-300 ${
              item === kind ? "font-medium text-(--moo-a)" : "text-(--moo-mu)"
            }`}
          >
            {item.label}
            <span
              className={`absolute inset-x-0 bottom-0 h-0.5 origin-left bg-(--moo-a) transition-transform duration-300 ${item === kind ? "scale-x-100" : "scale-x-0"}`}
              aria-hidden
            />
          </Tap>
        ))}
      </div>
    );

  const portfolio = kind.groups.length ? (
    <>
      <div className="flex items-center justify-between py-3.5">
        <span className="flex items-baseline gap-3">
          <span className="text-[17px] leading-6 font-medium text-(--moo-a)">My portfolio({count})</span>
          <span className="text-[15px] leading-6 text-(--moo-mu)">Order(5)</span>
        </span>
        {scheme === 2 ? (
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden className="text-(--moo-mu)">
            <path d="M8 1.5 13.6 4.7v6.6L8 14.5l-5.6-3.2V4.7Z" fill="none" stroke="currentColor" strokeWidth="1.2" />
            <circle cx="8" cy="8" r="2.2" fill="none" stroke="currentColor" strokeWidth="1.2" />
          </svg>
        ) : null}
      </div>
      {kind.groups.map((group) => {
        const key = `${account}-${kind.label}-${group.label}`;
        return (
          <PortfolioGroup
            key={key}
            group={group}
            open={!closed[key]}
            interactive={interactive}
            onToggle={() => setClosed((value) => ({ ...value, [key]: !value[key] }))}
          />
        );
      })}
    </>
  ) : (
    <div className="flex flex-col gap-3 py-4">
      <span className="text-[17px] leading-6 font-medium text-(--moo-a)">Interest history</span>
      {["Mar", "Feb", "Jan"].map((month, index) => (
        <span key={month} className="flex items-center justify-between border-t border-(--moo-line) pt-3 text-[13px] leading-[18px]">
          <span className="text-(--moo-tx)">2026-{month}</span>
          <span className="text-(--moo-up) tabular-nums">+{(1256.4 - index * 38.2).toFixed(2)}</span>
        </span>
      ))}
    </div>
  );

  return (
    <div className="moo-ui-app relative h-full overflow-hidden">
      <StatusBar />
      <div className="relative flex h-12 items-center justify-center px-4">
        <svg width="20" height="20" viewBox="0 0 20 20" className="absolute left-4" aria-hidden>
          <path d="M16 10H4m5-5-5 5 5 5" fill="none" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="text-[18px] leading-6 font-semibold text-white">Account Details</span>
        <svg width="20" height="20" viewBox="0 0 20 20" className="absolute right-4" aria-hidden>
          <rect x="4" y="2.5" width="12" height="15" rx="2" fill="none" stroke="white" strokeWidth="1.4" />
          <path d="M7 6.5h6M7 10h6M7 13.5h4M2.5 6h2M2.5 10h2M2.5 14h2" stroke="white" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      </div>

      {accountTabs}

      {scheme === 1 ? (
        <>
          <div className="flex flex-col gap-5 px-4 pt-5">
            <div className="flex items-start justify-between">
              <span className="flex flex-col gap-1">
                <TotalLine />
                <Money int="2,138,178" dec=".08" />
              </span>
              <span className="flex flex-col items-end gap-1">
                <span className="text-[11px] leading-[14px] text-(--moo-mu)">P&L Analysis</span>
                <Spark id={sparkId} className="h-9 w-20" />
              </span>
            </div>
            {kindTabs}
            <KindSummary kind={kind} />
            <span className="flex justify-center text-(--moo-mu)">
              <Chevron />
            </span>
          </div>
          <div className="mt-3 bg-[#16181b] px-4">{portfolio}</div>
        </>
      ) : (
        <div className="flex flex-col gap-3 pt-3">
          <div className="mx-4 flex items-start justify-between rounded-md bg-(--moo-card) p-3.5 shadow-[inset_0_0_0_0.5px_var(--moo-line)]">
            <span className="flex flex-col gap-1">
              <TotalLine />
              <Money int="2,138,178" dec=".08" />
            </span>
            <span className="flex flex-col items-end gap-1">
              <span className="text-[11px] leading-[14px] text-(--moo-mu)">P&L Analysis</span>
              <Spark id={sparkId} className="h-9 w-20" />
            </span>
          </div>
          {kindTabs}
          <div className="mx-4 rounded-md bg-(--moo-card) p-3.5 shadow-[inset_0_0_0_0.5px_var(--moo-line)]">
            <KindSummary kind={kind} />
          </div>
          <div className="mx-4 rounded-md bg-(--moo-card) px-3.5 shadow-[inset_0_0_0_0.5px_var(--moo-line)]">{portfolio}</div>
        </div>
      )}
    </div>
  );
}

/** Floating detail card from slide 10: the scheme-1 summary at a larger read. */
export function SummaryCard() {
  const kind = kindsFor(1, 1)[0];
  return (
    <div className="moo-ui-app flex h-full flex-col gap-5 p-6">
      <div className="flex items-start justify-between">
        <span className="flex flex-col gap-1">
          <TotalLine />
          <Money int="2,138,178" dec=".08" />
        </span>
        <span className="flex flex-col items-end gap-1">
          <span className="text-[11px] leading-[14px] text-(--moo-mu)">P&L Analysis</span>
          <Spark id="moo-spark-card" className="h-9 w-20" />
        </span>
      </div>
      <div className="flex gap-2">
        {["Securities", "Mutual Funds", "Crypto"].map((label, index) => (
          <span
            key={label}
            className={`corner-round rounded-full px-3.5 py-1.5 text-[14px] leading-5 ${
              index === 0 ? "bg-(--moo-a) text-(--moo-on-a)" : "text-(--moo-tx) shadow-[inset_0_0_0_1px_#3a3d42]"
            }`}
          >
            {label}
          </span>
        ))}
      </div>
      <KindSummary kind={{ ...kind, total: ["970,733", ".38"], daily: ["+$1,938.02", "+1.04%"] }} />
      <span className="flex justify-center text-(--moo-mu)">
        <Chevron />
      </span>
    </div>
  );
}

/* ------------------------------------------------------------- home pages */

const DETAILS = [
  { title: "Savings", hint: "Demand + Fixed", amount: "$799,678.48", change: "+$512.30", color: "var(--moo-blue)" },
  { title: "Cash Investment", hint: "Securities & Funds & Crypto", amount: "$970,733.45", change: "+$1,245.38", color: "var(--moo-up)" },
  { title: "Margin Investment", hint: "Securities & Funds & Crypto", amount: "$367,766.15", change: "-$1,938.02", color: "var(--moo-a)", down: true },
];

/** Scheme 1, collapsed: the chart folds away and the account groups lead. */
export function HomeCollapsed() {
  return (
    <div className="moo-ui-app moo-ui-glow relative h-full overflow-hidden">
      <StatusBar />
      <Greeting />
      <div className="flex flex-col gap-4 px-4 pt-4">
        <div className="flex items-start justify-between">
          <span className="flex flex-col gap-1">
            <TotalLine />
            <Money int="2,138,178" dec=".08" />
          </span>
          <DailyPL />
        </div>
        <Allocation />
        <span className="flex justify-center text-(--moo-mu)">
          <Chevron open={false} />
        </span>
      </div>
      <Actions />
      <div className="px-4">
        <div className="flex items-center justify-between py-3">
          <span className="text-[18px] leading-6 font-semibold text-white">Details</span>
          <span className="text-[13px] leading-[18px] font-medium text-(--moo-a)">View more</span>
        </div>
        <div className="flex flex-col gap-3">
          {DETAILS.map((item) => (
            <div key={item.title} className="flex items-center justify-between rounded-md bg-(--moo-card) p-3.5">
              <span className="flex items-center gap-2">
                <span className="corner-round size-[7px] rounded-full" style={{ background: item.color }} />
                <span className="flex flex-col gap-0.5">
                  <span className="text-[16px] leading-6 font-medium text-(--moo-tx)">{item.title}</span>
                  <span className="text-[11px] leading-[14px] text-(--moo-fa)">{item.hint}</span>
                </span>
              </span>
              <span className="flex flex-col items-end gap-0.5">
                <span className="text-[16px] leading-6 font-medium text-(--moo-tx) tabular-nums">{item.amount}</span>
                <span className={`text-[11px] leading-[14px] ${item.down ? "text-(--moo-dn)" : "text-(--moo-up)"}`}>{item.change}</span>
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Scheme 1, expanded: the same page the home 3D phone wears. */
export function HomeExpanded() {
  return (
    <div className="moo-ui-app relative h-full overflow-hidden">
      <TotalAssetsCover layout="device" />
    </div>
  );
}

/** The chart card that lifts out of the expanded page on slide 9. */
export function ChartCard() {
  return (
    <div className="moo-ui-app flex h-full flex-col gap-4 p-5">
      <TotalAssetsHero />
      <TotalAssetsChart fillId="moo-zoom-fill" />
    </div>
  );
}

/** Scheme 2: totals in one card, then accounts as labelled sections. */
export function HomeScheme2() {
  return (
    <div className="moo-ui-app moo-ui-glow-low relative h-full overflow-hidden">
      <StatusBar />
      <Greeting />
      <div className="mx-4 mt-3 flex flex-col gap-4 rounded-md bg-(--moo-card) p-4 shadow-[inset_0_0_0_0.5px_var(--moo-line)]">
        <div className="flex items-start justify-between">
          <span className="flex flex-col gap-1">
            <TotalLine />
            <Money int="2,138,178" dec=".08" />
          </span>
          <DailyPL />
        </div>
        <Allocation />
      </div>
      <div className="pt-2">
        <Actions />
      </div>
      <div className="flex flex-col gap-3 px-4 pt-3">
        <span className="text-[19px] leading-7 font-semibold text-white">Savings</span>
        <div className="grid grid-cols-2 gap-3">
          {[
            ["$532,452.32", "Demand deposit"],
            ["$267,226.16", "Fixed Deposit"],
          ].map(([amount, label]) => (
            <span key={label} className="moo-ui-sheen flex flex-col gap-1 rounded-md bg-(--moo-card) p-3.5 shadow-[inset_0_0_0_0.5px_var(--moo-line)]">
              <span className="text-[16px] leading-6 font-medium text-(--moo-tx) tabular-nums">{amount}</span>
              <span className="text-[11px] leading-[14px] text-(--moo-up)">+$256.15</span>
              <span className="pt-1 text-[11px] leading-[14px] text-(--moo-mu)">{label}</span>
            </span>
          ))}
        </div>
        <span className="pt-2 text-[19px] leading-7 font-semibold text-white">Cash Investment</span>
        <div className="flex flex-col rounded-md bg-(--moo-card) px-3.5 shadow-[inset_0_0_0_0.5px_var(--moo-line)]">
          <div className="flex items-center justify-between py-3.5">
            <span className="flex flex-col gap-0.5">
              <span className="text-[11px] leading-[14px] text-(--moo-mu)">Total balance</span>
              <span className="flex items-center gap-2">
                <span className="text-[18px] leading-6 font-semibold text-(--moo-tx) tabular-nums">$970,733.45</span>
                <span className="rounded-sm bg-[rgba(22,215,100,0.12)] px-1.5 text-[10px] leading-4 text-(--moo-up)">↗ +$1,245.38</span>
              </span>
            </span>
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden className="text-(--moo-mu)">
              <path d="m5 3 4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
          </div>
          {[
            ["US & HK Stocks", "6 share", "$543,210.85", "+0.42%", `${ASSET}/icon-trade.svg`],
            ["Mutual Funds", "3 funds", "$312,458.30", "+0.18%", `${ASSET}/icon-fund.svg`],
          ].map(([name, note, amount, change, icon]) => (
            <div key={name} className="flex items-center justify-between border-t border-(--moo-line) py-3">
              <span className="flex items-center gap-2.5">
                <span className="flex size-8 items-center justify-center rounded-sm bg-[#262930]">
                  <Glyph src={icon} size={16} />
                </span>
                <span className="flex flex-col">
                  <span className="text-[14px] leading-5 font-medium text-(--moo-tx)">{name}</span>
                  <span className="text-[11px] leading-[14px] text-(--moo-fa)">{note}</span>
                </span>
              </span>
              <span className="flex flex-col items-end">
                <span className="text-[14px] leading-5 font-medium text-(--moo-tx) tabular-nums">{amount}</span>
                <span className="text-[11px] leading-[14px] text-(--moo-up)">{change}</span>
              </span>
            </div>
          ))}
        </div>
      </div>
      <TabBar />
    </div>
  );
}

/* ------------------------------------------------------------- wireframes */

function WireRows() {
  return (
    <div className="flex flex-col">
      {[
        ["储", "储蓄账户", "21.4%", "$456,720.50", "+$3,210", true],
        ["投", "现金投资", "57.9%", "$1,238,030", "+$41,938", false],
        ["融", "融资投资", "20.7%", "$443,427", "+$9,171", false],
      ].map(([mark, name, share, amount, change, arrow]) => (
        <div key={String(name)} className="flex items-center justify-between border-b border-[#2a2c2f] py-4">
          <span className="flex items-center gap-3">
            <span className="flex size-8 items-center justify-center rounded-sm bg-[#2a2c2f] text-[12px] text-[#8a8c90]">{mark}</span>
            <span className="text-[15px] text-(--moo-tx)">{name}</span>
            <span className="text-[9px] text-(--moo-fa)">{share}</span>
          </span>
          <span className="relative flex flex-col items-end">
            {arrow ? (
              <span className="moo-ui-dash absolute top-1/2 right-[calc(100%+8px)] w-24 border-t border-dashed border-(--moo-a)" aria-hidden />
            ) : null}
            <span className="text-[16px] font-semibold text-(--moo-tx) tabular-nums">{amount}</span>
            <span className="text-[10px] text-(--moo-up)">{change}</span>
          </span>
        </div>
      ))}
    </div>
  );
}

function WireTop({ header }: { header: ReactNode }) {
  return (
    <div className="flex flex-col gap-3 px-6 pt-6">
      {header}
      <span className="text-[12px] text-(--moo-mu)">总资产</span>
      <span className="-mt-2 text-[30px] leading-9 font-bold text-white tabular-nums">$2,138,178.08</span>
      <span className="flex items-center gap-3">
        <span className="rounded-sm bg-[#1d1f21] px-2 py-1 text-[11px] text-(--moo-tx)">+$1,938.02 (1.04%)</span>
        <span className="text-[11px] text-(--moo-mu)">今日</span>
      </span>
      <div className="flex h-1.5 gap-1">
        <span className="w-[22%] rounded-sm bg-(--moo-a)" />
        <span className="flex-1 rounded-sm bg-(--moo-up)" />
        <span className="w-[16%] rounded-sm bg-[#5b8def]" />
      </div>
      <div className="relative h-[110px] rounded-md bg-[#1d1f21]">
        <svg viewBox="0 0 300 110" className="absolute inset-0 size-full" aria-hidden>
          <path className="moo-ui-draw" d="M28 40 L270 80" stroke="var(--moo-up)" strokeWidth="2" fill="none" pathLength={1} />
        </svg>
      </div>
      <span className="flex gap-5 text-[10px] text-(--moo-mu)">
        <b className="font-semibold text-white">1D</b>
        <span>1W</span>
        <span>1M</span>
        <span>3M</span>
        <span>1Y</span>
        <span>ALL</span>
      </span>
      <div className="flex justify-between pt-1">
        {["转入", "转出", "兑换", "明细"].map((label) => (
          <span key={label} className="flex flex-col items-center gap-2">
            <span className="corner-round size-11 rounded-full bg-[#2a2c2f]" />
            <span className="text-[10px] text-(--moo-mu)">{label}</span>
          </span>
        ))}
      </div>
      <div className="flex items-center justify-between border-b border-[#2a2c2f] pt-3 pb-3">
        <span className="text-[14px] text-(--moo-tx)">账户明细</span>
        <span className="text-[11px] text-(--moo-a)">管理 →</span>
      </div>
    </div>
  );
}

export function WireStart() {
  return (
    <div className="moo-ui-app relative h-full overflow-hidden">
      <WireTop
        header={
          <span className="flex items-center justify-between">
            <span className="flex items-center gap-3">
              <span className="corner-round size-8 rounded-full bg-(--moo-a)" />
              <span className="text-[15px] font-medium text-(--moo-tx)">Hello, Sam</span>
            </span>
            <span className="corner-round size-7 rounded-full shadow-[inset_0_0_0_1.5px_#d6d6d6]" />
          </span>
        }
      />
      <div className="px-6">
        <WireRows />
      </div>
    </div>
  );
}

export function WireOverview() {
  return (
    <div className="moo-ui-app relative h-full overflow-hidden">
      <WireTop
        header={
          <span className="flex items-center justify-between text-(--moo-tx)">
            <span className="text-[16px]">←</span>
            <span className="text-[15px]">账户总览</span>
            <span className="text-[16px] tracking-[2px]">···</span>
          </span>
        }
      />
      <div className="px-6">
        <WireRows />
      </div>
    </div>
  );
}

export function WireSecurities() {
  const stats: [string, string, boolean][] = [
    ["Total securities value", "132,321", false],
    ["P&L", "+21,938.02", true],
    ["Excess liquidity", "132,321", false],
    ["Est. Cash balance", "132,321", false],
    ["Max BP", "+341,938.02", true],
    ["Leverage", "No Leverage", false],
  ];
  return (
    <div className="moo-ui-app relative flex h-full flex-col gap-3 overflow-hidden px-6 pt-6">
      <span className="text-center text-[15px] font-medium text-(--moo-a)">My deposit</span>
      <span className="flex items-center gap-3">
        <span className="text-[13px] text-(--moo-mu)">Total assets</span>
        <span className="rounded-sm bg-[#2a2c2f] px-2.5 py-1 text-[10px] text-(--moo-tx)">USD</span>
      </span>
      <span className="text-[30px] leading-9 font-bold text-white tabular-nums">$2,138,178.08</span>
      <span className="flex gap-2">
        {["Securities", "Investment", "Margin"].map((label, index) => (
          <span
            key={label}
            className={`rounded-sm px-3 py-1.5 text-[11px] ${index === 0 ? "bg-(--moo-a) text-white" : "bg-[#2a2c2f] text-(--moo-tx)"}`}
          >
            {label}
          </span>
        ))}
      </span>
      <span className="pt-1 text-[13px] text-(--moo-mu)">Total assets</span>
      <span className="-mt-2 text-[24px] font-bold text-white tabular-nums">$123,030.38</span>
      <div className="grid grid-cols-2 gap-x-6 gap-y-5 pt-1">
        {stats.map(([label, value, up]) => (
          <span key={label} className="flex flex-col gap-1">
            <span className="text-[9px] text-(--moo-mu)">{label}</span>
            <span className={`text-[11px] ${up ? "text-(--moo-up)" : "text-(--moo-tx)"}`}>{value}</span>
          </span>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between border-t border-[#2a2c2f] pt-4">
        <span className="text-[15px] text-(--moo-tx)">My portfolio(4)</span>
        <span className="text-[11px] text-(--moo-mu)">Order(5)</span>
      </div>
      {[
        ["NVDA", "22,268", false],
        ["SOQQ", "-26.60", true],
      ].map(([sym, pl, down]) => (
        <div key={String(sym)} className="flex items-center justify-between border-b border-[#2a2c2f] pb-4 pt-2">
          <span className="text-[14px] font-medium text-(--moo-tx)">{sym}</span>
          <span className="flex gap-3 text-[10px] text-(--moo-mu)">
            <span>10</span>
            <span>190.02</span>
            <span className={down ? "text-(--moo-dn)" : "text-(--moo-up)"}>{pl}</span>
          </span>
        </div>
      ))}
    </div>
  );
}

/* --------------------------------------------- demo variants (slide 16) */

/** A generated restyle: one framework, a new brand colour per variant. */
export function DemoAccounts({ accent, name = "Matthew" }: { accent: string; name?: string }) {
  const groups = [
    { title: "Savings", amount: "$12,500.00", change: "+4.3%", rows: [["Demand Deposit", "$5,000.00"], ["Fixed Deposit", "$4,000.00"]] },
    { title: "Cash Investment", amount: "$85,320.36", change: "+2.1%", rows: [["Securities", "$62,100.00"], ["Mutual Funds", "$18,220.36"]] },
    { title: "Margin Investment", amount: "$30,440.00", change: "-0.8%", rows: [["Crypto", "$5,000.00"]] },
  ];
  return (
    <div className="moo-ui-app relative h-full overflow-hidden" style={{ "--moo-a": accent } as CSSProperties}>
      <StatusBar />
      <div className="flex items-center justify-between px-5 pt-1">
        <span className="flex items-center gap-2.5">
          <span className="corner-round flex size-9 items-center justify-center rounded-full bg-(--moo-a) text-[14px] font-semibold text-(--moo-on-a)">
            {name[0]}
          </span>
          <span className="flex flex-col">
            <span className="text-[11px] leading-[14px] text-(--moo-mu)">Good morning</span>
            <span className="text-[16px] leading-5 font-semibold text-(--moo-tx)">{name}</span>
          </span>
        </span>
        <span className="flex gap-2">
          <span className="corner-round size-8 rounded-full bg-[#24262a]" />
          <span className="corner-round size-8 rounded-full bg-[#24262a]" />
        </span>
      </div>
      <div className="mx-5 mt-4 rounded-lg bg-(--moo-card) p-4 shadow-[inset_0_0_0_0.5px_var(--moo-line)]">
        <span className="text-[11px] leading-[14px] text-(--moo-mu)">Total Balance (USD)</span>
        <span className="mt-1 flex items-baseline gap-1">
          <span className="text-[18px] font-semibold text-(--moo-a)">$</span>
          <span className="text-[34px] leading-10 font-bold text-(--moo-tx) tabular-nums">138,248</span>
          <span className="text-[18px] text-(--moo-mu)">.58</span>
        </span>
        <span className="mt-2 flex gap-4 text-[11px] leading-[14px]">
          <span className="text-(--moo-mu)">
            Today&apos;s P/L <b className="font-medium text-(--moo-up)">+$1,280.33</b>
          </span>
          <span className="text-(--moo-mu)">
            Unrealized <b className="font-medium text-(--moo-up)">+$19,456.20</b>
          </span>
        </span>
        <div className="mt-3 flex h-1.5 gap-[3px]">
          <span className="w-[24%] rounded-sm bg-(--moo-blue)" />
          <span className="flex-1 rounded-sm bg-(--moo-a)" />
          <span className="w-[18%] rounded-sm bg-[#a259ff]" />
        </div>
      </div>
      <div className="flex items-center justify-between px-5 pt-5 pb-2">
        <span className="text-[16px] font-semibold text-(--moo-tx)">My Accounts</span>
        <span className="rounded-sm bg-[rgba(22,215,100,0.12)] px-2 text-[11px] leading-5 text-(--moo-up)">+4.3%</span>
      </div>
      <div className="flex flex-col gap-3 px-5">
        {groups.map((group) => (
          <div key={group.title} className="rounded-md bg-(--moo-card) px-3.5 shadow-[inset_0_0_0_0.5px_var(--moo-line)]">
            <div className="flex items-center justify-between py-3">
              <span className="flex flex-col">
                <span className="text-[11px] leading-[14px] text-(--moo-mu)">{group.title}</span>
                <span className="text-[17px] leading-6 font-semibold text-(--moo-tx) tabular-nums">{group.amount}</span>
              </span>
              <span className={`text-[12px] ${group.change.startsWith("-") ? "text-(--moo-dn)" : "text-(--moo-up)"}`}>{group.change}</span>
            </div>
            {group.rows.map(([label, value]) => (
              <div key={label} className="flex items-center justify-between border-t border-(--moo-line) py-2.5">
                <span className="flex items-center gap-2.5">
                  <span className="size-6 rounded-sm bg-(--moo-a)/15" />
                  <span className="text-[13px] text-(--moo-tx)">{label}</span>
                </span>
                <span className="text-[13px] text-(--moo-tx) tabular-nums">{value}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
      <TabBar />
    </div>
  );
}

/* ----------------------------------------- Claude review preview (slide 17) */

export function ReviewPreview() {
  return (
    <div className="moo-ui-app relative h-full overflow-hidden">
      <StatusBar tight />
      <div className="relative flex h-11 items-center justify-center">
        <span className="absolute left-4 text-[18px] text-white">‹</span>
        <span className="text-[17px] font-semibold text-white">Account Details</span>
      </div>
      <div className="grid grid-cols-3 border-b border-(--moo-line) text-center text-[13px]">
        <span className="py-2 text-(--moo-mu)">Savings</span>
        <span className="border-b-2 border-(--moo-a) py-2 text-(--moo-a)">Cash Invest</span>
        <span className="py-2 text-(--moo-mu)">Margin</span>
      </div>
      <div className="flex flex-col gap-1 px-4 pt-4">
        <span className="text-[11px] text-(--moo-mu)">Total assets · USD</span>
        <span className="flex items-baseline">
          <span className="text-[20px] text-(--moo-mu)">$</span>
          <span className="text-[34px] leading-10 font-semibold text-white tabular-nums">2,138,178</span>
          <span className="text-[18px] text-(--moo-mu)">.08</span>
        </span>
        <span className="flex items-center gap-2 text-[12px]">
          <span className="text-(--moo-a)">↗ +$1,938.02</span>
          <span className="rounded-sm bg-(--moo-a)/15 px-1.5 text-(--moo-a)">+1.04%</span>
        </span>
      </div>
      <svg viewBox="0 0 402 120" className="mt-5 block w-full" aria-hidden>
        <defs>
          <linearGradient id="moo-review-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--moo-a)" stopOpacity="0.35" />
            <stop offset="1" stopColor="var(--moo-a)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M0 92C40 90 70 70 110 74S170 60 200 52 260 58 300 38 360 30 402 16V120H0Z"
          fill="url(#moo-review-fill)"
        />
        <path
          className="moo-ui-draw"
          d="M0 92C40 90 70 70 110 74S170 60 200 52 260 58 300 38 360 30 402 16"
          fill="none"
          stroke="var(--moo-a)"
          strokeWidth="2"
          pathLength={1}
        />
      </svg>
      <div className="flex justify-between px-4 pt-3 text-[11px] text-(--moo-mu)">
        {["1D", "1W", "1M", "3M", "1Y", "ALL"].map((label) => (
          <span key={label} className={label === "1M" ? "corner-round rounded-full bg-(--moo-a)/20 px-2.5 text-(--moo-a)" : "px-2.5"}>
            {label}
          </span>
        ))}
      </div>
      <div className="flex gap-2 px-4 pt-5">
        {["Securities", "Mutual Funds", "Crypto"].map((label, index) => (
          <span
            key={label}
            className={`corner-round rounded-full px-3 py-1 text-[12px] ${
              index === 0 ? "bg-(--moo-a)/25 text-(--moo-a)" : "bg-[#1d1f21] text-(--moo-mu)"
            }`}
          >
            {label}
          </span>
        ))}
      </div>
      <div className="mx-4 mt-4 grid grid-cols-2 gap-3 rounded-md bg-(--moo-card) p-4 text-[13px] tabular-nums">
        <span className="text-(--moo-tx)">$132,321</span>
        <span className="text-(--moo-up)">+$21,938.02</span>
        <span className="text-(--moo-tx)">$132,321</span>
        <span className="text-(--moo-tx)">$132,321</span>
      </div>
    </div>
  );
}

/* ------------------------------------------ progressive disclosure stack */

export function AssetStack({ expanded }: { expanded: boolean }) {
  const rows = [
    { title: "Margin Investment", hint: "Securities & Funds & Crypto", down: true },
    { title: "Cash Investment", hint: "Securities & Funds & Crypto" },
    { title: "Savings", hint: "Demand + Fixed" },
  ];
  return (
    <div className="moo-ui-app flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-[17px] font-semibold text-white">{expanded ? "Expand" : "My Assets"}</span>
        <span className="text-[13px] text-(--moo-a)">View more</span>
      </div>
      {expanded ? (
        <div className="rounded-md bg-(--moo-card) px-4 shadow-[inset_0_0_0_0.5px_var(--moo-line)]">
          <div className="flex items-center justify-between py-3.5">
            <span className="flex items-center gap-2">
              <span className="corner-round size-[7px] rounded-full bg-(--moo-blue)" />
              <span className="flex flex-col">
                <span className="text-[15px] font-medium text-(--moo-tx)">Savings</span>
                <span className="text-[11px] text-(--moo-fa)">Demand + Fixed</span>
              </span>
            </span>
            <span className="flex flex-col items-end">
              <span className="text-[15px] font-medium text-(--moo-tx) tabular-nums">$12,500.00</span>
              <span className="text-[11px] text-(--moo-up)">↗ +$1,938.02</span>
            </span>
          </div>
          {[
            ["Demand Deposit", "Savings", `${ASSET}/icon-trade.svg`],
            ["Fixed Deposit", "12-month term", `${ASSET}/icon-fixed.svg`],
          ].map(([name, note, icon]) => (
            <div key={name} className="moo-ui-rise flex items-center justify-between border-t border-(--moo-line) py-3">
              <span className="flex items-center gap-2.5">
                <span className="flex size-7 items-center justify-center rounded-sm bg-[#262930]">
                  <Glyph src={icon} size={15} />
                </span>
                <span className="flex flex-col">
                  <span className="text-[13px] font-medium text-(--moo-tx)">{name}</span>
                  <span className="text-[11px] text-(--moo-fa)">{note}</span>
                </span>
              </span>
              <span className="flex flex-col items-end">
                <span className="text-[13px] font-medium text-(--moo-tx) tabular-nums">$8,500.00</span>
                <span className="text-[11px] text-(--moo-up)">+0.35%</span>
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className="moo-ui-stack rounded-md bg-(--moo-card) px-4 shadow-[inset_0_0_0_0.5px_var(--moo-line)]">
          {rows.map((row, index) => (
            <div
              key={row.title}
              className={`flex items-center justify-between py-3 ${index ? "border-t border-(--moo-line)" : ""}`}
              style={{ opacity: index === 0 ? 0.42 : 1, filter: index === 0 ? "blur(1px)" : undefined }}
            >
              <span className="flex flex-col">
                <span className={`text-[15px] font-medium text-(--moo-tx) ${index === 0 ? "line-through decoration-(--moo-mu)" : ""}`}>
                  {row.title}
                </span>
                <span className="text-[11px] text-(--moo-fa)">{row.hint}</span>
              </span>
              <span className="flex flex-col items-end">
                <span className="text-[15px] font-medium text-(--moo-tx) tabular-nums">$12,500.00</span>
                <span className={`text-[11px] ${row.down ? "text-(--moo-dn)" : "text-(--moo-up)"}`}>
                  {row.down ? "-$1,938.02" : "↗ +$1,938.02"}
                </span>
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
