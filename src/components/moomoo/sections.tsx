import type { CSSProperties, ReactNode } from "react";

import { site } from "@/lib/site";

import { ClaudePixel, MooBull, MooLockup, SlideHead } from "./brand";
import { ColorBoard, DisclosureDemo } from "./interactive";
import { Wires } from "./motion";
import { MoomooNav, type NavItem } from "./nav";
import { Panel, Phone } from "./phone";
import {
  AccountDetails,
  ChartCard,
  DemoAccounts,
  HomeCollapsed,
  HomeExpanded,
  HomeScheme2,
  ReviewPreview,
  SummaryCard,
  WireOverview,
  WireSecurities,
  WireStart,
} from "./screens";

const d = (i: number) => ({ "--d": i } as CSSProperties);

function Slide({ id, className, children }: { id: string; className?: string; children: ReactNode }) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      tabIndex={-1}
      className={["moo-slide", className].filter(Boolean).join(" ")}
    >
      {children}
    </section>
  );
}

function Bullets({ items, ordered = true, className = "" }: { items: ReactNode[]; ordered?: boolean; className?: string }) {
  const List = ordered ? "ol" : "ul";
  return (
    <List className={`moo-bullets ${ordered ? "is-ordered" : ""} ${className}`}>
      {items.map((item, index) => (
        <li key={index} data-reveal style={d(index)}>
          {item}
        </li>
      ))}
    </List>
  );
}

/* ------------------------------------------------------------ 02 目录 */

const TOC_ROWS: [id: string, title: string, sub: string][] = [
  ["moo-competitors", "竞品分析", "vs Robinhood & IBKR"],
  ["moo-research", "设计思路", "快速 Demo"],
  ["moo-type", "设计系统搭建", "Design Tokens"],
  ["moo-scheme1", "页面展示", "UI & UX"],
  ["moo-ai", "AI 应用", "Claude Code"],
  ["moo-summary", "结论", "Conclusion"],
];

const TOC: NavItem[] = TOC_ROWS.map(([id, title, sub], index) => ({ id, title, sub, index: `0${index + 1}` }));

