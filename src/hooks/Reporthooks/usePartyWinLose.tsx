import { useState, useMemo, useCallback } from 'react';
import { subDays } from 'date-fns';
import { ColumnDef } from '@tanstack/react-table';
import { DateRange } from '@/components/common/DateRangePicker';
import { useDebounce } from '../debounce';
import { useGetPartyWinLoseQuery } from '@/store/api/reportsApi';
import { PartyWinLoseItem } from '@/types';
import { formatNumberWithCommas, getProfitLossClass, getRoleBadge, useRefresh } from '@/utils';
import TooltipTruncate from '@/components/TooltipTruncate';

const renderPl = (value: number) => (
  <span className={`flex-center text-xs ${getProfitLossClass(Number(value))}`}>
    {formatNumberWithCommas(value)}
  </span>
);

export const usePartyWinLose = (userId?: number | string, path?: string) => {
  const today = useMemo(() => new Date(), []);

  /* -------------------- state -------------------- */
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [search, setSearch] = useState<string>('');

  const [appliedRange, setAppliedRange] = useState<DateRange | undefined>({
    from: subDays(today, 6),
    to: today,
  });

  const [selectedRange, setSelectedRange] = useState<DateRange | undefined>({
    from: subDays(today, 6),
    to: today,
  });

  const debouncedSearch = useDebounce(search);

  /* -------------------- helpers -------------------- */
  const resetPage = useCallback((): void => {
    setCurrentPage(1);
  }, []);

  const queryParams = useMemo(
    () => ({
      userId,
      path,
      page: currentPage,
      limit: pageSize,
      searchByUserName: debouncedSearch.trim(),
      fromDate: appliedRange?.from?.toISOString(),
      toDate: appliedRange?.to?.toISOString(),
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    }),
    [userId, path, currentPage, pageSize, debouncedSearch, appliedRange]
  );

  const { data, isLoading, isFetching, refetch } = useGetPartyWinLoseQuery(queryParams);
  const { rotating, handleRefresh } = useRefresh(refetch);

  /* -------------------- derived data -------------------- */
  const partyWinLose: PartyWinLoseItem[] = useMemo(() => data?.downlineUsers ?? [], [data]);
  const totalItems: number = data?.pagination?.totalItems ?? 0;

  const totals = useMemo(
    () =>
      partyWinLose.reduce(
        (acc, item) => {
          acc.sportPts += Number(item.sportPts ?? 0);
          acc.casinoPts += Number(item.casinoPts ?? 0);
          acc.profitLoss += Number(item.profitLoss ?? 0);
          acc.uplinePl += Number(item.uplinePl ?? 0);
          return acc;
        },
        { sportPts: 0, casinoPts: 0, profitLoss: 0, uplinePl: 0 }
      ),
    [partyWinLose]
  );

  /* -------------------- columns -------------------- */
  const partyWinLoseColumns: ColumnDef<PartyWinLoseItem>[] = useMemo(
    () => [
      {
        accessorKey: 'sno',
        header: 'S. No.',
        meta: { align: 'center' },
        cell: ({ row }) => (
          <span className="flex-center">{(currentPage - 1) * pageSize + row.index + 1}</span>
        ),
      },
      {
        accessorKey: 'username',
        header: 'Username',
        cell: ({ row }) => {
          const { username, role } = row.original;
          const { code, bg } = getRoleBadge(role);

          return (
            <div className="text-xs flex-start gap-1">
              <span className={`${bg} text-white rounded w-5 h-5 flex-center`}>{code}</span>
              <TooltipTruncate text={username} maxLength={30} id={`party-wl-${username}`} />
            </div>
          );
        },
      },
      {
        accessorKey: 'partnership',
        header: 'Sport Partnership',
        meta: { align: 'center' },
        cell: ({ row }) => <span className="flex-center text-xs">{row.original.partnership}%</span>,
      },
      {
        accessorKey: 'casinoPartnership',
        header: 'Casino Partnership',
        meta: { align: 'center' },
        cell: ({ row }) => (
          <span className="flex-center text-xs">{row.original.casinoPartnership}%</span>
        ),
      },
      {
        accessorKey: 'sportPts',
        header: 'Sport Pts',
        meta: { align: 'center' },
        cell: ({ row }) => renderPl(row.original.sportPts),
      },
      {
        accessorKey: 'casinoPts',
        header: 'Casino Pts',
        meta: { align: 'center' },
        cell: ({ row }) => renderPl(row.original.casinoPts),
      },
      {
        accessorKey: 'profitLoss',
        header: 'P/L',
        meta: { align: 'center' },
        cell: ({ row }) => renderPl(row.original.profitLoss),
      },
      {
        accessorKey: 'uplinePl',
        header: 'Upline P/L',
        meta: { align: 'center' },
        cell: ({ row }) => renderPl(row.original.uplinePl),
      },
    ],
    [currentPage, pageSize]
  );

  return {
    /* state */
    currentPage,
    pageSize,
    search,
    selectedRange,
    appliedRange,
    rotating,

    /* setters */
    setSearch,
    setCurrentPage,
    setPageSize,
    setSelectedRange,
    setAppliedRange,

    /* data */
    partyWinLose,
    totalItems,
    totals,
    partyWinLoseColumns,

    /* flags */
    isLoading,
    isFetching,

    /* handlers */
    resetPage,
    handleRefresh,
  };
};
