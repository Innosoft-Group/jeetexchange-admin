import { useEffect, useMemo, useRef, useState } from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { useGetPlbyMarketQuery } from '@/store/api/reportsApi';
import { MarketProfitLossItem } from '@/types';
import { formatNumberWithCommas, getProfitLossClass } from '@/utils';

export const useEventMarket = (
  id: string,
  setActiveModal: (modal: string | null) => void,
  setSelectedMarket: (market: any) => void
) => {
  const [page, setPage] = useState(1);
  const [list, setList] = useState<MarketProfitLossItem[]>([]);
  const [hasMore, setHasMore] = useState(true);

  const observerRef = useRef<HTMLDivElement | null>(null);

  const { data, isLoading, isFetching, isError } = useGetPlbyMarketQuery(
    { id, page, limit: 20 },
    { skip: !id }
  );

  /* Reset on id change */
  useEffect(() => {
    setPage(1);
    setList([]);
    setHasMore(true);
  }, [id]);

  /* Append data */
  useEffect(() => {
    if (!data?.marketProfitLoss) return;

    setList((prev) => (page === 1 ? data.marketProfitLoss : [...prev, ...data.marketProfitLoss]));

    if (data.marketProfitLoss.length < 20) {
      setHasMore(false);
    }
  }, [data, page]);

  /* Infinite scroll */
  useEffect(() => {
    if (!hasMore || isFetching || isError) return;

    const node = observerRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        setPage((p) => p + 1);
      }
    });

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, isFetching, isError]);

  const columns = useMemo<ColumnDef<MarketProfitLossItem>[]>(
    () => [
      {
         accessorKey: 'sno',
        header: 'S.No',
        meta: { align: 'center' },
        cell: ({ row }) => <span className="flex-center">{row.index + 1}</span>,
      },
      {
         accessorKey: 'market',
        header: 'Market Name',
        cell: ({ row }) => {
          const { marketName, marketId, sport } = row.original;

          return (
            <span
              onClick={() => {
                setActiveModal('bet-list');
                setSelectedMarket({ id: marketId, sport, eventname: sport });
              }}
              className="text-blue underline cursor-pointer"
            >
              {marketName}
            </span>
          );
        },
      },
      {
        header: 'Stake',
        meta: { align: 'center' },
        cell: ({ row }) => (
          <span className="flex-center">{formatNumberWithCommas(row.original.totalStake)}</span>
        ),
      },
      {
        header: 'Player P/L',
        meta: { align: 'center' },
        cell: ({ row }) => {
          const pl = Number(row.original.totalProfitLoss);
          return (
            <span className={`flex-center ${getProfitLossClass(pl)}`}>
              {formatNumberWithCommas(pl)}
            </span>
          );
        },
      },
      {
        header: 'Downline P/L',
        meta: { align: 'center' },
        cell: ({ row }) => {
          const value = Number(row.original.downlineProfitLoss ?? 0);
          return (
            <span className={`flex-center ${getProfitLossClass(value)}`}>
              {formatNumberWithCommas(value)}
            </span>
          );
        },
      },
      {
        header: 'Upline P/L',
        meta: { align: 'center' },
        cell: ({ row }) => {
          const value = Number(row.original.uplineProfitLoss ?? 0);
          return (
            <span className={`flex-center ${getProfitLossClass(value)}`}>
              {formatNumberWithCommas(value)}
            </span>
          );
        },
      },
    ],
    [setActiveModal, setSelectedMarket]
  );

  return {
    page,
    list,
    columns,
    observerRef,
    hasMore,
    isLoading,
    isFetching,
  };
};