export function Overview({ meta, summary }: { meta: [string, ReactNode][]; summary: string }) {
  return (
    <Slide id="moo-overview" className="moo-slide-overview">
      <SlideHead id="moo-overview-title" title="目录" />
      <div className="moo-overview">
        <MoomooNav items={TOC} />
        <div className="moo-overview-side" data-reveal style={d(2)}>
          <p className="type-lead">{summary}</p>
          <dl className="moo-meta">
            {meta.map(([label, value]) => (
              <div key={label}>
                <dt className="meta moo-dim">{label}</dt>
                <dd className="type-copy">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </Slide>
  );
}

/* ---------------------------------------------------------- 03 竞品分析 */

const RIVALS = [
  {
    name: "Moomoo",
    tone: "#ff6900",
    intro: "面向活跃交易者的“专业终端”体验。界面信息密度高，强调一屏内尽可能展示更多实时数据、指标和工具入口。视觉风格接近富途（母公司）的设计体系，整体偏“严肃专业”。",
    pros: [
      "免费 Level 2 数据 — Robinhood 需 Gold 会员才有",
      "社区生态 — 内置论坛/关注/讨论，形成用户粘性闭环",
      "图表触控优化 — 捏合/长按/单指滑动等手势流畅",
      "模拟交易 — 内置 Paper Trading 降低新手门槛",
    ],
    cons: ["首次体验过载 — 信息密度对新手产生压迫感", "功能入口过多 — Tab 嵌套多层，需要学习成本"],
  },
  {
    name: "Robinhood",
    tone: "#ccff00",
    intro: "面向新手的「消费级投资体验」。每个页面聚焦单一任务，通过 Card 模式渐进披露信息。绿/红色系与组合收益动态联动，形成强烈情绪反馈。",
    pros: [
      "颜色即语义 — 无需阅读，绿/红直觉传达涨跌状态",
      "Card 模式 — 渐进式信息展开，不强迫用户处理全部数据",
      "下单仪式感 — Swipe to submit + 曾有 confetti 彩纸庆祝",
      "通知克制 — 只发账户相关通知，不做骚扰式推送",
    ],
    cons: [
      "分析工具太少 — 高级图表/指标需 Gold 付费",
      "“过度简化”争议 — 游戏化设计曾被指鼓励冲动交易",
      "仅限美股市场 — 无法交易港股/A 股等国际市场",
      "自定义能力几乎为零 — 无法调整布局或模块",
    ],
  },
  {
    name: "IBKR",
    tone: "#ff2200",
    intro: "面向专业/机构交易者的「全功能工作站」。提供 4 套界面（TWS / Desktop / Mobile / GlobalTrader），覆盖 170+ 市场。功能极其全面但学习曲线陡峭，UI 长期被诟病为“工程师设计”。",
    pros: [
      "多界面分层策略 — TWS/Desktop/Mobile/GlobalTrader 按用户分层",
      "170+ 市场 — 全球市场覆盖无人能及",
      "订单类型最全 — 算法单/条件单/冰山单等专业级",
    ],
    cons: [
      "TWS 界面严重过时（Java 风格，视觉如 2005 年）",
      "学习曲线极陡（新用户普遍“不知道从哪开始”）",
      "界面不统一（设计语言/交互模式各自为政）",
      "移动端信息层级扁平（功能全但缺少合理的视觉优先级）",
    ],
  },
];

export function Competitors() {
  return (
    <Slide id="moo-competitors">
      <SlideHead id="moo-competitors-title" title="竞品分析" />
      <div className="moo-rivals">
        {RIVALS.map((rival, index) => (
          <article key={rival.name} className="moo-rival" style={{ "--tone": rival.tone, ...d(index) } as CSSProperties} data-reveal>
            <h3 className="moo-ui moo-ui-rival">{rival.name}</h3>
            <p className="type-copy moo-dim">{rival.intro}</p>
            <h4 className="type-copy moo-label">优点</h4>
            <Bullets items={rival.pros} />
            <h4 className="type-copy moo-label">问题</h4>
            <Bullets items={rival.cons} />
          </article>
        ))}
      </div>
    </Slide>
  );
}

/* ---------------------------------------------------------- 04 前期调研 */

export function Research() {
  return (
    <Slide id="moo-research">
      <SlideHead id="moo-research-title" title="设计思路" />
      <div className="moo-split">
        <div className="moo-split-copy">
          <h3 className="type-card" data-reveal>
            前期调研
          </h3>
          <ol className="moo-timeline">
            <li data-reveal style={d(1)}>
              <h4 className="type-copy moo-label">竞品调研</h4>
              <p className="type-copy moo-dim">
                调研了 Robinhood、Tiger Trade、IBKR 及 Moomoo 现版四款金融产品的账户页设计，以及其他海外产品的设计风格，作为设计参考的来源，进行视觉分析。
              </p>
            </li>
            <li data-reveal style={d(2)}>
              <h4 className="type-copy moo-label">原型拆解 &amp; Quick Demo</h4>
              <p className="type-copy moo-dim">
                根据提供的原型，结合实际的各个页面的应该包含的元素，利用 Claude Code 将 Wireframe 快速还原为低保真 Demo。
              </p>
            </li>
          </ol>
        </div>
        <div className="moo-wires-row">
          {[
            ["START SCREEN", <WireStart key="a" />],
            ["ACCOUNT OVERVIEW", <WireOverview key="b" />],
            ["SECURITIES DETAIL", <WireSecurities key="c" />],
          ].map(([label, screen], index) => (
            <div key={String(label)} data-reveal style={d(index + 1)}>
              <Phone variant="wire" screenHeight={830} label={label}>
                {screen}
              </Phone>
            </div>
          ))}
        </div>
      </div>
    </Slide>
  );
}

/* ---------------------------------------------------------- 05 USER FLOW */

/* A leading "*" marks the step the flow highlights. `step` is the node's
   depth from Home: it appears once the wire from the previous depth lands. */
const FLOW = [
  { id: "home", step: 0, title: "首页 Home", items: ["*总资产", "日收益", "资产占比图表", "收益走势曲线", "三大类资产", "*展开/收起"] },
  { id: "acct", step: 1, title: "账户明细", items: ["储蓄账户 - 定期 & 活期", "现金投资 - 股票 & 基金 & 加密货币", "融资投资", "*子账户展开/收起"] },
  { id: "hold", step: 2, title: "证券持仓", items: ["*持仓列表 (NVDA, SOQQ…)", "实时行情 & P/L", "资产分布"] },
  { id: "detail", step: 3, title: "个股详情", items: ["实时价格 & K线", "基本面数据", "*买入 / 卖出", "订单管理"] },
  { id: "quick", step: 1, title: "快捷操作", items: ["*转入资金", "转出资金", "货币兑换", "交易明细", "更多操作"] },
  { id: "fund", step: 2, title: "资金管理", items: ["入金/出金流程", "账户间划转", "交易记录查询"] },
  { id: "settings", step: 3, title: "账户设置", items: ["安全设置", "通知偏好", "币种切换", "杠杆管理"] },
];

const FLOW_WIRES = [
  { from: "home", to: "acct" },
  { from: "home", to: "quick" },
  { from: "acct", to: "hold" },
  { from: "acct", to: "fund", wide: true },
  { from: "quick", to: "fund" },
  { from: "hold", to: "detail" },
  { from: "fund", to: "settings" },
].map((wire) => ({ ...wire, step: FLOW.find((node) => node.id === wire.from)?.step ?? 0 }));

export function Flow() {
  return (
    <Slide id="moo-flow">
      <SlideHead id="moo-flow-title" title="设计思路" />
      <div className="moo-split moo-split-flow">
        <div className="moo-split-copy">
          <h3 className="moo-ui moo-ui-kicker" data-reveal>
            USER FLOW
          </h3>
          <p className="type-copy moo-dim" data-reveal style={d(1)}>
            基于原型，以及各家页面的参考，进行了用户操作路径的分析拆解，梳理出流程。
          </p>
          <h3 className="type-card moo-gap" data-reveal style={d(2)}>
            用户画像
          </h3>
          <p className="type-copy moo-dim" data-reveal style={d(3)}>
            Moomoo 的核心矛盾是信息密度与认知负荷的张力。目标用户选择 Moomoo 正是因为数据全、工具多——但同样的密度也是新用户流失和长期使用疲劳的主因。Robinhood 用极简解决了“新手不敢开始”的问题，IBKR 用功能堆砌解决了“专业用户什么都要”的问题，而 Moomoo 的机会在于找到“专业但不压迫”的中间态——通过渐进式披露、AI 摘要、以及社区内容作为决策辅助层，让信息密度变成优势而非负担。
          </p>
        </div>
        <div className="moo-flow-map" data-reveal>
          {FLOW.map((node) => (
            <div
              key={node.id}
              className="moo-node"
              data-node={node.id}
              data-wire={node.id}
              style={{ "--step": node.step } as CSSProperties}
            >
              <p className="moo-node-title">{node.title}</p>
              <ul>
                {node.items.map((item, index) => (
                  <li
                    key={item}
                    data-hot={item.startsWith("*") ? "" : undefined}
                    style={{ "--j": index } as CSSProperties}
                  >
                    {item.replace(/^\*/, "")}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <Wires wires={FLOW_WIRES} />
        </div>
      </div>
    </Slide>
  );
}

/* -------------------------------------------------------- 06 Typography */

const TYPE_RAMP: [string, number, number, number][] = [
  ["Display L", 36, 44, 700],
  ["Display M", 32, 40, 700],
  ["Display S", 28, 36, 600],
  ["H1", 24, 32, 600],
  ["H2", 20, 28, 600],
  ["H3", 18, 24, 500],
  ["H4", 16, 22, 500],
  ["Body L", 16, 24, 400],
  ["Body M", 15, 22, 400],
  ["Body", 14, 20, 400],
  ["Body S", 13, 18, 400],
  ["Caption", 12, 16, 400],
  ["Caption S", 11, 14, 400],
  ["Label", 12, 16, 500],
  ["Label S", 10, 14, 500],
];

function Stats({ items }: { items: [number | string, string][] }) {
  return (
    <dl className="moo-stats">
      {items.map(([value, label], index) => (
        <div key={label} data-reveal style={d(index)}>
          <dt className="moo-ui moo-ui-stat" {...(typeof value === "number" ? { "data-count": value } : {})}>
            {value}
          </dt>
          <dd className="meta moo-dim">{label}</dd>
        </div>
      ))}
    </dl>
  );
}

export function TypeSystem() {
  return (
    <Slide id="moo-type">
      <SlideHead id="moo-type-title" title="设计系统 - Typography" />
      <div className="moo-type">
        <aside className="moo-type-card" data-reveal>
          <p className="moo-ui moo-ui-aa" aria-hidden>
            Aa
          </p>
          <p className="moo-ui moo-ui-family">Poppins</p>
          <p className="type-copy moo-dim">
            A geometric sans-serif typeface designed by Indian Type Foundry. Clean, modern, and highly legible at all sizes — ideal
            for financial data interfaces.
          </p>
          <ul className="moo-ui moo-ui-weights">
            {[
              [400, "Regular"],
              [500, "Medium"],
              [600, "SemiBold"],
              [700, "Bold"],
            ].map(([weight, name]) => (
              <li key={weight} style={{ fontWeight: weight }}>
                <span>{weight}</span>
                {name} — ABCDEFGHIJKLM 0123456789
              </li>
            ))}
          </ul>
        </aside>
        <div className="moo-ui moo-ui-ramp" role="table" aria-label="字号阶梯">
          {TYPE_RAMP.map(([name, size, line, weight], index) => (
            <div key={name} role="row" className="moo-ui-ramp-row" data-reveal style={d(index)}>
              <span role="cell" className="moo-ui-ramp-name">
                {name}
              </span>
              <span role="cell" className="moo-ui-ramp-size">
                {size} / {line}
              </span>
              <span role="cell" className="moo-ui-ramp-sample" style={{ fontSize: `${size}px`, lineHeight: `${line}px`, fontWeight: weight }}>
                The quick brown fox jumps 0123456789
              </span>
            </div>
          ))}
        </div>
      </div>
      <Stats
        items={[
          [42, "Text Styles"],
          [4, "Weights: Regular · Medium · SemiBold · Bold"],
          [15, "Font Size Scale (10–40px)"],
          ["iOS 16+", "Min Input Font Size: 16px (prevents zoom)"],
        ]}
      />
    </Slide>
  );
}

/* ------------------------------------------------------------ 07 Colors */

export function ColorSystem() {
  return (
    <Slide id="moo-colors">
      <SlideHead id="moo-colors-title" title="设计系统 - Colors" />
      <ColorBoard />
      <Stats
        items={[
          [189, "Color Variables"],
          [5, "Collections: Primitives · Semantic · Spacing · Radius · Typo"],
          [2, "Modes: Light + Dark"],
          [17, "Semantic Categories"],
        ]}
      />
    </Slide>
  );
}

/* --------------------------------------------------- 08 Spacing & Radius */

const SPACES = [0, 1, 2, 4, 6, 8, 10, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96];
const RADII: [string, number, string][] = [
  ["None", 0, "Data tables, dividers"],
  ["XS", 2, "Tab indicator, chart bars"],
  ["SM", 4, "Tags, skeleton text"],
  ["Button SM", 6, "Small buttons"],
  ["MD", 8, "Buttons, inputs, cards"],
  ["LG", 12, "Cards, toasts"],
  ["XL", 16, "Modals, bottom sheets"],
  ["2XL", 20, "Search bar, large cards"],
  ["Full", 9999, "Avatars, badges, pills"],
];
const SEMANTIC: [string, number, string][] = [
  ["Page/Margin", 16, "Horizontal page margins"],
  ["Card/Padding", 16, "Internal card padding"],
  ["Cell/Padding V", 12, "List cell vertical padding"],
  ["Cell/Padding V Dense", 8, "Dense data row padding"],
  ["Stock/Row Padding", 10, "Stock watchlist row"],
  ["Table/Cell Padding H", 8, "Data table horizontal"],
  ["Input/Padding H", 16, "Text field horizontal"],
  ["Button/Padding H", 20, "Button horizontal"],
  ["Sheet/Padding", 20, "Bottom sheet padding"],
  ["SafeArea/Bottom", 34, "iOS home indicator"],
];

/** Radius specimens are drawn as SVG paths so they show the token, not the site's squircle. */
function RadiusMark({ r }: { r: number }) {
  const rr = Math.min(r, 13);
  return (
    <svg viewBox="0 0 40 28" aria-hidden className="moo-radius-mark">
      <rect x="1" y="1" width="38" height="26" rx={rr} fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

export function SpaceSystem() {
  return (
    <Slide id="moo-space">
      <SlideHead id="moo-space-title" title="设计系统 - Spacing & Radius" />
      <div className="moo-space">
        <div>
          <h3 className="moo-ui moo-ui-kicker moo-ui-kicker-sm">SPACING SCALE</h3>
          <p className="type-copy moo-dim">Base-4 scale. All spacing tokens are multiples of 4px to ensure consistent alignment on a 4px grid.</p>
          <ul className="moo-ui moo-ui-bars">
            {SPACES.map((space, index) => (
              <li key={space} style={{ "--w": space / 96, ...d(index) } as CSSProperties} data-reveal>
                <span>{space}</span>
                <i />
                <em>{space}px</em>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="moo-ui moo-ui-kicker moo-ui-kicker-sm">BORDER RADIUS</h3>
          <p className="type-copy moo-dim">Consistent corner radii for UI hierarchy. Smaller for dense data, larger for containers.</p>
          <ul className="moo-radii">
            {RADII.map(([name, r, use], index) => (
              <li key={name} data-reveal style={d(index)}>
                <RadiusMark r={r} />
                <p className="moo-ui moo-ui-radius-name">
                  {name} <b>{r}px</b>
                </p>
                <p className="meta moo-dim">{use}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <h3 className="moo-ui moo-ui-kicker moo-ui-kicker-sm moo-gap">SEMANTIC SPACING</h3>
      <div className="moo-semantic" role="table" aria-label="语义间距">
        {SEMANTIC.map(([name, value, use], index) => (
          <div key={name} role="row" data-reveal style={d(index)}>
            <span role="cell" className="type-copy">
              {name}
            </span>
            <span role="cell" className="type-copy moo-accent">
              {value}px
            </span>
            <span role="cell" className="type-copy moo-dim">
              {use}
            </span>
          </div>
        ))}
      </div>
    </Slide>
  );
}

/* ----------------------------------------------------- 09 方案一 · Home */

export function SchemeOneHome() {
  return (
    <Slide id="moo-scheme1" className="moo-slide-scheme1">
      <SlideHead id="moo-scheme1-title" title="界面展示 - 方案一" />
      <div className="moo-s1">
        <div className="moo-s1-phones">
          <div className="moo-s1-left" data-reveal>
            <Phone screenHeight={780}>
              <HomeCollapsed />
            </Phone>
          </div>
          <span className="moo-pill moo-s1-flag corner-round" data-reveal style={d(2)}>
            渐进式披露
            <svg viewBox="0 0 12 12" aria-hidden>
              <path d="M2 6h8M6.5 2.5 10 6l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <svg className="moo-s1-elbow" viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden>
            <path d="M2 60V8H100" fill="none" stroke="var(--moo-a)" strokeWidth="1" vectorEffect="non-scaling-stroke" pathLength={1} />
          </svg>
          <div className="moo-s1-center" data-reveal style={d(1)}>
            <Phone>
              <HomeExpanded />
            </Phone>
          </div>
          <div className="moo-s1-zoom" data-reveal style={d(3)}>
            <Panel width={420} height={300}>
              <ChartCard />
            </Panel>
          </div>
        </div>
        <div className="moo-s1-side moo-ui" data-reveal style={d(2)}>
          <DisclosureDemo />
        </div>
      </div>
    </Slide>
  );
}

/* -------------------------------------------------- 10 方案一 · Details */

const TAGS: [string, string][] = [
  ["高密度数据排布", "#4f7cff"],
  ["市场分组", "#ff6900"],
  ["盈亏语义", "#16d764"],
  ["渐进式信息披露", "#d946ef"],
  ["深色主题", "#22d3ee"],
];

export function SchemeOneDetails() {
  return (
    <Slide id="moo-scheme1-details">
      <SlideHead id="moo-scheme1-details-title" title="界面展示 - 方案一" />
      <div className="moo-s1d">
        <div className="moo-s1d-stage">
          <svg className="moo-s1d-arc" viewBox="0 0 400 400" aria-hidden>
            <path d="M40 360C60 160 220 30 400 20" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="1" pathLength={1} />
          </svg>
          <div className="moo-s1d-phone" data-reveal>
            <Phone screenHeight={900}>
              <AccountDetails scheme={1} interactive />
            </Phone>
            <p className="meta moo-dim moo-try">可点击 Tab、资产类型与市场分组</p>
          </div>
          <div className="moo-s1d-card" data-reveal style={d(2)}>
            <Panel width={460} height={400}>
              <SummaryCard />
            </Panel>
          </div>
        </div>
        <div className="moo-s1d-copy">
          <h3 className="type-card" data-reveal>
            资产总览
          </h3>
          <Bullets
            items={[
              "通过空间与卡片的结构将层级进行划分",
              "顶部用最大字号展示 Cash Investment 下的总资产",
              "右边则为盈利分析，有简易的图表，点击后可以进入分析页面",
              "三个不同的资产类，用 MOOMOO 的品牌作为高亮，强化品牌特征",
              "下方则为该资产类别的持仓，盈利，最大购买力等数据",
            ]}
          />
          <h3 className="type-card moo-gap" data-reveal>
            持仓列表 - 美港股
          </h3>
          <Bullets
            items={[
              "市场分组 — 国旗+市场聚合持仓，跨市场一目了然",
              "四列密排 — 一行完成“持多少→现价→赚亏”决策链，名称有截断风险",
              "红绿语义 — 盈亏秒判，但缺色盲适配",
              "双行层级 — 白粗=关键，灰小=辅助，扫视效率高",
              "顶部可折叠 — 收起总览区为列表腾空间，默认首屏仅见 2 条",
            ]}
          />
          <ul className="moo-tags">
            {TAGS.map(([label, tone], index) => (
              <li key={label} className="meta" style={{ "--tone": tone, ...d(index) } as CSSProperties} data-reveal>
                {label}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Slide>
  );
}

/* --------------------------------------------------------- 11 方案2 */

export function SchemeTwo() {
  return (
    <Slide id="moo-scheme2">
      <SlideHead id="moo-scheme2-title" title="界面展示 - 方案2" />
      <div className="moo-s2">
        <div className="moo-s2-copy">
          <h3 className="type-card" data-reveal>
            Screen 1 — Home 总览
          </h3>
          <Bullets
            ordered={false}
            items={[
              "头像 + 用户名建立身份感，通知铃铛放右上角",
              "总资产大数字 + Daily P/L 橙色标签，一眼看清当天盈亏",
              "新增资产配比色条（Allocation Bar），直观展示 Savings / Cash Investment / Margin 三类占比",
              "首屏放了 Deposit / Withdraw / Transfer / Order / More 五个快捷入口",
              "Savings 和 Cash Investment 分区展示，Cash Investment 行带箭头可跳转明细",
            ]}
          />
          <h3 className="type-card moo-gap" data-reveal>
            Screen 2 — Account Details 明细
          </h3>
          <Bullets
            ordered={false}
            items={[
              "账户类型用胶囊按钮切换（Cash / Cash Invest / Margin），橙色实心 = 当前选中",
              "Securities / Mutual Funds / Crypto 文字 tab，下划线标识激活态",
              "六格统计数据收在面板里，Total assets 单独大字号提出来做锚点",
              "持仓按市场分组（US / HK），可折叠，新增了列标题行方便理解",
            ]}
          />
        </div>
        <div className="moo-s2-phones">
          <div data-reveal style={d(1)}>
            <Phone screenHeight={874}>
              <HomeScheme2 />
            </Phone>
          </div>
          <div data-reveal style={d(2)}>
            <Phone screenHeight={874}>
              <AccountDetails scheme={2} interactive />
            </Phone>
            <p className="meta moo-dim moo-try">可点击切换与折叠</p>
          </div>
        </div>
      </div>
    </Slide>
  );
}

/* ---------------------------------------------------------- 12 AI hub */

const HUB = [
  ["01", "WebFetch 爬取品牌样式", "抓取 moomoo.com 提取 color tokens、字体、间距等 CSS 变量"],
  ["02", "Figma MCP 接入设计文件", "通过 Figma Plugin API 直接读写 Figma 文件内容"],
  ["03", "自动生成 Design Tokens", "Light/Dark 模式颜色、字体大小、间距一次性写入 Variables"],
  ["04", "快速搭建组件与页面", "导入现有组件，用脚本自动组装页面布局"],
  ["05", "AI 辅助设计审查", "截图 + 元数据检查间距、颜色一致性与对齐"],
] as const;

export function AiHub() {
  return (
    <Slide id="moo-ai" className="moo-slide-ai">
      <SlideHead id="moo-ai-title" title="AI Use" />
      <div className="moo-hub-wrap">
        <div className="moo-split-copy">
          <h3 className="type-section" data-reveal>
            我如何使用 Claude code
            <br />
            进行设计提效？
          </h3>
          <Bullets
            items={[
              "通过爬取 Moomoo.com 生成基础变量样式",
              "利用 Figma MCP 以及 Skill 接入 Figma",
              "根据爬取的数据生产 Design Tokens，并将变量写入文件",
              "快速搭建组件以及Demo 原型",
              "利用 Claude 进行 UI 界面的审查",
            ]}
          />
        </div>
        <div className="moo-hub" data-reveal>
          <div className="moo-hub-core" data-wire="core">
            <ClaudePixel className="moo-hub-pixel" />
            <p className="moo-ui moo-ui-core">Claude Code</p>
          </div>
          {HUB.map(([index, title, body], i) => (
            <div key={index} className="moo-hub-node" data-hub={index} data-wire={`n${index}`} style={d(i + 1)}>
              <p className="type-copy moo-hub-title">
                <b>{index}</b> {title}
              </p>
              <p className="meta moo-dim">{body}</p>
            </div>
          ))}
          <Wires minWidth={560} wires={HUB.map(([index]) => ({ from: "core", to: `n${index}`, wide: true }))} />
        </div>
      </div>
    </Slide>
  );
}

/* --------------------------------------------- 13 / 15 Step cards */

type Step = { title: string; sub: [string, string]; bullets: string[]; prompt: string; out: string[] };

function Steps({ steps, tones }: { steps: Step[]; tones: string[] }) {
  return (
    <ol className="moo-steps" data-steps={steps.length} style={{ "--n": steps.length } as CSSProperties}>
      {steps.map((step, index) => (
        <li key={step.title} className="moo-step" style={{ "--tone": tones[index], ...d(index) } as CSSProperties} data-reveal>
          <p className="moo-ui moo-ui-step">STEP {`0${index + 1}`}</p>
          <h3 className="type-card">{step.title}</h3>
          <p className="type-copy moo-dim">
            {step.sub[0]}
            <br />
            {step.sub[1]}
          </p>
          <ul className="moo-step-list type-copy">
            {step.bullets.map((bullet) => (
              <li key={bullet}>{bullet}</li>
            ))}
          </ul>
          <div className="moo-ui moo-ui-term" aria-label={`终端示例：${step.prompt}`}>
            <p className="moo-ui-term-prompt">› {step.prompt}</p>
            {step.out.map((line, i) => (
              <p key={line} style={{ "--l": i + 1 } as CSSProperties}>
                {line}
              </p>
            ))}
            <span className="moo-ui-term-caret" aria-hidden />
          </div>
          {index < steps.length - 1 ? <span className="moo-step-arrow" aria-hidden>→</span> : null}
        </li>
      ))}
    </ol>
  );
}

export function AiSystem() {
  return (
    <Slide id="moo-ai-system">
      <SlideHead id="moo-ai-system-title" title="AI Use - 设计系统搭建" />
      <Steps
        tones={["#22d3ee", "#8b5cf6", "#e040fb"]}
        steps={[
          {
            title: "抓取品牌资产",
            sub: ["WebFetch 爬取目标网站", "自动提取色彩体系、字体规范"],
            bullets: ["输入网站 URL 即可自动分析", "提取 Primary / Secondary 色阶", "识别字体族、字重、行高", "输出 Design Token JSON"],
            prompt: "“抓取 moomoo.com 的设计变量”",
            out: ["Fetching https://moomoo.com/", "Colors: 35 found", "Typography: 12 styles", "✓ Token JSON generated"],
          },
          {
            title: "生成 Figma 变量",
            sub: ["通过 Figma MCP 直接写入", "创建完整变量集合与双模式"],
            bullets: ["创建 Primitives + Semantic 集合", "配置 Light / Dark 双模式", "设置 Variable Scopes", "色彩、间距、圆角、字体变量"],
            prompt: "“把 Token 写入 Figma 变量”",
            out: ["Collection: Primitives ✓", "Collection: Semantic ✓", "189 variables bound", "✓ 2 collections ready"],
          },
          {
            title: "创建文字与效果样式",
            sub: ["批量生成 Text Styles", "完成设计系统基础设施"],
            bullets: ["生成 Type Ramp（H1→Caption）", "创建 Shadow / Blur 效果样式", "样式绑定变量实现模式切换", "支持 Light + Dark 双主题"],
            prompt: "“创建文字样式和效果样式”",
            out: ["Text styles: 43 created", "Effect styles: 8 created", "Variable bindings: done", "✓ Design system ready"],
          },
        ]}
      />
    </Slide>
  );
}

/* ------------------------------------------------- 14 Figma boards */

const BOARD_TYPE: [string, string, string, number, number][] = [
  ["DISPLAY", "Display/Large", "Bold · 36 / 44", 30, 700],
  ["", "Display/Medium", "Bold · 32 / 40", 26, 700],
  ["", "Display/Small", "SemiBold · 28 / 36", 23, 600],
  ["HEADING", "Heading/H1", "SemiBold · 24 / 32", 19, 600],
  ["", "Heading/H2", "SemiBold · 20 / 28", 17, 600],
  ["", "Heading/H3", "Medium · 18 / 24", 15, 500],
  ["", "Heading/H4", "Medium · 16 / 22", 14, 500],
  ["BODY", "Body/Large", "Regular · 16 / 24", 14, 400],
  ["", "Body/Medium", "Regular · 15 / 22", 13, 400],
  ["", "Body/Small", "Regular · 13 / 18", 12, 400],
];

const BOARD_COLORS: [string, [string, string, string][]][] = [
  ["BRAND", [["Primary", "#FF6900", "#FF6900"], ["Primary Hover", "#FF7F2A", "#FF7F2A"], ["Highlight", "#F36F12", "#EA670C"], ["Subtle", "#FFF3E8", "#702E00"]]],
  [
    "TEXT",
    [
      ["Primary", "#0F1112", "#E8EAED"],
      ["Secondary", "#606266", "#999999"],
      ["Tertiary", "#909499", "#7D7F83"],
      ["Disabled", "#C0C4CC", "#4A4D52"],
      ["Placeholder", "#A8ABB2", "#5A5C60"],
      ["On Brand", "#FFFFFF", "#FFFFFF"],
      ["Link", "#2F6FED", "#3D7BFF"],
      ["Highlight", "#F36F12", "#EA670C"],
    ],
  ],
  ["BG", [["Page", "#F2F3F5", "#0F1112"], ["Surface", "#FFFFFF", "#1D1F21"], ["Elevated", "#FFFFFF", "#202228"], ["Mask", "#5A5C60", "#000000"], ["Brand", "#FF6900", "#702E00"]]],
];

export function AiBoards() {
  return (
    <Slide id="moo-ai-boards">
      <SlideHead id="moo-ai-boards-title" title="AI Use - 设计系统搭建" />
      <p className="type-copy moo-dim moo-board-note" data-reveal>
        Claude Code 通过 Figma MCP 生成的变量与样式文档，以下为同一套 Token 在 HTML 中的复刻。
      </p>
      <div className="moo-boards">
        <figure className="moo-board" data-reveal>
          <figcaption className="moo-board-head">
            <span className="moo-ui moo-ui-board-title">Typography</span>
            <span className="meta moo-dim">Moomoo Design System · Poppins · 42 Styles · Light &amp; Dark</span>
          </figcaption>
          <div className="moo-board-body">
            <div className="moo-ui moo-ui-board-scroll">
              {[0, 1].map((copy) => (
                <div key={copy} aria-hidden={copy === 1}>
                  {BOARD_TYPE.map(([group, name, spec, size, weight]) => (
                    <div key={name + copy} className="moo-ui-board-type">
                      {group ? <p className="moo-ui-board-group">{group}</p> : null}
                      <div>
                        <span>
                          <b>{name}</b>
                          <i>{spec}</i>
                        </span>
                        <span style={{ fontSize: size, fontWeight: weight }}>The quick brown fox jumps over the lazy dog 0123456789</span>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </figure>
        <figure className="moo-board" data-reveal style={d(1)}>
          <figcaption className="moo-board-head">
            <span className="moo-ui moo-ui-board-title">Colors</span>
            <span className="meta moo-dim">Moomoo Design System · 55 Semantic Tokens · Light &amp; Dark Modes</span>
          </figcaption>
          <div className="moo-board-body">
            <div className="moo-ui moo-ui-board-scroll">
              {[0, 1].map((copy) => (
                <div key={copy} aria-hidden={copy === 1}>
                  {BOARD_COLORS.map(([group, tokens]) => (
                    <div key={group + copy} className="moo-ui-board-colors">
                      <p className="moo-ui-board-group">{group}</p>
                      <div>
                        {tokens.map(([name, light, dark]) => (
                          <span key={name}>
                            <i style={{ background: light }} />
                            <i style={{ background: dark }} />
                            <b>{name}</b>
                            <em>Light · Dark</em>
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </figure>
      </div>
    </Slide>
  );
}

export function AiDemoSteps() {
  return (
    <Slide id="moo-ai-demo-steps">
      <SlideHead id="moo-ai-demo-steps-title" title="AI Use - 快速 Demo" />
      <Steps
        tones={["#ff6900", "#facc15", "#22c55e", "#22d3ee"]}
        steps={[
          {
            title: "输入原型",
            sub: ["提供线框图或产品原型", "作为内容结构参考"],
            bullets: ["读取原型节点信息", "理解页面结构与层级", "提取文案与数据模型"],
            prompt: "“看看这个原型，画出来”",
            out: ["Reading node 296:1032", "Parsing structure...", "✓ 2 states identified"],
          },
          {
            title: "读取设计系统",
            sub: ["自动发现文件中的", "变量、样式、组件"],
            bullets: ["扫描 Semantic 变量集合", "发现 124 个颜色变量", "加载 43 个文字样式"],
            prompt: "扫描设计系统资产",
            out: ["Collections: 5 found", "Variables: 189 bound", "Styles: 43 loaded"],
          },
          {
            title: "生成高保真",
            sub: ["使用 use_figma 逐步", "构建完整界面"],
            bullets: ["创建 Frame + 绑定变量", "应用 Text Styles", "Auto Layout 自动排版"],
            prompt: "创建 Frame → 绑定变量",
            out: ["Applying text styles...", "Setting auto layout...", "✓ 高保真页面完成"],
          },
          {
            title: "风格切换",
            sub: ["一行指令切换", "完全不同的视觉风格"],
            bullets: ["切换 Light / Dark 模式", "替换 Brand 主色系", "同一框架多套风格"],
            prompt: "“做一版 Robinhood 风格”",
            out: ["Switching Light mode...", "Swapping brand colors...", "✓ 新风格就绪"],
          },
        ]}
      />
    </Slide>
  );
}

/* ------------------------------------------------------ 16 Quick demo */

function ClaudeSpark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d="M12 12 12 1.6" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" transform={`rotate(${i * 30 + (i % 2) * 6} 12 12)`} />
      ))}
    </svg>
  );
}

const DEMO_COLUMNS: { accent: string; name: string; scheme?: 2 }[][] = [
  [
    { accent: "#ff6900", name: "Matthew" },
    { accent: "#ff6900", name: "Sam", scheme: 2 },
  ],
  [
    { accent: "#ccff00", name: "Olivia" },
    { accent: "#8b5cf6", name: "Matthew" },
  ],
  [
    { accent: "#3d7bff", name: "Noah", scheme: 2 },
    { accent: "#ff6900", name: "Matthew" },
  ],
];

export function AiDemo() {
  return (
    <Slide id="moo-ai-demo" className="moo-slide-demo">
      <div className="moo-demo">
        <div className="moo-demo-copy">
          <p className="moo-ui moo-ui-docs" data-reveal>
            <ClaudeSpark className="moo-ui-docs-spark" />
            Claude Code Docs
          </p>
          <div className="moo-demo-title" data-reveal style={d(1)}>
            <h2 id="moo-ai-demo-title" className="type-page">
              快速 Demo
            </h2>
            <ClaudePixel className="moo-demo-pixel" />
          </div>
          <p className="type-body moo-dim" data-reveal style={d(2)}>
            将 Figma 设计稿直接喂给 Claude Code，通过自然语言指令即可在几分钟内生成可交互的前端 Demo。无需手写样式代码——AI
            自动解析设计规范中的颜色、字体、间距，输出与视觉稿高度一致的 React 组件。
          </p>
          <ol className="moo-circled type-copy">
            {["Figma → 截图 / MCP 读取设计稿", "自然语言描述交互逻辑", "Claude Code 生成完整可运行页面", "实时预览、迭代、一句话改版"].map((item, index) => (
              <li key={item} data-reveal style={d(index + 3)}>
                <span aria-hidden>{"①②③④"[index]}</span>
                {item}
              </li>
            ))}
          </ol>
        </div>
        <div className="moo-demo-wall" aria-hidden>
          <div className="moo-demo-tilt">
            {DEMO_COLUMNS.map((column, c) => (
              <div key={c} className="moo-demo-col" style={{ "--c": c } as CSSProperties}>
                {[0, 1].map((copy) =>
                  column.map((item, i) => (
                    <Phone key={`${copy}-${i}`} variant="bare" screenHeight={760}>
                      {item.scheme === 2 ? (
                        <div style={{ "--moo-a": item.accent } as CSSProperties} className="h-full">
                          <AccountDetails scheme={2} />
                        </div>
                      ) : (
                        <DemoAccounts accent={item.accent} name={item.name} />
                      )}
                    </Phone>
                  )),
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </Slide>
  );
}

/* --------------------------------------------------------- 17 Review */

export function AiReview() {
  return (
    <Slide id="moo-ai-review">
      <SlideHead id="moo-ai-review-title" title="AI Use - 设计审查" />
      <div className="moo-review">
        <div className="moo-review-copy">
          <p className="type-copy moo-dim" data-reveal>
            将完成的设计稿截图发送给 Claude App，AI 会从信息架构、视觉层级、可用性三个维度进行专业审查，指出问题并给出具体优化建议。设计师根据反馈快速迭代，形成「设计
            → 审查 → 优化」的高效闭环。
          </p>
          <ol className="moo-circled type-copy">
            {["截图设计稿 → 发送 Claude App", "AI 分析信息架构与视觉层级", "输出可改进项 + 具体建议", "设计师据此迭代优化设计"].map((item, index) => (
              <li key={item} data-reveal style={d(index + 1)}>
                <span aria-hidden>{"①②③④"[index]}</span>
                {item}
              </li>
            ))}
          </ol>
          <p className="type-copy moo-accent moo-strong" data-reveal style={d(5)}>
            AI 审查覆盖：架构 · 层级 · 一致性 · 可用性
          </p>
        </div>
        <div className="moo-app" data-reveal style={d(1)}>
          <div className="moo-ui moo-ui-app-bar">
            <span className="moo-ui-lights" aria-hidden>
              <i />
              <i />
              <i />
            </span>
            <span className="moo-ui-seg">
              <b>Chat</b>
              <span>Cowork</span>
              <span>Code</span>
            </span>
          </div>
          <div className="moo-app-body">
            <div className="moo-ui moo-ui-chat">
              <p className="moo-ui-chat-title">金融应用投资组合页面设计分析</p>
              <p className="moo-ui-msg" style={{ "--l": 1 } as CSSProperties}>
                看到了，图表右侧被容器截断了。SVG 的 <code>preserveAspectRatio=&quot;none&quot;</code> 加上路径末端超出了可视区域。我来修复。
              </p>
              <p className="moo-ui-tool" style={{ "--l": 2 } as CSSProperties}>
                Viewed 2 files ›
              </p>
              <p className="moo-ui-msg" style={{ "--l": 3 } as CSSProperties}>
                问题在于 SVG 的 <code>T</code>（平滑曲线）控制点导致曲线在端点附近向外弹出超过 viewBox。我用更温和的路径替换，确保终点平稳收在 viewBox 内。
              </p>
              <p className="moo-ui-tool" style={{ "--l": 4 } as CSSProperties}>
                Fix chart SVG - use explicit curves that stay within viewBox ›
              </p>
              <p className="moo-ui-msg" style={{ "--l": 5 } as CSSProperties}>
                修好了。改用显式贝塞尔曲线（<code>C</code> 命令）替代 <code>T</code> 平滑曲线，终点精确到 viewBox 边界（360,14），加上{" "}
                <code>overflow:hidden</code>，不会再溢出截断了。
              </p>
              <p className="moo-ui-file" style={{ "--l": 6 } as CSSProperties}>
                <span>‹/›</span>
                <b>
                  Robinhood portfolio
                  <i>Code · HTML</i>
                </b>
                <em>Open in Google Chrome</em>
              </p>
              <span className="moo-ui-spark" style={{ "--l": 7 } as CSSProperties}>
                <ClaudeSpark />
              </span>
            </div>
            <div className="moo-app-preview">
              <div className="moo-ui moo-ui-preview-bar">
                <span>Robinhood portfolio · HTML</span>
                <b>Copy</b>
              </div>
              <Phone variant="bare" screenHeight={700}>
                <ReviewPreview />
              </Phone>
            </div>
          </div>
        </div>
      </div>
    </Slide>
  );
}

/* --------------------------------------------------------- 18 总结 */

export function Summary() {
  return (
    <Slide id="moo-summary">
      <SlideHead id="moo-summary-title" title="总结" />
      <div className="moo-summary">
        <div className="moo-summary-scene" data-reveal aria-hidden>
          <div className="moo-summary-light" />
          <div className="moo-summary-phone">
            <Phone variant="real" island>
              <HomeScheme2 />
            </Phone>
          </div>
        </div>
        <div className="moo-summary-copy">
          {[
            [
              "设计结论",
              [
                "Moomoo 的机会点在「专业但不压迫」的中间态",
                "渐进式披露 + 情感化设计 是超越 Robinhood 的关键杠杆",
                "方案二的 Allocation Bar + 卡片分区 比方案一层级更清晰",
              ],
            ],
            ["AI 工作流", ["WebFetch → Figma MCP → Token → Demo → 审查，形成完整闭环", "证明 AI 辅助设计不只是生图，而是能介入系统性工作"]],
            ["设计系统", ["通过 Claude Code 将设计系统搭建时间从数天压缩到数小时", "Design Tokens 覆盖 189 变量、双模式，具备直接交付开发的条件"]],
          ].map(([title, items]) => (
            <div key={String(title)}>
              <h3 className="type-card" data-reveal>
                {title}
              </h3>
              <Bullets items={items as string[]} ordered={false} className="is-dots" />
            </div>
          ))}
        </div>
      </div>
    </Slide>
  );
}

/* --------------------------------------------------------- 19 谢谢 */

export function Thanks() {
  return (
    <Slide id="moo-thanks" className="moo-slide-thanks">
      <div className="moo-thanks">
        <div className="moo-thanks-copy">
          <MooLockup className="moo-thanks-lockup" />
          <h2 id="moo-thanks-title" className="moo-cover-title" data-reveal>
            谢谢观看
          </h2>
          <p className="moo-cover-sub moo-dim" data-reveal style={d(1)}>
            Thanks for watching
          </p>
        </div>
        <div className="moo-thanks-card" data-reveal style={d(2)}>
          <span className="moo-thanks-mark" aria-hidden>
            <MooBull />
          </span>
          <p className="type-section">StillPilot</p>
          <dl>
            <div>
              <dt className="meta moo-dim">Email</dt>
              <dd className="type-copy">
                <a href={`mailto:${site.email}`}>{site.email}</a>
              </dd>
            </div>
            <div>
              <dt className="meta moo-dim">Role</dt>
              <dd className="type-copy">UX / UI Designer</dd>
            </div>
          </dl>
        </div>
      </div>
    </Slide>
  );
}
