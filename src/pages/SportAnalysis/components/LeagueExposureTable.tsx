import Text from '@/utils/responsiveText';
import LoaderSpinner from '@/components/ui/LoaderSpinner';
import { CompetitionExposure, SportKey } from '../types';
import { EXPOSURE_GRID_COLS, sumExposureTotals } from '../utils';
import EventExposureTable from './EventExposureTable';
import ExposureRow from './ExposureRow';

interface LeagueExposureTableProps {
  leagues: CompetitionExposure[];
  isLoading: boolean;
  canExpand: boolean;
  sport: SportKey;
}

const LeagueExposureTable = ({
  leagues,
  isLoading,
  canExpand,
  sport,
}: LeagueExposureTableProps) => {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <LoaderSpinner />
      </div>
    );
  }

  if (!leagues.length) {
    return (
      <div className="py-10 text-center border border-green3/60 rounded-md">
        <img src="/images/empty.png" className="mx-auto h-32" />
        <Text min={16} max={20} as="h3" className="font-semibold text-gray">
          No events available.
        </Text>
      </div>
    );
  }

  return (
    <div className="border border-green3 rounded-md overflow-hidden bg-white">
      <div
        className={`hidden sm:grid ${EXPOSURE_GRID_COLS} border-b border-green3 bg-tableHead text-white text-[11px] font-semibold uppercase tracking-wide`}
      >
        <div className="border-r border-white/20 px-3 py-2">League / Event / Market</div>
        <div className="border-r border-white/20 px-2 py-2 text-center">Count</div>
        <div className="border-r border-white/20 px-2 py-2 text-right">Bet Amount</div>
        <div className="border-r border-white/20 px-2 py-2 text-right">Exposure</div>
        <div className="border-r border-white/20 px-2 py-2 text-right">Max Profit</div>
        <div className="px-1 py-2" />
      </div>

      {leagues.map((league, index) => {
        const { totalBetAmount, exposure, maxProfit } = sumExposureTotals(league.events);
        return (
          <div key={league.competitionId} className={index !== 0 ? 'border-t-2 border-green3' : ''}>
            <ExposureRow
              className="border-b border-green3 bg-green/15"
              borderClass="border-green3/50"
              indentClass="pl-3"
              cellPadClass="py-2"
              weightClass="font-medium"
              name={
                <span className="text-sm font-bold tracking-tight text-textcolor">
                  {league.competitionName}
                </span>
              }
              count={league.events.length}
              betAmount={totalBetAmount}
              exposure={exposure}
              maxProfit={maxProfit}
            />

            <EventExposureTable events={league.events} canExpand={canExpand} sport={sport} />
          </div>
        );
      })}
    </div>
  );
};

export default LeagueExposureTable;
