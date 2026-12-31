import { useMemo } from 'react';
import {
  useGetAnalysisEventCatalogueQuery,
  useGetAnalysisRiskExposureQuery,
} from '../api/sportAnalysisApi';
import {
  buildMarketExposureIndex,
  buildRunnerExposureIndex,
  formatRunners,
  getMarketBetCount,
  getOrderedMarkets,
  getRequiredOddsCount,
  getRunnerExposure,
  RunnerExposureIndex,
} from '../marketHelpers';
import { Market, OddEvenExposure, Odds, Runner } from '../types';
import { NormalMarket } from './components/MarketPanel';

const CATALOG_MARKET_TYPES = ['match odds', 'bookmaker', 'mini bookmaker', 'over/under', 'set'];

const hasFullOddsLadder = (marketName?: string) =>
  getRequiredOddsCount(marketName) === 3 || Boolean(marketName?.toLowerCase().startsWith('winner'));

const padToThree = (odds: Odds[] = []): Odds[] => {
  const filled = odds.slice(0, 3);
  while (filled.length < 3) filled.push({ price: 0, size: 0 });
  return filled;
};

const withFullOddsLadder = (runners: Runner[], marketName?: string): Runner[] =>
  hasFullOddsLadder(marketName)
    ? runners.map((runner) => ({
        ...runner,
        back: padToThree(runner.back),
        lay: padToThree(runner.lay),
      }))
    : runners;

// Session fancy markets (e.g. "Normal", "Over By Over") mirror the customer
// site's formatRunners for single-price markets: exactly the best back
// (backPrice1) and lay (layPrice1), with a 0-price placeholder ("-") when the
// feed has none. Admin's shared formatRunners would instead keep any non-zero
// backPrice2/3 / layPrice2/3, showing a full 3-deep ladder on these rows.
const formatBestPriceRunners = (market: Market): Runner[] => {
  if (!market?.runners) return [];
  const runners: Runner[] = Array.isArray(market.runners) ? [...market.runners] : [market.runners];
  return runners
    .sort((a, b) => (a.sortPriority ?? 0) - (b.sortPriority ?? 0))
    .map((r) => ({
      selectionId: r.selectionId ? r.selectionId : r?.runnerId,
      sortPriority: r.sortPriority,
      runnerName: r.runnerName,
      status: r.status,
      back: [
        r?.backPrice1 != null ? { price: r.backPrice1, size: r.backSize1 } : { price: 0, size: 0 },
      ],
      lay: [
        r?.layPrice1 != null ? { price: r.layPrice1, size: r.laySize1 } : { price: 0, size: 0 },
      ],
    }));
};

// Odd/even fancy markets have a single catalogue runner (selectionId ===
// marketId) covering both sides, but /exposure/risk-manager reports them as
// two separate selections suffixed "_ODD"/"_EVEN" — neither of which equals
// the catalogue selectionId. Each holds the P/L if that side wins, so they
// are kept apart: only one side can win, and a sum matches neither result.
const getOddEvenExposure = (
  index: RunnerExposureIndex | undefined,
  marketId?: string
): OddEvenExposure | undefined => {
  if (!marketId) return undefined;

  const odd = getRunnerExposure(index, marketId, `${marketId}_ODD`, {
    strictMarketMatch: true,
  })?.uplinePl;
  const even = getRunnerExposure(index, marketId, `${marketId}_EVEN`, {
    strictMarketMatch: true,
  })?.uplinePl;

  if (odd === undefined && even === undefined) return undefined;
  return { odd, even };
};

// Same reasoning as getOddEvenExposure above, for betCount. Market-level
// getMarketBetCount can't be used here: every oddeven sub-market (one per
// over) shares the same generic marketName ("oddeven") with no other
// distinguishing key, so a marketName-fallback match collapses them all
// onto a single entry instead of each over's own count.
const getOddEvenBetCount = (index: RunnerExposureIndex | undefined, marketId?: string): number => {
  if (!marketId) return 0;

  const oddCount = getRunnerExposure(index, marketId, `${marketId}_ODD`, {
    strictMarketMatch: true,
  })?.betCount;
  const evenCount = getRunnerExposure(index, marketId, `${marketId}_EVEN`, {
    strictMarketMatch: true,
  })?.betCount;

  return (oddCount ?? 0) + (evenCount ?? 0);
};

export interface SessionMarket {
  marketId?: string;
  marketName?: string;
  gameType?: string;
  marketCategory?: string;
  marketStatus?: string;
  sortPriority?: number;
  min?: number | string | null;
  max?: number | string | null;
  betCount?: number;
  runners: Runner[];
}

export interface SessionMarketGroup {
  categoryName: string;
  markets: SessionMarket[];
}

