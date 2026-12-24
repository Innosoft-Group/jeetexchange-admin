import { useState } from 'react';
import { BookOpen, Unlock, X } from 'lucide-react';
import { Modal } from '@/components/common/Modal';
import UserBookModal from './UserBookModal';
import { useGetAnalysisDownlineBetsQuery } from '../api/sportAnalysisApi';
import BetLockModal from './BetLockModal';

interface MarketHeaderActionsProps {
  eventId: number;
  marketId?: string;
  marketName?: string;
  // Bet count for this market, sourced from /exposure/risk-manager (already
  // polled by useEventCatalog). Omit it (races, which don't use that
  // endpoint) to fall back to a dedicated per-market query below.
  betCount?: number;
  showBetCount?: boolean;
  // Hides the header-level Book button (e.g. session/fancy1/oddeven fancy
  // groups, which have their own per-row Book instead).
  showBook?: boolean;
}

// "Book" reuses the same per-market downline book breakdown already used
// elsewhere in Risk Management. "Bet Lock" opens a per-user lock picker
// scoped to this event/market.
const MarketHeaderActions = ({
  eventId,
  marketId,
  marketName,
  betCount,
  showBetCount = true,
  showBook = true,
}: MarketHeaderActionsProps) => {
  const [openBook, setOpenBook] = useState(false);
  const [showBetLock, setShowBetLock] = useState(false);

  const { data } = useGetAnalysisDownlineBetsQuery(
    { eventId, marketId, page: 1, limit: 1 },
    { skip: !eventId || !marketId || betCount !== undefined || !showBetCount }
  );
  const resolvedBetCount = betCount ?? data?.pagination?.totalItems ?? 0;

  return (
    <>
      <div className="flex items-center gap-1 sm:gap-1.5">
        {showBetCount && (
          <span className="whitespace-nowrap rounded-full bg-black px-2 py-1 text-[10px] font-bold text-white shadow-sm">
            {resolvedBetCount} bets
          </span>
        )}

        {showBook && (
          <button
            type="button"
            onClick={() => setOpenBook(true)}
            aria-label="Book"
            title="Book"
            className="flex items-center gap-1 whitespace-nowrap rounded bg-blue px-2 py-1 text-[10px] font-bold text-white shadow-sm transition-colors hover:bg-blue/80"
          >
            <BookOpen size={12} /> <span className="hidden sm:inline">Book</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => setShowBetLock(true)}
          aria-label="Bet Lock"
          title="Bet Lock"
          className="flex items-center gap-1 whitespace-nowrap rounded bg-green2 px-2 py-1 text-[10px] font-bold text-white shadow-sm transition-colors hover:bg-green2/80"
        >
          <Unlock size={12} /> <span className="hidden sm:inline">Bet Lock</span>
        </button>
      </div>

      {openBook && (
        <Modal
          open={openBook}
          onOpenChange={() => setOpenBook(false)}
          title={`Book - ${marketName ?? ''}`}
          closeBtn={<X />}
          style="max-w-[90dvw]"
        >
          <UserBookModal
            stateData={{ eventId, marketExternalId: marketId, market: marketName ?? '' }}
          />
        </Modal>
      )}

      {showBetLock && (
        <Modal
          open={showBetLock}
          onOpenChange={() => setShowBetLock(false)}
          title={`Bet Lock - ${marketName ?? ''}`}
          closeBtn={<X />}
          style="max-w-[600px]"
        >
          <BetLockModal
            eventId={eventId}
            marketId={marketId}
            marketName={marketName}
            onClose={() => setShowBetLock(false)}
          />
        </Modal>
      )}
    </>
  );
};

export default MarketHeaderActions;
