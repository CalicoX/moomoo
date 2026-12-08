"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { preload } from "react-dom";

import { TABLET_DOWN_QUERY } from "@/lib/breakpoints";

import { MooLogo } from "./brand";
import { afterDeviceLands, mountHeroDevice } from "./hero-device";
import { startHeroShader } from "./hero-shader";
import { Phone } from "./phone";
import { HomeExpanded } from "./screens";

/**
 * Slide 1. The phone is the 3D model, rendered into the slot below.
 * The HTML phone in that slot shows until WebGL is ready and stays as
 * the fallback.
 */
export function MoomooHero() {
  preload("/devices/iphone-17-pro.glb", { as: "fetch", crossOrigin: "anonymous" });
  preload("/devices/screens/total-assets.png", { as: "image", crossOrigin: "anonymous", fetchPriority: "high" });

  const rootRef = useRef<HTMLElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const shaderRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = shaderRef.current;
    const root = rootRef.current;
    if (!canvas || !root) return;
    let stop = () => {};
    // The CSS glow stands in until the phone has landed; a second WebGL
    // context and shader compile mid-flight would stall it.
    const cancel = afterDeviceLands(() => {
      stop = startHeroShader(canvas, root, {
        reduce: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        compact: window.matchMedia(TABLET_DOWN_QUERY).matches,
      });
    });
    return () => {
      cancel();
      stop();
    };
  }, []);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const host = hostRef.current;
    const slot = slotRef.current;
    if (!root || !host || !slot) return;
    return mountHeroDevice(host, slot, root, {
      mobile: window.matchMedia(TABLET_DOWN_QUERY).matches,
      reduce: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    });
  }, []);

  return (
    <section
      ref={rootRef}
      className="moo-hero"
      data-device="loading"
      aria-labelledby="moo-title"
    >
      <div className="moo-hero-glow" aria-hidden />
      <canvas ref={shaderRef} className="moo-hero-shader" aria-hidden />
      <div className="moo-hero-copy">
        <MooLogo className="moo-hero-logo" />
        <div className="moo-hero-heading">
          <i aria-hidden />
          <h1 id="moo-title" className="moo-cover-title">
            Moomoo <em>App</em>
          </h1>
          <p className="moo-cover-sub">Account page redesign</p>
        </div>
        <a href="#moo-overview" className="moo-hero-down corner-round" aria-label="向下阅读">
          <svg viewBox="0 0 24 24" aria-hidden>
            <path d="M12 6v11m-5-5 5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </a>
      </div>
      <div className="moo-hero-stage" aria-hidden>
        <div ref={slotRef} className="moo-hero-slot">
          <Phone variant="real" island className="moo-hero-fallback">
            <HomeExpanded />
          </Phone>
        </div>
      </div>
      <div ref={hostRef} className="moo-hero-host" />
      <p className="moo-hero-foot meta">Designer: Pu yuhan</p>
    </section>
  );
}
