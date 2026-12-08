import type { CSSProperties, ReactNode } from "react";

/**
 * A phone at any width. The screen is always laid out on the deck's 402 px
 * canvas and scaled to the frame with container units, so the artwork keeps
 * its own proportions on every viewport without a resize listener.
 */
export function Phone({
  children,
  variant = "device",
  screenHeight = 874,
  className,
  style,
  label,
  island = false,
}: {
  children: ReactNode;
  /** device: the deck's slim dark frame; real: titanium + island; wire: outline only. */
  variant?: "device" | "real" | "wire" | "bare";
  /** Visible screen height on the 402 px canvas; shorter crops the bottom. */
  screenHeight?: number;
  className?: string;
  style?: CSSProperties;
  label?: ReactNode;
  island?: boolean;
}) {
  return (
    <figure
      className={["moo-phone", `moo-phone-${variant}`, className].filter(Boolean).join(" ")}
      style={{ "--sh": screenHeight, ...style } as CSSProperties}
    >
      <div className="moo-phone-glass">
        <div className="moo-ui moo-ui-screen">{children}</div>
        {island ? <span className="moo-phone-island corner-round" aria-hidden /> : null}
      </div>
      {label ? <figcaption className="moo-phone-label">{label}</figcaption> : null}
    </figure>
  );
}

/** A flat UI card from the deck, scaled from its own design width. */
export function Panel({
  children,
  width,
  height,
  className,
  style,
}: {
  children: ReactNode;
  width: number;
  height: number;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      className={["moo-panel", className].filter(Boolean).join(" ")}
      style={{ "--pw": width, "--ph": height, ...style } as CSSProperties}
    >
      <div className="moo-ui moo-ui-panel">{children}</div>
    </div>
  );
}
