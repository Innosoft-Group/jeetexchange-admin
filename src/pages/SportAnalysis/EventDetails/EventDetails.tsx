import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ChevronDown } from 'lucide-react';
import { Runner } from '../types';
import Text from '@/utils/responsiveText';
import LoaderSpinner from '@/components/ui/LoaderSpinner';
import { useEventCatalog } from './useEventCatalog';
import MarketPanel from './components/MarketPanel';
import InnerMarketRow from './components/InnerMarketRow';
import LiveScoreSection from './components/LiveScoreSection';
import LiveTvPanel from './components/LiveTvPanel';
import MatchedBetsSection from '../components/MatchedBetsSection';
import MarketHeaderActions from '../components/MarketHeaderActions';
import { getFancyMarketDisplayConfig } from './fancyMarketConfig';
import { ladderDepthClass } from '../components/oddsLadder';

// Session/fancy1/oddeven fancy markets mint a fresh marketId per runner
// (each ball/over gets its own), so there's no single stable id to lock
// against. Lock by the fixed gameType string instead — it's the same
// "session"/"fancy1"/"oddeven" value across every runner in the group.
const MARKET_NAME_AS_ID_GAME_TYPES = ['session', 'fancy1', 'oddeven'];

const EventDetails = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();
  const {
    isLoading,
    eventName,
    inplay,
    normalMarkets,
    sessionMarketGroups,
    marketsCount,
    sessionMarketsCount,
  } = useEventCatalog(Number(eventId));

  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const toggleGroup = (categoryName: string) =>
    setCollapsedGroups((prev) => ({ ...prev, [categoryName]: !prev[categoryName] }));

  const hasNoMarkets = !isLoading && marketsCount === 0 && sessionMarketsCount === 0;

  return (
    <div className="">
      <div className="flex gap-3">
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex items-center gap-2 rounded-lg border border-green3 bg-tableHead px-3 py-2">
            <button
              type="button"
              onClick={() => navigate(-1)}
              aria-label="Back"
              className="shrink-0 text-white"
            >
              <ArrowLeft size={18} />
            </button>
            <h2 className="min-w-0 truncate text-sm font-semibold text-white">
              {eventName ?? 'Event Details'}
            </h2>
          </div>

          <div className="xl:hidden">{eventId && <LiveTvPanel eventId={Number(eventId)} />}</div>

          {eventId && <LiveScoreSection eventId={Number(eventId)} inplay={inplay} />}

          <div className="overflow-hidden rounded-lg border border-green3 bg-white">
            {isLoading ? (
              <div className="flex items-center justify-center py-16">
                <LoaderSpinner />
              </div>
            ) : hasNoMarkets ? (
              <div className="py-10 text-center">
                <Text min={16} max={20} as="h3" className="font-semibold text-gray">
                  No markets available.
                </Text>
              </div>
            ) : (
              <div className="divide-y divide-green3/40">
                {normalMarkets.map((market, idx) => (
                  <MarketPanel
                    key={market.marketId ?? idx}
                    eventId={Number(eventId)}
                    market={market}
                  />
                ))}

                {sessionMarketGroups.map((group) => {
                  if (!group.markets.length) return null;
                  const isExpanded = !collapsedGroups[group.categoryName];
                  const gameType = group.markets[0]?.gameType?.toLowerCase();
                  const displayConfig = getFancyMarketDisplayConfig(group.markets[0]?.gameType);
                  const reverseOddsOrder = gameType !== 'oddeven';
                  const isMarketNameAsIdGameType =
                    !!gameType && MARKET_NAME_AS_ID_GAME_TYPES.includes(gameType);
                  const betLockMarketId = isMarketNameAsIdGameType
                    ? group.markets[0]?.marketName
                    : group.markets[0]?.marketId;
                  const isOpposingPair =
                    displayConfig.sides.some((side) => side.side === 'back') &&
                    displayConfig.sides.some((side) => side.side === 'lay');
                  const firstSideConfig = displayConfig.sides.find(
                    (side) => side.side === (reverseOddsOrder ? 'lay' : 'back')
                  );
                  const secondSideConfig = displayConfig.sides.find(
                    (side) => side.side === (reverseOddsOrder ? 'back' : 'lay')
                  );
                  // Oddeven markets mint a fresh marketId per over, so each
                  // row's betCount only covers that one over — sum them for
                  // the category total. Every other fancy type (session,
                  // fancy1, cricketcasino, ...) shares one marketId across
                  // all its rows, so any row's betCount is already the
                  // marketName-matched total for the whole group.
                  const headerBetCount =
                    gameType === 'oddeven'
                      ? group.markets.reduce((sum, market) => sum + (market.betCount ?? 0), 0)
                      : (group.markets[0]?.betCount ?? 0);

                  return (
                    <div key={group.categoryName}>
                      <div
                        style={{ background: 'linear-gradient(#fec733, #fbac40)' }}
                        className="flex h-[30px] items-center justify-between gap-2 px-2"
                      >
                        <button
                          type="button"
                          onClick={() => toggleGroup(group.categoryName)}
                          className="min-w-0 flex-1 truncate text-left text-[12px] font-bold uppercase text-black md:text-[14px]"
                        >
                          {group.categoryName}
                        </button>
                        <div className="flex shrink-0 items-center gap-2">
                          <MarketHeaderActions
                            eventId={Number(eventId)}
                            marketId={betLockMarketId}
                            marketName={group.categoryName}
                            betCount={headerBetCount}
                            showBook={!isMarketNameAsIdGameType}
                          />
                          <button
                            type="button"
                            onClick={() => toggleGroup(group.categoryName)}
                            aria-label={isExpanded ? 'Collapse market' : 'Expand market'}
                            className="text-black"
                          >
                            <ChevronDown
                              size={16}
                              className={`transition-transform duration-200 ${
                                isExpanded ? '' : '-rotate-90'
                              }`}
                            />
                          </button>
                        </div>
                      </div>

                      {isExpanded && displayConfig.sides.length > 1 && (
                        <div className="flex items-center justify-end gap-0.5 border-b border-[#D9D9D9] bg-white px-2 py-1">
                          {isOpposingPair && firstSideConfig && secondSideConfig ? (
                            <>
                              {[0, 1, 2].map((i) => (
                                <span
                                  key={`first-${i}`}
                                  className={`w-[65px] rounded-t-[5px] text-center text-[10px] font-medium ${ladderDepthClass(3 - i)}`}
                                  style={
                                    i === 2
                                      ? {
                                          backgroundColor:
                                            (firstSideConfig.color ?? firstSideConfig.side) ===
                                            'lay'
                                              ? '#FAA9BA'
                                              : '#72BBEF',
                                        }
                                      : undefined
                                  }
                                >
                                  {i === 2 ? firstSideConfig.label : ''}
                                </span>
                              ))}
                              {[0, 1, 2].map((i) => (
                                <span
                                  key={`second-${i}`}
                                  className={`w-[65px] rounded-t-[5px] text-center text-[10px] font-medium ${ladderDepthClass(i + 1)}`}
                                  style={
                                    i === 0
                                      ? {
                                          backgroundColor:
                                            (secondSideConfig.color ?? secondSideConfig.side) ===
                                            'lay'
                                              ? '#FAA9BA'
                                              : '#72BBEF',
                                        }
                                      : undefined
                                  }
                                >
                                  {i === 0 ? secondSideConfig.label : ''}
                                </span>
                              ))}
                            </>
                          ) : (
                            displayConfig.sides.map((side) => (
                              <span
                                key={side.label}
                                className="w-[65px] rounded-t-[5px] text-center text-[10px] font-medium"
                                style={{
                                  backgroundColor:
                                    (side.color ?? side.side) === 'lay' ? '#FAA9BA' : '#72BBEF',
                                }}
                              >
                                {side.label}
                              </span>
                            ))
                          )}
                        </div>
                      )}

                      {isExpanded &&
                        group.markets.map((market, idx) => (
                          <InnerMarketRow
                            key={market.marketId ?? idx}
                            runner={market.runners?.[0] ?? ({ back: [], lay: [] } as Runner)}
                            marketStatus={market.marketStatus}
                            showBook={
                              market.marketCategory?.toLowerCase() === 'normal' &&
                              market.gameType?.toLowerCase() === 'session'
                            }
                            eventId={Number(eventId)}
                            marketId={market.marketId}
                            reverseOddsOrder={market.gameType?.toLowerCase() !== 'oddeven'}
                            forceBackColor={market.gameType?.toLowerCase() === 'oddeven'}
                            min={market.min}
                            max={market.max}
                          />
                        ))}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right-hand rail matching the customer site's betting sidebar width. */}
        <div className="hidden w-[400px] shrink-0 space-y-2 xl:block">
          {eventId && <LiveTvPanel eventId={Number(eventId)} />}
          {eventId && <MatchedBetsSection eventId={Number(eventId)} marketName={eventName} />}
        </div>
      </div>

      <div className="mt-2 xl:hidden">
        {eventId && <MatchedBetsSection eventId={Number(eventId)} marketName={eventName} />}
      </div>
    </div>
  );
};

export default EventDetails;
