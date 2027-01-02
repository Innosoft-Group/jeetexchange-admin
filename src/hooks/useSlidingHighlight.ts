import { useLayoutEffect, useRef } from 'react';
import { prefersReducedMotion } from '@/utils/motion';

/** Slides the active tab's highlight from the previously active tab to the new one. */
export const useSlidingHighlight = (activeTab: unknown) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const highlightRef = useRef<HTMLSpanElement>(null);
  const previous = useRef<{ left: number; width: number } | null>(null);

  useLayoutEffect(() => {
    const highlight = highlightRef.current;
    const container = containerRef.current;
    if (!highlight || !container) {
      previous.current = null;
      return;
    }

    const rect = highlight.getBoundingClientRect();
    const left = rect.left - container.getBoundingClientRect().left;
    const from = previous.current;
    previous.current = { left, width: rect.width };

    if (!from || !rect.width || from.left === left || prefersReducedMotion()) return;

    highlight.animate?.(
      [
        {
          transformOrigin: 'left',
          transform: `translateX(${from.left - left}px) scaleX(${from.width / rect.width})`,
        },
        { transformOrigin: 'left', transform: 'none' },
      ],
      { duration: 250, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' }
    );
  }, [activeTab]);

  return { containerRef, highlightRef };
};
