import { useEffect, useRef, type RefObject } from "react";

/** Keep scene headers and inventory aligned with the actual rendered artwork. */
export function useSceneAlignment(
  scene: RefObject<HTMLElement | null>,
  targets: readonly RefObject<HTMLElement | null>[],
  enabled = true,
) {
  const latestTargets = useRef(targets);
  latestTargets.current = targets;

  useEffect(() => {
    if (!enabled) return;
    const element = scene.current;
    if (!element) return;
    const align = () => {
      const width = `${element.getBoundingClientRect().width}px`;
      for (const target of latestTargets.current) {
        if (target.current) target.current.style.width = width;
      }
    };
    align();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(align);
    observer?.observe(element);
    window.addEventListener("resize", align);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", align);
    };
  }, [scene, enabled]);
}
