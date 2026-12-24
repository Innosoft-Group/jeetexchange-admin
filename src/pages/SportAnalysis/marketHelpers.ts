// Market/exposure helpers copied from @/utils/helper so Sport Analysis stays
// self-contained if Risk Management is removed.
import {
  Market,
  RiskManagerEventExposure,
  RiskManagerMarketExposure,
  RiskManagerSelectionExposure,
  Runner,
} from './types';

export type RunnerExposureIndex = {
  byMarketAndSelection: Map<string, RiskManagerSelectionExposure>;
  byMarketNameAndSelection: Map<string, RiskManagerSelectionExposure>;
  bySelectionId: Map<string, RiskManagerSelectionExposure>;
};

const exposureKey = (marketExternalId?: string | number | null, selectionId?: string | number) =>
  `${marketExternalId ?? ''}::${selectionId ?? ''}`;

const marketNameKey = (marketName?: string | null, selectionId?: string | number) =>
  `${marketName?.trim().toLowerCase().replace(/\s+/g, ' ') ?? ''}::${selectionId ?? ''}`;

// Builds a lookup so a catalogue runner (marketExternalId + selectionId) can be
// matched against the flat selections array from /exposure/risk-manager.
export const buildRunnerExposureIndex = (
  events: RiskManagerEventExposure[] = []
): RunnerExposureIndex => {
  const byMarketAndSelection = new Map<string, RiskManagerSelectionExposure>();
  const byMarketNameAndSelection = new Map<string, RiskManagerSelectionExposure>();
  const bySelectionId = new Map<string, RiskManagerSelectionExposure>();

  events.forEach((event) => {
    event.markets?.forEach((market) => {
      market.selections?.forEach((selection) => {
        byMarketAndSelection.set(
          exposureKey(selection.marketExternalId, selection.selectionId),
          selection
        );
        byMarketNameAndSelection.set(
          marketNameKey(market.marketName, selection.selectionId),
          selection
        );
        if (!bySelectionId.has(String(selection.selectionId))) {
          bySelectionId.set(String(selection.selectionId), selection);
        }
      });
    });
  });

  return { byMarketAndSelection, byMarketNameAndSelection, bySelectionId };
};

export interface GetRunnerExposureOptions {
  // Market name from the catalogue, used as a second exact-match key (fancy
  // markets often don't share an id scheme with the risk-manager response —
  // see below).
  marketName?: string | null;
  // Fancy market types like cricketcasino reuse the same small set of
  // selectionIds (1-10) across many sibling markets in the same event (one
  // per over). The plain selectionId-only fallback below can't tell those
  // markets apart, so a market with no exposure of its own would silently
  // borrow a sibling market's exposure just because a selectionId matched.
  // Pass this to require an exact market match (id or name) and skip that
  // fallback for such markets.
  strictMarketMatch?: boolean;
}

// Matches a runner rendered from the catalogue API against the exposure index above.
// Falls back to a selectionId-only match for cases where the catalogue's market id
// doesn't line up 1:1 with the exposure API's per-selection marketExternalId (fancy markets).
export const getRunnerExposure = (
  index: RunnerExposureIndex | undefined,
  marketExternalId?: string | number | null,
  selectionId?: string | number,
  options?: GetRunnerExposureOptions
): RiskManagerSelectionExposure | undefined => {
  if (!index || selectionId === undefined || selectionId === null) return undefined;

  const byId = index.byMarketAndSelection.get(exposureKey(marketExternalId, selectionId));
  if (byId) return byId;

  if (options?.marketName) {
    const byName = index.byMarketNameAndSelection.get(
      marketNameKey(options.marketName, selectionId)
    );
    if (byName) return byName;
  }

  if (options?.strictMarketMatch) return undefined;

  return index.bySelectionId.get(String(selectionId));
};

export type MarketExposureIndex = {
  byMarketId: Map<string, RiskManagerMarketExposure>;
  byMarketName: Map<string, RiskManagerMarketExposure>;
};

// Same matching approach as buildRunnerExposureIndex above, but keyed at the
// market level so a header (e.g. MarketHeaderActions) can read a market's
// betCount without a per-selection lookup.
export const buildMarketExposureIndex = (
  events: RiskManagerEventExposure[] = []
): MarketExposureIndex => {
  const byMarketId = new Map<string, RiskManagerMarketExposure>();
  const byMarketName = new Map<string, RiskManagerMarketExposure>();

  events.forEach((event) => {
    event.markets?.forEach((market) => {
      if (market.marketExternalId) {
        byMarketId.set(String(market.marketExternalId), market);
      }
      if (market.marketName) {
        byMarketName.set(market.marketName.trim().toLowerCase().replace(/\s+/g, ' '), market);
      }
    });
  });

  return { byMarketId, byMarketName };
};

