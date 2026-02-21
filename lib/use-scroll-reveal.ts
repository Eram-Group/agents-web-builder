"use client";

import { useEffect, useRef } from "react";

/**
 * Observes all `[data-reveal]` children within a container and adds
 * the `.visible` class when they scroll into view (once).
 *
 * Usage:
 *   const ref = useScrollReveal();
 *   return <section ref={ref}>…<div data-reveal>…</div></section>;
 */
export function useScrollReveal<T extends HTMLElement = HTMLElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    const container = ref.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 },
    );

    const targets = container.querySelectorAll("[data-reveal]");
    targets.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  return ref;
}
