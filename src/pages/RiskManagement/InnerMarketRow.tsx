import OddButton from '@/components/common/oddsButton';
import { Market, Runner } from '@/types';
import React, { useMemo, useState } from 'react';
import { MarketType } from './MarketPanel';
import { useGetBooksetCalcQuery } from '@/store/api/riskApi';
import { Modal } from '@/components/common/Modal';
import { X } from 'lucide-react';
import BookListModal from './BookSetModal';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';

interface InnerMarketRowProps {
  marketData: Market;
  runnersData: Runner;
  oddsClassName?: string;
  reverseOddsOrder?: boolean;
  marketCategory: MarketType;
  eventId?: number;
  marketExternalId?: string;
}

const InnerMarketRow: React.FC<InnerMarketRowProps> = ({
  marketData,
  runnersData,
  oddsClassName = 'justify-center',
  reverseOddsOrder = false,
  marketCategory,
  eventId,
  marketExternalId,
}) => {
  const { runnerName, status = '', back = [], lay = [], selectionId } = runnersData;
  const [openBookModal, setOpenBookModal] = useState(false);
  const userPath = useSelector((state: RootState) => state.user.data?.upline);

  const { data: booksetCalculation, refetch } = useGetBooksetCalcQuery({
    eventId: Number(eventId),
    marketExtenralId: String(marketExternalId),
    userpath: Number(userPath),
  });

  const exposureFromBookset = useMemo(() => {
    if (!booksetCalculation || !marketData.marketId || !selectionId) return 0;

    const m = booksetCalculation.find(
      (x: any) => String(x.marketExternalId) === String(marketData.marketId)
    );
    if (!m) return 0;

    const sel = m.selections.find((s: any) => String(s.selectionId) === String(selectionId));
    return sel?.exposure ?? 0;
  }, [booksetCalculation, marketData.marketId, selectionId]);

  const visibleBack = back;
  const visibleLay = lay;
  const renderOdds = useMemo(() => {
    return reverseOddsOrder
      ? [
          { type: 'lay' as const, items: visibleLay },
          { type: 'back' as const, items: visibleBack },
        ]
      : [
          { type: 'back' as const, items: visibleBack },
          { type: 'lay' as const, items: visibleLay },
        ];
  }, [reverseOddsOrder, visibleBack, visibleLay]);
  const totalOdds = visibleBack.length + visibleLay.length;

  if (!runnersData) return null;
  return (
    <>
      <div className="border-green mx-2 my-1.5 bg-green/5 rounded-lg py-1 px-2">
        <div className="flex flex-col gap-1">
          {/* Mobile Layout */}
          <div className="lg:hidden">
            {/* Row 1: Runner Name (left) + Exposure/Book (right) */}
            <div className="flex flex-row items-center justify-between">
              <div title={runnerName} className="text-[11px] capitalize break-words pr-2 flex-1">
                {marketCategory === 'PREMIUM' && (
                  <span className="text-blue pr-1">
                    {marketData?.marketName} {`>`}
                  </span>
                )}
                {runnerName}
              </div>

              {/* Exposure */}
              {marketCategory !== 'FANCY' && exposureFromBookset ? (
                <div
                  className={`
            rounded px-2 py-0.5
            text-[10px]
            font-normal
            shrink-0
            flex items-center
            ${exposureFromBookset < 0 ? 'text-red-500' : 'text-green2'}
          `}
                >
                  {exposureFromBookset.toFixed(2)}
                </div>
              ) : null}

              {/* Fancy Book Button */}
              {marketCategory === 'FANCY' && (
                <button
                  onClick={() => setOpenBookModal(true)}
                  disabled={exposureFromBookset === 0}
                  className="
            bg-login-gradient text-white
            disabled:opacity-30
            rounded-full
            px-3 py-1
            text-[10px]
            shadow-xl
            font-semibold
            shrink-0
          "
                >
                  Book
                </button>
              )}
            </div>

            {/* Row 2: Odds Buttons - RIGHT aligned */}
            <div className={`w-full overflow-x-auto scrollbar-hide ${oddsClassName}`}>
              <div className="flex items-center justify-end gap-1 min-w-max ml-auto">
                {renderOdds.map(({ type, items }) =>
                  (items ?? []).map((odd, index) => (
                    <div key={`${type}-${index}`} className="shrink-0">
                      <OddButton
                        runnersData={runnersData}
                        marketId={marketData?.marketId}
                        oddsCount={totalOdds}
                        price={odd.price}
                        size={odd.size}
                        type={type}
                        disabled={!odd.price}
                        position={type === 'back' ? items.length - index : index + 1}
                      />
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Desktop Layout - Original unchanged */}
          <div className="hidden lg:flex lg:flex-row lg:items-center lg:justify-between items-end">
            <div title={runnerName} className="text-[11px] sm:text-xs capitalize break-words pr-2">
              {marketCategory === 'PREMIUM' && (
                <span className="text-blue pr-1 sm:pr-2">
                  {marketData?.marketName} {`>`}
                </span>
              )}
              {runnerName}
            </div>

            <div className={`w-auto overflow-x-auto scrollbar-hide ${oddsClassName}`}>
              <div className="relative flex items-center justify-start gap-2 min-w-max">
                {marketCategory !== 'FANCY' && exposureFromBookset ? (
                  <div
                    className={`
              rounded px-2 py-0.5
              text-xs
              font-normal
              shrink-0
              flex items-center
              ${exposureFromBookset < 0 ? 'text-red-500' : 'text-green2'}
            `}
                  >
                    {exposureFromBookset.toFixed(2)}
                  </div>
                ) : null}

                {marketCategory === 'FANCY' && (
                  <button
                    onClick={() => setOpenBookModal(true)}
                    disabled={exposureFromBookset === 0}
                    className="
              bg-login-gradient text-white
              disabled:opacity-30
              rounded-full
              px-3 py-1
              text-[10px]
              shadow-xl
              font-semibold
              shrink-0
            "
                  >
                    Book
                  </button>
                )}

                <div className="flex items-center gap-1 sm:gap-2 min-w-max">
                  {renderOdds.map(({ type, items }) =>
                    (items ?? []).map((odd, index) => (
                      <div key={`${type}-${index}`} className="shrink-0">
                        <OddButton
                          runnersData={runnersData}
                          marketId={marketData?.marketId}
                          oddsCount={totalOdds}
                          price={odd.price}
                          size={odd.size}
                          type={type}
                          disabled={!odd.price}
                          position={type === 'back' ? items.length - index : index + 1}
                        />
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Modal
        open={openBookModal}
        onOpenChange={() => setOpenBookModal(false)}
        title={`Book List - ${runnerName}`}
        closeBtn={<X />}
      >
        <BookListModal
          selectionId={selectionId}
          eventId={eventId}
          marketId={marketData?.marketId}
        />
      </Modal>
    </>
  );
};

export default InnerMarketRow;
