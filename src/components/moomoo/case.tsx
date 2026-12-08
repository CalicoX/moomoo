import { poppins } from "./fonts";
import { MoomooHero } from "./hero";
import { AfterArrival, MoomooRoot } from "./motion";
import {
  AiBoards,
  AiDemo,
  AiDemoSteps,
  AiHub,
  AiReview,
  AiSystem,
  ColorSystem,
  Competitors,
  Flow,
  Overview,
  Research,
  SchemeOneDetails,
  SchemeOneHome,
  SchemeTwo,
  SpaceSystem,
  Summary,
  Thanks,
  TypeSystem,
} from "./sections";

/** The Moomoo account redesign, rebuilt slide by slide in HTML, SVG and WebGL. */
export function MoomooCase() {
  return (
    <MoomooRoot className={`moo ${poppins.variable}`}>
      <MoomooHero />
      <Overview
        summary="以渐进披露、资产分组与双模式设计系统，打造专业但不压迫的账户体验。"
        meta={[
          ["Year", "2026"],
          ["Client", "Moomoo / Futu"],
          ["Role", "UX/UI, Design system, AI workflow"],
          ["Category", "UI Design"],
        ]}
      />
      <AfterArrival>
        <Competitors />
        <Research />
        <Flow />
        <TypeSystem />
        <ColorSystem />
        <SpaceSystem />
        <SchemeOneHome />
        <SchemeOneDetails />
        <SchemeTwo />
        <AiHub />
        <AiSystem />
        <AiBoards />
        <AiDemoSteps />
        <AiDemo />
        <AiReview />
        <Summary />
        <Thanks />
      </AfterArrival>
    </MoomooRoot>
  );
}
