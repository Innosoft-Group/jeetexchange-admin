import { useLayoutEffect, useState } from 'react';

type Phase = 'closed' | 'opening' | 'open' | 'closing';

const ANIMATIONS = {
  menu: {
    opening: 'origin-top animate-in fade-in-0 zoom-in-95 slide-in-from-top-2 duration-150',
    closing:
      'origin-top animate-out fade-out-0 zoom-out-95 slide-out-to-top-2 duration-150 fill-mode-forwards pointer-events-none',
  },
  fade: {
    opening: 'animate-in fade-in-0 duration-200',
    closing: 'animate-out fade-out-0 duration-200 fill-mode-forwards pointer-events-none',
  },
};

const DURATION = { menu: 150, fade: 200 };

/** Tracks open/close so an element can stay mounted until its closing animation ends. */
export const useOpenPhase = (open: boolean, duration: number): Phase => {
  const [phase, setPhase] = useState<Phase>(open ? 'open' : 'closed');

  useLayoutEffect(() => {
    const settled = open ? 'open' : 'closed';
    setPhase((prev) => (prev === settled ? prev : open ? 'opening' : 'closing'));
    const timer = setTimeout(() => setPhase(settled), duration);
    return () => clearTimeout(timer);
  }, [open, duration]);

  return phase;
};

/** Render the element while `mounted`, and add `className` to animate it in and out. */
export const usePresence = (open: boolean, variant: keyof typeof ANIMATIONS = 'menu') => {
  const phase = useOpenPhase(open, DURATION[variant]);

  return {
    mounted: phase !== 'closed',
    className: phase === 'opening' || phase === 'closing' ? ANIMATIONS[variant][phase] : '',
  };
};
