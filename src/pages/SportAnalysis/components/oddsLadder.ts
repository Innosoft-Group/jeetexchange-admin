import { Odds } from '../types';

// A market's order book has at most 3 depth levels (backPrice1-3 / layPrice1-3).
// Position 1 is always the best price and sits nearest the back/lay boundary;
// positions grow outward from there regardless of how many levels a given
// runner actually has data for.
export const MAX_ODDS_DEPTH = 3;

export interface LadderSlot {
  position: number;
  odd?: Odds;
}

// Builds a fixed-length (maxDepth) slot list for one side of the ladder so
// odds rows and their header labels stay aligned even when a side has fewer
// than maxDepth real levels. 'desc' orders slots outer-to-inner (position
// maxDepth..1, e.g. the back side rendered before the boundary); 'asc' orders
// them inner-to-outer (position 1..maxDepth, e.g. the side rendered after the
// boundary). Either way, position 1 of each side ends up adjacent to the
// boundary, matching the highlighted "best price" styling.
export const buildLadderSlots = (
  items: Odds[] | undefined,
  direction: 'desc' | 'asc',
  maxDepth: number = MAX_ODDS_DEPTH
): LadderSlot[] => {
  const list = items ?? [];
  const positions =
    direction === 'desc'
      ? Array.from({ length: maxDepth }, (_, i) => maxDepth - i)
      : Array.from({ length: maxDepth }, (_, i) => i + 1);

  return positions.map((position) => {
    if (position > list.length) return { position };
    const index = direction === 'desc' ? list.length - position : position - 1;
    return { position, odd: list[index] };
  });
};

// Phones only have room for the best price on each side, so outer depth
// levels (and their header labels) are hidden below `md`.
export const ladderDepthClass = (position: number) => (position === 1 ? '' : 'hidden md:flex');
