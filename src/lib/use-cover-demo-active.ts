"use client";

import { useMemo, useRef, useSyncExternalStore, type RefObject } from "react";

type ActiveStore = {
  subscribe: (onChange: () => void) => () => void;
  getSnapshot: () => boolean;
};

/** True when `ref` intersects the viewport (with margin) and the tab is visible.
 *  Demo loops on portfolio covers should idle when the card cannot be seen. */
export function useCoverDemoActive(
  ref: RefObject<Element | null>,
  enabled = true,
) {
  const activeRef = useRef(enabled);
  const store = useMemo<ActiveStore>(() => {
    const active = activeRef;

    return {
      getSnapshot: () => active.current,
      subscribe: (onChange) => {
        if (!enabled) {
          active.current = false;
          return () => {};
        }

        active.current = true;
        const node = ref.current;
        if (!node) return () => {};

        let visible = document.visibilityState === "visible";
        // Assume on-screen until IntersectionObserver reports otherwise.
        // A false start + sync() on mount froze every canvas demo.
        let intersecting = true;

        const sync = () => {
          const next = visible && intersecting;
          if (active.current === next) return;
          active.current = next;
          onChange();
        };

        const onVisibility = () => {
          visible = document.visibilityState === "visible";
          sync();
        };

        const observer = new IntersectionObserver(
          ([entry]) => {
            intersecting = Boolean(entry?.isIntersecting);
            sync();
          },
          { root: null, rootMargin: "80px", threshold: 0.01 },
        );

        observer.observe(node);
        document.addEventListener("visibilitychange", onVisibility);

        return () => {
          observer.disconnect();
          document.removeEventListener("visibilitychange", onVisibility);
        };
      },
    };
  }, [enabled, ref]);

  return useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    () => enabled,
  );
}
