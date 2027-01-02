import type { CSSProperties } from 'react';

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

/** Small stagger for list rows, capped so long pages do not feel slow. */
export const rowEnterStyle = (index: number): CSSProperties => ({
  animationDelay: `${Math.min(index, 10) * 20}ms`,
});

/**
 * Keys rows by record id, so only records that are new to the list animate in.
 * Falls back to the row index when ids are missing or repeated.
 */
export const getRowKeys = (data: readonly unknown[]): (string | number)[] => {
  const ids = data.map((row) => {
    const record = row as { id?: unknown; _id?: unknown } | null | undefined;
    return record?.id ?? record?._id;
  });
  const usable = ids.every((id) => typeof id === 'string' || typeof id === 'number');
  return usable && new Set(ids.map(String)).size === ids.length
    ? (ids as (string | number)[])
    : data.map((_, index) => index);
};