export const getMarketBetCount = (
  index: MarketExposureIndex | undefined,
  marketExternalId?: string | number | null,
  marketName?: string | null
): number | undefined => {
  if (!index) return undefined;

  const byId =
    marketExternalId !== undefined && marketExternalId !== null
      ? index.byMarketId.get(String(marketExternalId))
      : undefined;
  if (byId) return byId.betCount;

  const byName = marketName
    ? index.byMarketName.get(marketName.trim().toLowerCase().replace(/\s+/g, ' '))
    : undefined;
  return byName?.betCount;
};

const fillOdds = (odds: any[], required: number) => {
  const filled = [...odds];
  while (filled.length < required) {
    filled.push({ price: 0, size: 0 });
  }
  return filled;
};

const REQUIRED_ODDS: Record<number, string[]> = {
  3: ['match odds', 'tied', 'over/under', 'half time', 'first half', 'completed match'],
  1: ['premium'],
};

// this is for inserting dummy odds button for the ui consistency
export const getRequiredOddsCount = (marketName?: string): number => {
  if (!marketName) return 1;

  const name = marketName.toLowerCase();

  for (const priority in REQUIRED_ODDS) {
    const patterns = REQUIRED_ODDS[priority];

    if (patterns?.some((p) => name.startsWith(p))) {
      return Number(priority);
    }
  }
  return 1;
};

export const getOrderedMarkets = (markets: Record<string, any[]>, marketTypes: string[]) => {
  const orderedMarkets: any[] = [];

  for (const type of marketTypes) {
    const key = Object.keys(markets).find((k) => k.toLowerCase() === type.toLowerCase());

    if (key && markets[key] && markets[key]?.length > 0) {
      orderedMarkets.push(markets[key][0]);
    }
  }

  const addedKeys = new Set(
    marketTypes.map((t) => Object.keys(markets).find((k) => k.toLowerCase() === t.toLowerCase()))
  );

  const remainingMarkets = Object.entries(markets)
    .filter(([key]) => !addedKeys.has(key))
    .sort(([aKey], [bKey]) => {
      const extractNum = (name: string) => parseFloat(name.match(/[\d.]+/)?.[0] ?? '0');
      return extractNum(aKey) - extractNum(bKey);
    })
    .map(([_, value]) => value[0])
    .filter(Boolean);

  return [...orderedMarkets, ...remainingMarkets];
};

export const formatRunners = <T extends Market>(
  marketDetails?: T,
  marketParentCategory?: string
): Runner[] => {
  if (!marketDetails || !marketDetails.runners) return [];
  const runners = Array.isArray(marketDetails.runners)
    ? [...marketDetails.runners]
    : [marketDetails.runners];

  const requiredOdds = getRequiredOddsCount(marketDetails.marketName);

  return runners
    .sort((a, b) => (a.sortPriority ?? 0) - (b.sortPriority ?? 0))
    .map((r) => {
      const back = [
        ...(r?.backPrice3 ? [{ price: r.backPrice3, size: r.backSize3 }] : []),
        ...(r?.backPrice2 ? [{ price: r.backPrice2, size: r.backSize2 }] : []),
        ...(r?.backPrice1 ? [{ price: r.backPrice1, size: r.backSize1 }] : []),
      ];

      const lay = [
        ...(r?.layPrice1 ? [{ price: r.layPrice1, size: r.laySize1 }] : []),
        ...(r?.layPrice2 ? [{ price: r.layPrice2, size: r.laySize2 }] : []),
        ...(r?.layPrice3 ? [{ price: r.layPrice3, size: r.laySize3 }] : []),
      ];

      return {
        selectionId: r.selectionId ? r.selectionId : r?.runnerId,
        // runnerId: r?.runnerId,
        sortPriority: r.sortPriority,
        runnerName: r.runnerName,
        status: r.status,
        back: fillOdds(back, requiredOdds),
        lay: marketParentCategory !== 'premium' ? fillOdds(lay, requiredOdds) : lay,
      };
    });
};

export const getFilteredMarkets = (marketObject: Record<string, any[]>) => {
  return Object.entries(marketObject).flatMap(([, markets]) => markets);
};
