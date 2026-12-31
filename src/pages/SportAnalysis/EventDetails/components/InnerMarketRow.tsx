import { useState } from 'react';
import { X } from 'lucide-react';
import { Runner } from '../../types';
import { valueFormatter } from '@/utils';
import { Modal } from '@/components/common/Modal';
import BookListModal from '../../components/BookSetModal';
import { buildLadderSlots, ladderDepthClass, type LadderSlot } from '../../components/oddsLadder';
import InnerOddButton from './InnerOddButton';

interface InnerMarketRowProps {
  runner: Runner;
  marketStatus?: string;
  // Fancy rows pass these to enable the Book (fancy position P/L) modal.
  showBook?: boolean;
  eventId?: number;
  marketId?: string;
  reverseOddsOrder?: boolean;
  // Odd/even markets read Even's odds from the lay array but should still
  // display it with the back (blue) shading, not the lay (pink) one.
  forceBackColor?: boolean;
  min?: number | string | null;
  max?: number | string | null;
}

const ALLOWED_STATUS = ['active', 'open', ''];

const InnerMarketRow = ({
  runner,
  marketStatus,
  showBook = false,
  eventId,
  marketId,
  reverseOddsOrder = false,
  forceBackColor = false,
  min,
  max,
}: InnerMarketRowProps) => {
  const {
    runnerName,
    status = '',
    back = [],
    lay = [],
    exposure,
    oddEvenExposure,
    betCount,
    selectionId,
  } = runner ?? {};
  const [openBookModal, setOpenBookModal] = useState(false);

  const runnerStatus = status?.toLowerCase?.() ?? '';
  const normalizedMarketStatus = marketStatus?.toLowerCase?.() ?? '';
  const blockedStatus = !ALLOWED_STATUS.includes(runnerStatus)
    ? runnerStatus
    : !ALLOWED_STATUS.includes(normalizedMarketStatus)
      ? normalizedMarketStatus
      : null;

  const firstType: 'back' | 'lay' = reverseOddsOrder ? 'lay' : 'back';
  const secondType: 'back' | 'lay' = reverseOddsOrder ? 'back' : 'lay';
  const firstSlots = buildLadderSlots(firstType === 'back' ? back : lay, 'desc');
  const secondSlots = buildLadderSlots(secondType === 'back' ? back : lay, 'asc');

  // Missing depth levels are always the outer slots (first side is built
  // outer-to-inner, second inner-to-outer), so priced cells are contiguous.
  const leadingSpacers = firstSlots.filter((slot) => !slot.odd);
  const trailingSpacers = secondSlots.filter((slot) => !slot.odd);
  const pricedSlots = [
    ...firstSlots.filter((slot) => slot.odd).map((slot) => ({ slot, type: firstType })),
    ...secondSlots.filter((slot) => slot.odd).map((slot) => ({ slot, type: secondType })),
  ];

  const renderSpacer = (slot: LadderSlot, side: 'first' | 'second') => (
    <div
      key={`${side}-empty-${slot.position}`}
      className={`h-10 w-[65px] shrink-0 ${ladderDepthClass(slot.position)}`}
    />
  );

  return (
    <>
      <div className="border-b border-green3/30 px-2 py-1 last:border-b-0">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p
              title={runnerName}
              className="truncate text-[12px] font-semibold capitalize text-textcolor md:text-[14px]"
            >
              {runnerName}
            </p>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5">
              {(min || max) && (
                <p className="text-[10px] font-semibold text-grayish-blue">
                  Min: {min ? valueFormatter.format(Number(min)) : '-'} &middot; Max:{' '}
                  {max ? valueFormatter.format(Number(max)) : '-'}
                </p>
              )}
              {showBook && (
                <button
                  type="button"
                  onClick={() => setOpenBookModal(true)}
                  disabled={!exposure}
                  className="shrink-0 rounded-full bg-login-gradient px-3 py-1 text-[10px] font-semibold text-white shadow-xl disabled:opacity-30"
                >
                  Book
                </button>
              )}
              {exposure ? (
                <p
                  className={`text-[12px] font-semibold ${exposure < 0 ? 'text-green2' : 'text-red-500'}`}
                >
                  {(-exposure).toFixed(2)}
                </p>
              ) : null}
              {oddEvenExposure &&
                (['odd', 'even'] as const).map((side) => {
                  const value = oddEvenExposure[side];
                  if (!value) return null;
                  return (
                    <p
                      key={side}
                      className={`text-[12px] font-semibold ${value < 0 ? 'text-green2' : 'text-red-500'}`}
                    >
                      <span className="capitalize">{side}</span>: {(-value).toFixed(2)}
                    </p>
                  );
                })}
              {betCount !== undefined && (
                <span className="whitespace-nowrap rounded-full bg-black px-2 py-1 text-[10px] font-bold text-white shadow-sm">
                  {betCount} bets
                </span>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center justify-end gap-0.5">
            {leadingSpacers.map((slot) => renderSpacer(slot, 'first'))}
            {/* Blocked overlay covers only the priced cells, like the customer site. */}
            <div className="relative flex items-center gap-0.5">
              {pricedSlots.map(({ slot, type }, i) => (
                <InnerOddButton
                  key={`${type}-${slot.position}-${i}`}
                  type={forceBackColor ? 'back' : type}
                  price={slot.odd?.price}
                  size={slot.odd?.size}
                  position={slot.position}
                  disabled={!slot.odd?.price}
                />
              ))}

              {blockedStatus && (
                <div className="absolute inset-0 flex items-center justify-center rounded-[8px] bg-black/60 text-[10px] font-semibold capitalize text-[#FF6464]">
                  {blockedStatus}
                </div>
              )}
            </div>
            {trailingSpacers.map((slot) => renderSpacer(slot, 'second'))}
          </div>
        </div>
      </div>
      {showBook && (
        <Modal
          open={openBookModal}
          onOpenChange={() => setOpenBookModal(false)}
          title={`Book List - ${runnerName}`}
          style="max-w-[95vw] sm:max-w-md"
          closeBtn={<X />}
        >
          <BookListModal selectionId={selectionId} eventId={eventId} marketId={marketId} />
        </Modal>
      )}
    </>
  );
};

export default InnerMarketRow;
