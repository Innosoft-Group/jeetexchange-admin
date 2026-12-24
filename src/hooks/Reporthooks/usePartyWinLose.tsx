import { useState, useMemo, useCallback } from 'react';
import { subDays } from 'date-fns';
import { ColumnDef } from '@tanstack/react-table';
import { DateRange } from '@/components/common/DateRangePicker';
import { useDebounce } from '../debounce';
import { useGetPartyWinLoseByUserQuery, useGetPartyWinLoseQuery } from '@/store/api/reportsApi';
import { PartyWinLoseItem } from '@/types';
import { formatNumberWithCommas, getProfitLossClass, getRoleBadge, useRefresh } from '@/utils';
import TooltipTruncate from '@/components/TooltipTruncate';

const renderPl = (value: number) => (
  <span className={`flex-center text-xs ${getProfitLossClass(Number(value))}`}>
    {formatNumberWithCommas(value)}
  </span>
);

const getPartyWinLoseColumns = (
  currentPage: number,
  pageSize: number,
  onUsernameClick?: (item: PartyWinLoseItem) => void
): ColumnDef<PartyWinLoseItem>[] => [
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
      const isClickable = !!onUsernameClick && role !== 'USER';

      return (
        <div
          className={`text-xs flex-start gap-1 ${isClickable ? 'cursor-pointer text-blue underline' : ''}`}
          onClick={isClickable ? () => onUsernameClick(row.original) : undefined}
        >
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
];

const getTotals = (list: PartyWinLoseItem[]) =>
  list.reduce(
    (acc, item) => {
      acc.sportPts += Number(item.sportPts ?? 0);
      acc.casinoPts += Number(item.casinoPts ?? 0);
      acc.profitLoss += Number(item.profitLoss ?? 0);
      acc.uplinePl += Number(item.uplinePl ?? 0);
      return acc;
    },
    { sportPts: 0, casinoPts: 0, profitLoss: 0, uplinePl: 0 }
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
      searchByUserId: userId,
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

  const totals = useMemo(() => getTotals(partyWinLose), [partyWinLose]);

  /* -------------------- modal -------------------- */
  const [selectedUser, setSelectedUser] = useState<PartyWinLoseItem | null>(null);
  const closeModal = useCallback(() => setSelectedUser(null), []);

  /* -------------------- columns -------------------- */
  const partyWinLoseColumns = useMemo(
    () => getPartyWinLoseColumns(currentPage, pageSize, setSelectedUser),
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

    /* modal */
    selectedUser,
    setSelectedUser,
    closeModal,

    /* flags */
    isLoading,
    isFetching,

    /* handlers */
    resetPage,
    handleRefresh,
  };
};

/* Downline party win/loss of a particular user (shown in modal) */
export const usePartyWinLoseByUser = (
  initialUser: PartyWinLoseItem,
  appliedRange: DateRange | undefined
) => {
  // stack of users drilled into inside the modal; last one is the current
  const [userStack, setUserStack] = useState<PartyWinLoseItem[]>([initialUser]);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [search, setSearch] = useState<string>('');
  const debouncedSearch = useDebounce(search);

  const currentUser = userStack[userStack.length - 1] ?? initialUser;

  const resetPage = useCallback((): void => {
    setCurrentPage(1);
  }, []);

  const drillDown = useCallback((item: PartyWinLoseItem): void => {
    setUserStack((prev) => [...prev, item]);
    setSearch('');
    setCurrentPage(1);
  }, []);

  const goToLevel = useCallback((index: number): void => {
    setUserStack((prev) => prev.slice(0, index + 1));
    setSearch('');
    setCurrentPage(1);
  }, []);

  const { data, isLoading, isFetching, refetch } = useGetPartyWinLoseByUserQuery({
    userId: currentUser.userId,
    path: currentUser.upline,
    page: currentPage,
    limit: pageSize,
    searchByUserName: debouncedSearch.trim(),
    fromDate: appliedRange?.from?.toISOString(),
    toDate: appliedRange?.to?.toISOString(),
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  });
  const { rotating, handleRefresh } = useRefresh(refetch);

  const list: PartyWinLoseItem[] = useMemo(() => data?.downlineUsers ?? [], [data]);
  const totalItems: number = data?.pagination?.totalItems ?? 0;
  const totals = useMemo(() => getTotals(list), [list]);

  const columns = useMemo(
    () => getPartyWinLoseColumns(currentPage, pageSize, drillDown),
    [currentPage, pageSize, drillDown]
  );

  return {
    userStack,
    currentUser,
    currentPage,
    pageSize,
    search,
    rotating,
    setSearch,
    setCurrentPage,
    setPageSize,
    resetPage,
    goToLevel,
    handleRefresh,
    list,
    totalItems,
    totals,
    columns,
    isLoading,
    isFetching,
  };
};
