import { useGetLiveGamesQuery } from '@/store/api/dashboardApi';
import { useRef, useState } from 'react';
import Dropdown from './Dropdown';
import { reactIcons } from '@/utils/icons';
import { formatNumberWithCommas } from '@/utils';
export interface PriceSize {
  price: number;
  size: number;
}
export interface Runner {
  handicap: number;
  selectionId: string | number;
  sortPriority: number;
  runnerName: string;
  status: string;
  back?: PriceSize[];
  lay?: PriceSize[];
  backPrice1?: number;
  backPrice2?: number;
  backPrice3?: number;
  layPrice1?: number;
  layPrice2?: number;
  layPrice3?: number;
  backSize1?: number;
  backSize2?: number;
  backSize3?: number;
  laySize1?: number;
  laySize2?: number;
  laySize3?: number;
}
const InPlay = () => {
  const imagekit = import.meta.env.VITE_IMAGEKIT_URL;
  const scrollRef = useRef<HTMLDivElement>(null);
  const [sportFilter, setSportFilter] = useState<string>('All');

  const { data, isLoading } = useGetLiveGamesQuery(
    { sport: sportFilter === 'All' ? '' : sportFilter },
    { pollingInterval: 60000 }
  );
  const liveGames =
    data?.events?.filter(
      (event) => event?.sport !== 'HorseRacing' && event.sport !== 'GrayHound'
    ) ?? [];

  const scrollLeft = () => {
    scrollRef.current?.scrollBy({ left: -400, behavior: 'smooth' });
  };

  const scrollRight = () => {
    scrollRef.current?.scrollBy({ left: 400, behavior: 'smooth' });
  };

  const getOdds = (runners: Runner[]) => {
    if (!runners || runners.length < 1) return [];

    return [
      {
        left: runners[0]?.backPrice1 ?? '-',
        right: runners[0]?.layPrice1 ?? '-',
      },
      {
        left: runners[2]?.backPrice1 ?? '-',
        right: runners[2]?.layPrice1 ?? '-',
      },
      {
        left: runners[1]?.backPrice1 ?? '-',
        right: runners[1]?.layPrice1 ?? '-',
      },
    ];
  };

  if (isLoading) {
    return <div className="py-4">Loading live games...</div>;
  }

  return (
    <>
      {/* Header */}
      <div className="flex sm:flex-row sm:items-center justify-between gap-3 py-3.5">
        <h2 className="text-lg sm:text-xl font-bold">Live Events</h2>

        <div className="flex items-center justify-between sm:justify-end gap-3">
          {/* Filter */}
          <div className="w-full sm:w-auto">
            <Dropdown
              filterOptions={['All', 'Cricket' /* , 'Soccer', 'Tennis' */]}
              onFilterChange={(filter) => setSportFilter(filter)}
              title="Sport"
            />
          </div>

          {/* Arrows (Desktop only) */}
          <div className="hidden sm:flex gap-1">
            <reactIcons.circleArrow
              size={22}
              color="purple"
              onClick={scrollLeft}
              className="cursor-pointer"
            />
            <reactIcons.circleArrow
              size={22}
              color="purple"
              style={{ transform: 'rotate(180deg)' }}
              onClick={scrollRight}
              className="cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Cards Container */}
      <div
        ref={scrollRef}
        className="flex gap-3 sm:gap-4 overflow-x-auto pb-2 scroll-smooth no-scrollbar snap-x snap-mandatory"
      >
        {Array.isArray(liveGames) && liveGames.length === 0 ? (
          <div className="text-base sm:text-xl font-semibold text-center py-5 w-full text-muted-foreground">
            No bets placed on live events yet.
          </div>
        ) : (
          liveGames.map((item) => {
            const odds = getOdds(item.runners);

            return (
              <div
                key={item.id}
                className="min-w-[85%] sm:min-w-[320px] md:min-w-[380px] 
                         p-3 sm:p-4 border-green3 border rounded-2xl bg-card 
                         snap-start"
              >
                {/* Header */}
                <div className="font-medium text-sm sm:text-[15px] flex flex-col gap-2">
                  <div className="font-semibold text-base sm:text-lg flex justify-between items-center">
                    <span className="truncate">{item.sport}</span>
                    <img
                      src={`${imagekit}/dashboard/live.svg`}
                      alt="live"
                      className="animate-pulse w-8 sm:w-10 shrink-0"
                    />
                  </div>

                  <p className="truncate text-xs sm:text-sm">{item.competition?.name}</p>

                  {/* Runners */}
                  {item.runners.map((runner, idx) => {
                    const exp = item.exposures.find(
                      (exp) => Number(exp.selectionId) === Number(runner.selectionId)
                    );

                    return (
                      <p key={idx} className="flex justify-between text-xs sm:text-sm gap-2">
                        <span className="truncate">{runner.runnerName}</span>

                        <span
                          className={`whitespace-nowrap ${
                            exp?.totalExposure && Number(exp.totalExposure) > 0
                              ? 'text-red-500'
                              : 'text-green2'
                          }`}
                        >
                          {exp && exp.totalExposure
                            ? `(Platform: ${formatNumberWithCommas(
                                Number(exp.totalExposure) * -1
                              )})`
                            : ''}
                        </span>
                      </p>
                    );
                  })}
                </div>

                {/* Odds */}
                <div className="flex gap-2 my-3 sm:my-4">
                  {odds.map((odd, i) => (
                    <div key={i} className="grid grid-cols-2 rounded-md w-full text-xs sm:text-sm">
                      <div className="py-1.5 sm:py-2 bg-odds-red border border-[#FF6D59] text-center font-semibold rounded-l-sm">
                        {odd.left}
                      </div>
                      <div className="py-1.5 sm:py-2 bg-odds-blue border border-[#5096FF] text-center font-semibold rounded-r-sm">
                        {odd.right}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>
    </>
  );
};
export default InPlay;
