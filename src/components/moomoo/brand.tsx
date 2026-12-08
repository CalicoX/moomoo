import type { ReactNode } from "react";

/* Traced from the deck's raster logo into one compact vector path. */
const BULL =
  "M1.6 66.2C-0 66 -0.3 65 0.7 62.8C1.3 61.4 2.1 59.4 4.4 54C5.2 51.9 6.5 48.9 7.2 47.2C8 45.6 9.1 42.9 9.7 41.2C10.4 39.6 11.3 37.4 11.8 36.3C16.3 25.4 23.4 18.4 33.2 15.3C35.8 14.5 36.6 14.6 36.6 15.8C36.6 16.3 36.6 16.5 31 29.7C30.1 31.9 29.3 33.7 28.2 36.3C27.8 37.3 27.4 38.3 27.3 38.5C27.1 38.8 26 41.6 24 46.3C23.7 47.3 22.8 49.3 22.2 50.8C21.5 52.3 20.8 53.9 20.7 54.4C19.5 57.6 18.7 58.3 16.4 58.7C13.3 59.2 10.4 61 8.2 63.9C7 65.7 6.9 65.7 6.4 66C5.8 66.2 2.9 66.4 1.6 66.2ZM21.9 66.2C19.9 65.9 20 65.4 22.7 59.1C23.3 57.6 24 55.9 24.3 55.2C24.9 53.8 27.1 48.4 28 46.5C28.3 45.7 28.6 45 28.6 44.9C28.6 44.9 31.3 38.3 32.2 36.4C33.2 34 34.2 31.6 34.5 30.8C34.7 30.4 35.3 28.9 35.9 27.4C36.5 26 37.6 23.5 38.3 21.8C40.6 16.1 40.8 15.6 41.6 14C50.4 -4.3 76.2 -4.8 85.9 13.2C88.8 18.7 86.2 22.9 80.4 21.8C79.6 21.7 78.6 21.6 78.2 21.5C77.7 21.5 76.9 21.4 76.3 21.3C75.7 21.2 74.9 21.1 74.4 21C73.9 21 72.7 20.8 71.6 20.7C68.7 20.2 67 20 65.6 19.8C60.9 19.4 58.4 17.2 58.4 13.5C58.4 12.1 58.6 11.5 60.3 8.6C62.2 5.2 61.1 4.8 56.5 7.4C47 12.8 50.5 27.9 61.5 29.1C62.2 29.2 63.2 29.3 63.6 29.4C64.7 29.6 67.7 30.1 69.3 30.2C70 30.3 71.3 30.4 72.2 30.6C73.1 30.7 74.4 30.9 75.2 31C78.3 31.5 78.6 32 77.5 35.4C76.8 37.7 76.2 37.7 75.3 35.5C74.5 33.4 74.1 33.1 71 32.7C63.2 31.6 63.2 31.5 66.1 38.2C66.6 39.2 67.3 41 67.8 42.1C69.9 46.9 69.9 47 74.1 47.3C74.9 47.4 76.9 47.7 78.7 48C86 49.1 86.4 49 87.1 46.3C88.7 40.5 89.4 39.9 89.8 44C89.9 44.9 90.1 46.4 90.2 47.2C90.3 48 90.4 49.3 90.4 50C90.5 51.4 90.9 54.8 91.2 58C92.3 66.5 92.4 66.3 86.6 66.3C81.3 66.3 81.2 66.2 80.3 64.5C72.9 49.7 54.2 46 41.6 56.8C39.9 58.2 38.7 59.8 36.4 63.2C34.1 66.6 34.9 66.3 28 66.3C25 66.3 22.2 66.3 21.9 66.2ZM91.5 32.4C91.1 31.9 91.2 31.1 92.4 26.9C93.1 24.2 93.1 24.2 94.1 23.1C95.8 21 96 19.9 95.1 17C94.2 14.3 94.6 13.7 96.2 15C101.2 19.2 101.7 25.9 97.3 30.2C95.3 32.1 92.4 33.2 91.5 32.4Z";

export function MooBull({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="-1 -1 103 68" aria-hidden>
      <path d={BULL} fill="currentColor" />
    </svg>
  );
}

/** moomoo / Financial Inc. — the company mark on the cover and closing page. */
export function MooLogo({ className }: { className?: string }) {
  return (
    <span className={["moo-ui moo-ui-logo", className].filter(Boolean).join(" ")} role="img" aria-label="moomoo Financial Inc.">
      <MooBull className="moo-ui-logo-bull" />
      <span className="moo-ui-logo-words" aria-hidden>
        <span className="moo-ui-logo-word">moomoo</span>
        <span className="moo-ui-logo-sub">Financial Inc.</span>
      </span>
    </span>
  );
}

/** Logo | Moomoo App / Account Redesign — the running header of every slide. */
export function MooLockup({ className }: { className?: string }) {
  return (
    <span className={["moo-lockup", className].filter(Boolean).join(" ")}>
      <MooLogo />
      <i aria-hidden />
      <span className="moo-ui moo-ui-lockup-title" aria-hidden>
        <b>
          Moomoo <em>App</em>
        </b>
        <small>Account Redesign</small>
      </span>
    </span>
  );
}

/** Slide title for the document outline only; the slides show no title row. */
export function SlideHead({ id, title }: { id: string; title: ReactNode }) {
  return (
    <h2 id={id} className="sr-only">
      {title}
    </h2>
  );
}

/** Claude Code's pixel mascot, drawn on a 14 × 9 grid. */
export function ClaudePixel({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 14 9" aria-hidden shapeRendering="crispEdges">
      <path
        fill="currentColor"
        d="M2 0H12V3H14V5H12V6H2V5H0V3H2ZM2 6h1v3H2ZM4.5 6h1v3h-1ZM8.5 6h1v3h-1ZM11 6h1v3h-1Z"
      />
      <path fill="#0f1112" d="M4 1.4h.7v1.7H4ZM9.3 1.4h.7v1.7h-.7Z" />
    </svg>
  );
}