// Displays exactly what the customer-facing catalogue API returns for an
// event: market name, runners and odds, plus each runner's exposure from
// /exposure/risk-manager. No book, no bet placement.
export function useEventCatalog(eventId: number) {
  // Only `isLoading` (true before the first response ever arrives) should
  // gate the full-page spinner. `isFetching` also flips true on every
  // background poll refetch — using it here would blank the whole market
  // list out every few seconds while live odds refresh.
  const { data, isLoading } = useGetAnalysisEventCatalogueQuery(
    { eventId },
    { skip: !eventId, pollingInterval: 2000 }
  );

  const { data: riskManagerData } = useGetAnalysisRiskExposureQuery(
    { eventId },
    { skip: !eventId, pollingInterval: 2000 }
  );

  const exposureIndex = useMemo(
    () => buildRunnerExposureIndex(riskManagerData?.events ?? []),
    [riskManagerData]
  );

  const marketExposureIndex = useMemo(
    () => buildMarketExposureIndex(riskManagerData?.events ?? []),
    [riskManagerData]
  );

  const catalogue: Record<string, any> = data?.catalogue ?? {};
  const eventName: string | undefined = catalogue.eventName;
  const inplay: boolean = Boolean(catalogue.inplay);

  const normalMarkets: NormalMarket[] = useMemo(() => {
    const markets: Record<string, any[]> = data?.catalogue?.markets ?? {};
    const allMarkets = getOrderedMarkets(markets, CATALOG_MARKET_TYPES);
    return allMarkets.map((m) => ({
      marketId: m.marketId,
      marketName: m.marketName,
      marketStatus: m.status,
      min: m.minBetAmount,
      max: m.maxBetAmount,
      betCount: getMarketBetCount(marketExposureIndex, m.marketId, m.marketName) ?? 0,
      runners: withFullOddsLadder(formatRunners(m), m.marketName).map((r) => ({
        ...r,
        exposure: getRunnerExposure(exposureIndex, m.marketId, r.selectionId, {
          marketName: m.marketName,
          strictMarketMatch: true,
        })?.uplinePl,
      })),
    }));
  }, [data, exposureIndex, marketExposureIndex]);

  const sessionMarketGroups: SessionMarketGroup[] = useMemo(() => {
    const fancyMarkets: Record<string, any[]> = data?.catalogue?.fancyMarkets ?? {};
    return Object.entries(fancyMarkets).map(([categoryName, groupMarkets]) => ({
      categoryName,
      markets: [...(groupMarkets ?? [])]
        .sort((a, b) => (a.sortPriority ?? 0) - (b.sortPriority ?? 0))
        .map((m) => ({
          marketId: m.marketId,
          marketName: m.marketName,
          gameType: m.gameType,
          marketCategory: m.marketCategory,
          marketStatus: m.marketStatus,
          sortPriority: m.sortPriority,
          min: m.minBetAmount,
          max: m.maxBetAmount,
          betCount:
            m.gameType?.toLowerCase() === 'oddeven'
              ? getOddEvenBetCount(exposureIndex, m.marketId)
              : (getMarketBetCount(marketExposureIndex, m.marketId, m.marketName) ?? 0),
          runners: (m.gameType?.toLowerCase() === 'session'
            ? formatBestPriceRunners(m)
            : formatRunners(m)
          ).map((r) => ({
            ...r,
            exposure:
              m.gameType?.toLowerCase() === 'oddeven'
                ? undefined
                : getRunnerExposure(exposureIndex, m.marketId, r.selectionId, {
                    marketName: m.marketName,
                    strictMarketMatch: true,
                  })?.uplinePl,
            oddEvenExposure:
              m.gameType?.toLowerCase() === 'oddeven'
                ? getOddEvenExposure(exposureIndex, m.marketId)
                : undefined,
            // Only "session"/"fancy1" fancy markets show a per-runner bet
            // count — other fancy types (oddeven, etc.) don't ask for it.
            betCount: ['session', 'fancy1'].includes(m.gameType?.toLowerCase() ?? '')
              ? getRunnerExposure(exposureIndex, m.marketId, r.selectionId, {
                  marketName: m.marketName,
                  strictMarketMatch: true,
                })?.betCount
              : undefined,
          })),
        })),
    }));
  }, [data, exposureIndex, marketExposureIndex]);

  const marketsCount = normalMarkets.length;
  const sessionMarketsCount = sessionMarketGroups.reduce(
    (count, group) => count + group.markets.length,
    0
  );

  return {
    isLoading,
    eventName,
    inplay,
    normalMarkets,
    sessionMarketGroups,
    marketsCount,
    sessionMarketsCount,
  };
}
