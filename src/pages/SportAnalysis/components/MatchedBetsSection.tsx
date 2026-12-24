import { useState } from 'react';
import { List, X } from 'lucide-react';
import { Modal } from '@/components/common/Modal';
import LoaderSpinner from '@/components/ui/LoaderSpinner';
import useGetBets from '../hooks/useGetBets';
import { formatNumberWithCommas } from '@/utils';
import FullBetListModal from './FullBetListModal';

interface MatchedBetsSectionProps {
  eventId: number;
  marketId?: string;
  marketName?: string;
}

const PREVIEW_ROWS = 5;
const PREVIEW_GRID =
  'grid grid-cols-[minmax(0,1fr)_56px_72px_84px] sm:grid-cols-[minmax(0,1fr)_70px_90px_100px]';

// Same data as RiskDetailsPage's "Matched Bet" + "Full bet list" (useGetBets),
// redone as a bordered grid consistent with the rest of this page instead of
// the old ResponsiveDataTable.
const MatchedBetsSection = ({ eventId, marketId, marketName }: MatchedBetsSectionProps) => {
  const [showFullList, setShowFullList] = useState(false);
  const { bets, isLoading } = useGetBets(eventId, marketId ?? '');
  const previewBets = (bets ?? []).slice(0, PREVIEW_ROWS);

  return (
    <div className="overflow-hidden rounded-lg border border-green3 bg-white">
      <div className="flex items-center justify-between border-b border-green3 bg-tableHead px-3 py-2">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-white">Matched Bets</h3>
        <button
          type="button"
          onClick={() => setShowFullList(true)}
          className="flex shrink-0 items-center gap-1 rounded bg-blue px-2 py-1 text-[10px] font-bold text-white shadow-sm transition-colors hover:bg-blue/80"
        >
          <List size={12} /> Full Bet List
        </button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <LoaderSpinner />
        </div>
      ) : previewBets.length === 0 ? (
        <div className="py-8 text-center text-xs text-grayish-blue">No bets placed yet.</div>
      ) : (
        <div>
          <div
            className={`${PREVIEW_GRID} border-b border-green3/60 bg-green/10 text-[10px] font-semibold uppercase tracking-wide text-grayish-blue`}
          >
            <div className="border-r border-green3/30 px-3 py-1.5">Runner</div>
            <div className="border-r border-green3/30 px-2 py-1.5 text-center">Odds</div>
            <div className="border-r border-green3/30 px-2 py-1.5 text-right">Stake</div>
            <div className="px-2 py-1.5 text-right">Bettor</div>
          </div>
          {previewBets.map((bet) => (
            <div
              key={bet.id}
              className={`${PREVIEW_GRID} border-b border-green3/30 text-xs last:border-b-0`}
            >
              <div className="truncate border-r border-green3/20 px-3 py-1.5">{bet.selection}</div>
              <div
                className={`border-r border-green3/20 px-2 py-1.5 text-center font-semibold tabular-nums ${
                  bet.betOn?.toLowerCase() === 'lay' ? 'text-pink-600' : 'text-blue'
                }`}
              >
                {bet.odds}
              </div>
              <div className="border-r border-green3/20 px-2 py-1.5 text-right tabular-nums">
                {formatNumberWithCommas(bet.stake)}
              </div>
              <div className="truncate px-2 py-1.5 text-right text-grayish-blue">
                {bet.username}
              </div>
            </div>
          ))}
        </div>
      )}

      {showFullList && (
        <Modal
          open={showFullList}
          onOpenChange={() => setShowFullList(false)}
          title={'Full Bet List'}
          closeBtn={<X />}
          style="max-w-[95dvw]"
        >
          <FullBetListModal eventId={eventId} marketId={marketId} />
        </Modal>
      )}
    </div>
  );
};

export default MatchedBetsSection;
