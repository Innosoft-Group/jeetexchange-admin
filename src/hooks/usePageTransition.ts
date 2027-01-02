import { useLayoutEffect, useRef } from 'react';
import { prefersReducedMotion } from '@/utils/motion';

// On these pages the rest of the URL only selects a tab, so the page itself should not move.
const TABBED_PAGES = [
  'requests',
  'manage-account',
  'bet-control',
  'event-management',
  'content-management',
  'roles-and-privileges',
];

const getPageKey = (pathname: string) => {
  const parts = pathname.split('/').filter(Boolean);
  if (TABBED_PAGES.includes(parts[0] ?? '')) return parts[0];
  // /members/:id/sub/:memberid/:userType/:uplineId/<tab>
  if (parts[0] === 'members' && parts[2] === 'sub') return parts.slice(0, 6).join('/');
  return parts.join('/');
};

/** Fades the page in when the route changes, without remounting it. */
export const usePageTransition = (pathname: string) => {
  const ref = useRef<HTMLElement>(null);
  const pageKey = getPageKey(pathname);

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    ref.current?.animate?.(
      [
        { opacity: 0, transform: 'translateY(8px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 220, easing: 'ease-out' }
    );
  }, [pageKey]);

  return ref;
};
