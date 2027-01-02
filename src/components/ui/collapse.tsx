import { ReactNode, useRef } from 'react';
import { useOpenPhase } from '@/hooks/usePresence';

const DURATION = 200;

const PHASE_CLASS = {
  closed: '',
  open: '',
  opening: 'collapse-opening',
  closing: 'collapse-closing',
};

interface CollapseProps {
  open: boolean;
  children: ReactNode;
}

/** Slides content open and closed. Closed content is unmounted. */
export function Collapse({ open, children }: CollapseProps) {
  const phase = useOpenPhase(open, DURATION);
  // Keep showing the last open content while closing
  const lastChildren = useRef(children);
  if (open) lastChildren.current = children;

  if (phase === 'closed') return null;

  return (
    <div className={PHASE_CLASS[phase]}>
      <div>{lastChildren.current}</div>
    </div>
  );
}
