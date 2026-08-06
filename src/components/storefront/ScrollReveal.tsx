'use client';

import { useEffect, useRef } from 'react';

interface Props {
  children: React.ReactNode;
}

/**
 * ScrollReveal — wires IntersectionObserver to all .scroll-fade children.
 *
 * Fallback chain:
 *   1. prefers-reduced-motion: CSS handles it (opacity stays 1, no JS needed)
 *   2. IntersectionObserver supported: adds .visible as each section enters viewport
 *   3. IntersectionObserver NOT supported (rare): 400ms timer reveals everything
 *   4. JS disabled entirely: CSS prefers-reduced-motion block keeps items visible
 *      (the HTML ships with no-js class on <html> if needed, but globals.css
 *       already provides opacity:1 at reduced-motion; this covers the common case)
 */
export function ScrollReveal({ children }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const targets = Array.from(
      container.querySelectorAll<HTMLElement>('.scroll-fade'),
    );

    if (!targets.length) return;

    // Fallback: if IntersectionObserver never fires within 400ms, reveal all.
    // This covers: slow hydration, off-screen-only pages, bfcache restores.
    const fallbackTimer = setTimeout(() => {
      targets.forEach((el) => el.classList.add('visible'));
    }, 400);

    if (!('IntersectionObserver' in window)) {
      // Browser doesn't support IntersectionObserver — reveal immediately
      clearTimeout(fallbackTimer);
      targets.forEach((el) => el.classList.add('visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        // Start revealing slightly before the element enters the viewport
        rootMargin: '0px 0px -60px 0px',
        threshold: 0,
      },
    );

    targets.forEach((el) => observer.observe(el));

    return () => {
      clearTimeout(fallbackTimer);
      observer.disconnect();
    };
  }, []);

  return (
    <div ref={containerRef} style={{ display: 'contents' }}>
      {children}
    </div>
  );
}
