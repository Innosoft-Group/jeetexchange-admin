import { SelectedMarketProps } from '@/pages/Reports/PlByEvent';
import { useCallback, useMemo, useState } from 'react';
import { DateRange } from '@/components/common/DateRangePicker';
import { useDebounce } from '../debounce';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { useSearchParams } from 'react-router-dom';
import { useGetBetListQuery, useGetEventByCompetitionIdQuery } from '@/store/api/reportsApi';
import {
  formatNumberWithCommas,
  formatTimestamp,
  getProfitLossClass,
  showToastMessage,
  useRefresh,
} from '@/utils';
import { useGetCompetitionsQuery } from '@/store/api/commonApi';
import { BetsResponse } from '@/types';
import TooltipTruncate from '@/components/TooltipTruncate';
import { ColumnDef } from '@tanstack/react-table';
import { Sports } from '@/utils/constent';
import { subDays } from 'date-fns';
import { useExportBetListMutation } from '@/store/api/ExportApi';
import { hierarchyColumnsByRole } from '@/utils/constants';

export const useBetList = ({
  selectedMarket,
  initialRange,
}: {
  selectedMarket?: SelectedMarketProps | null;
  initialRange?: DateRange;
}) => {
  /* -------------------- state -------------------- */
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search);
  const [exportBetList] = useExportBetListMutation();

  const today = new Date();
  const [appliedRange, setAppliedRange] = useState<DateRange | undefined>(
    initialRange ?? {
      from: subDays(today, 6),
      to: today,
    }
  );
  const [selectedRange, setSelectedRange] = useState<DateRange | undefined>(
    initialRange ?? {
      from: subDays(today, 6),
      to: today,
    }
  );

  const loggedInRole = useSelector((state: RootState) => state.user.data?.role.name);

  const [sport, setSport] = useState('All');
  const [competitionId, setCompetitionId] = useState<number | undefined>(undefined);
  const [eventId, setEventId] = useState<string | undefined>('');
  const [market, setMarket] = useState('All');
  const [status, setStatus] = useState('All');

  /* -------------------- tabs -------------------- */
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') ?? 'Direct';

  const handleTabChange = useCallback(
    (tabId: string) => {
      setSearchParams((prev) => {
        const params = new URLSearchParams(prev);
        params.set('tab', tabId);
        setCurrentPage(1);
        setSearch('');
        setSport('All');
        return params;
      });
    },
    [setSearchParams]
  );

  /* -------------------- queries -------------------- */
  const getBetReportParams = () => ({
    searchByUserName: debouncedSearch.trim(),
    fromDate: appliedRange?.from?.toISOString(),
    toDate: appliedRange?.to?.toISOString(),
    sport: sport === 'All' ? '' : sport,
    competitionId: sport === 'All' ? undefined : competitionId,
    eventId: sport === 'All' ? '' : eventId,
    market: market === 'All' || sport === 'All' ? '' : market,
    marketId: selectedMarket?.id,
    reportType: activeTab.toUpperCase(),
    status: status !== 'All' ? status : undefined,
  });

  const {
    data: bethistory,
    isLoading,
    isFetching,
    refetch,
  } = useGetBetListQuery({
    page: currentPage,
    limit: pageSize,
    ...getBetReportParams(),
  });
  const handleExport = async (type: string) => {
    if (betList?.length === 0) {
      return showToastMessage('error', 'No Data To Export');
    }
    try {
      const userTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const result = await exportBetList({
        timezone: userTimezone,
        exportFormat: type,
        ...getBetReportParams(),
      }).unwrap();
      if (result.success) {
        showToastMessage('success', 'File Export Successfully');
      } else {
        showToastMessage('error', result.message || 'Failted To Export');
      }
    } catch (err) {
      showToastMessage('error', 'Export failed');
    }
  };
  const betList = bethistory?.bets;
  const totalItems = bethistory?.pagination?.totalItems;

  const { rotating, handleRefresh } = useRefresh(refetch);

  const { data: getCompetition } = useGetCompetitionsQuery({ sport }, { skip: sport === 'All' });

  const { data: getEvents } = useGetEventByCompetitionIdQuery(
    { competitionId },
    { skip: !competitionId }
  );

  const compitition = getCompetition?.competitions;
  const events = getEvents?.events;

  /* -------------------- helpers -------------------- */
  const resetPage = useCallback(() => {
    setCurrentPage(1);
  }, []);

  const sportOptions = useMemo(() => Sports?.map((s) => s.label), []);

  const competitionOptions = useMemo(
    () => ['All', ...(compitition?.map((c) => c.name) || [])],
    [compitition]
  );

  const eventOptions = useMemo(() => ['All', ...(events?.map((e) => e.name) || [])], [events]);

  /* -------------------- table -------------------- */

  const renderTooltipCell = useCallback(
    (getText: (row: BetsResponse) => string | undefined, maxLength = 20) =>
      ({ row }: { row: { original: BetsResponse } }) => {
        const text = getText(row.original) ?? '-';
        return <TooltipTruncate text={text} maxLength={maxLength} id={`tooltip-${text}`} />;
      },
    []
  );

  const getBetListColumns = useCallback(
    (
      activeTab: string,
      currentPage: number,
      pageSize: number,
      loggedInRole?: string
    ): ColumnDef<BetsResponse>[] => {
      const columns: ColumnDef<BetsResponse>[] = [
        {
          accessorKey: 'sno',
          header: 'S. No.',
          meta: {
            align: 'center',
          },
          cell: ({ row }) => (
            <span className=" flex-center">{(currentPage - 1) * pageSize + row.index + 1}</span>
          ),
        },
      ];

      if (activeTab === 'Hierarchy') {
        const visibleHierarchy = hierarchyColumnsByRole[loggedInRole ?? ''] ?? [];

        const hierarchyColumnMap: Record<string, ColumnDef<BetsResponse>> = {
          AD: {
            accessorKey: 'ad',
            header: 'AD',
            cell: renderTooltipCell((row) => row.uplineDetails?.ADMIN),
          },
          // SM: {
          //   accessorKey: 'sm',
          //   header: 'SM',
          //   cell: renderTooltipCell((row) => row.uplineDetails?.['SUPER MASTER']),
          // },
          // SSM: {
          //   accessorKey: 'ssm',
          //   header: 'SSM',
          //   cell: renderTooltipCell((row) => row.uplineDetails?.['SUB SUPER MASTER']),
          // },
          MA: {
            accessorKey: 'ma',
            header: 'MA',
            cell: renderTooltipCell((row) => row.uplineDetails?.MASTER),
          },
        };

        visibleHierarchy.forEach((key) => {
          const column = hierarchyColumnMap[key];
          if (column) {
            columns.push(column);
          }
        });
      }

      // Common columns for all tabs
      columns.push(
        {
          accessorKey: 'username',
          header: 'User',
          cell: renderTooltipCell((row) => row.username),
        },
        {
          accessorKey: 'betid',
          header: 'Bet ID',
          meta: {
            align: 'center',
          },
          cell: ({ row }) => <span className="flex-center">{row.original.id}</span>,
        },
        {
          accessorKey: 'status',
          header: 'Status',
          cell: ({ row }) => (
            <div
              className={` rounded-md border p-1 text-xs capitalize text-center ${row.original.status === 'won' ? ' bg-green2/80 text-light border-green3' : row.original.status === 'lost' ? 'bg-red-200 border-red-500 text-red-600' : row.original.status === 'pending' ? 'bg-orange-200 border-orange-500 text-orange-600' : 'bg-blue/25 border-blue text-blue'}`}
            >
              {row.original.status}
            </div>
          ),
        },
        {
          accessorKey: 'actions',
          header: 'Bet Taken',
          cell: ({ row }) => (
            <span className="text-xs">{formatTimestamp(row.original.placedAt)}</span>
          ),
        },
        {
          accessorKey: 'betSettle',
          header: 'Bet Settle',
          cell: ({ row }) => (
            <span>{row.original.settledAt ? formatTimestamp(row.original.settledAt) : '-'}</span>
          ),
        },

        {
          accessorKey: 'event',
          header: 'Event',
          cell: ({ row }) => {
            const { eventName, sport, selection } = row.original;
            return (
              <div className="text-[10px] max-w-[350px] text-right sm:text-left">
                <span className=" whitespace-nowrap pr-1">{sport}</span>/
                <span className="px-1">{eventName}</span>/<span className=" px-1">{selection}</span>
              </div>
            );
          },
        },
        {
          accessorKey: 'market',
          header: 'Market',
          cell: ({ row }) => (
            <span className=" text-dark-gray2 w-[120px]">{row.original.marketName}</span>
          ),
        },
        {
          accessorKey: 'type',
          header: 'Type',
          cell: ({ row }) => (
            <span
              className={`p-0.5 border rounded-md ${row.original.betOn === 'back' ? 'text-blue bg-blue/10 border-blue' : 'text-pink bg-pink/10 border-pink'}`}
            >
              {row.original.betOn.toUpperCase()}
            </span>
          ),
        },
        {
          id: 'oddsreq',
          header: 'Odds Req.',
          meta: {
            align: 'center',
          },
          cell: ({ row }) => <span className="flex-center">{row.original.odds}</span>,
        },
        {
          accessorKey: 'stake',
          header: 'Stake',
          meta: {
            align: 'center',
          },
          cell: ({ row }) => (
            <span className=" sm:flex-center">{formatNumberWithCommas(row.original.amount)}</span>
          ),
        },
        {
          accessorKey: 'plAmount',
          header: 'P/L',
          meta: {
            align: 'center',
          },
          cell: ({ row }) => (
            <span
              className={`sm:flex-center ${getProfitLossClass(Number(row.original.payout))} text-[13px]`}
            >
              {formatNumberWithCommas(row.original.payout)}
            </span>
          ),
        },
        {
          accessorKey: 'ip',
          header: 'IP',
          cell: ({ row }) => <span>{row.original.ip}</span>,
        }
      );

      return columns;
    },
    [renderTooltipCell]
  );

  const betListColumn = useMemo(
    () => getBetListColumns(activeTab, currentPage, pageSize, loggedInRole),
    [activeTab, currentPage, pageSize, loggedInRole, getBetListColumns]
  );

  /* -------------------- return -------------------- */
  return useMemo(
    () => ({
      currentPage,
      pageSize,
      search,
      selectedRange,
      appliedRange,
      sport,
      competitionId,
      eventId,
      market,
      status,
      activeTab,

      setCurrentPage,
      setPageSize,
      setSearch,
      setSelectedRange,
      setAppliedRange,
      setSport,
      setCompetitionId,
      setEventId,
      setMarket,
      setStatus,

      betList,
      totalItems,
      betListColumn,
      compitition,
      events,
      sportOptions,
      competitionOptions,
      eventOptions,

      isLoading,
      isFetching,
      rotating,

      resetPage,
      handleRefresh,
      handleTabChange,
      handleExport,
    }),
    [
      currentPage,
      pageSize,
      search,
      selectedRange,
      appliedRange,
      sport,
      competitionId,
      eventId,
      market,
      status,
      activeTab,
      betList,
      totalItems,
      betListColumn,
      compitition,
      events,
      isLoading,
      isFetching,
      rotating,
      resetPage,
      handleRefresh,
      handleTabChange,
      handleExport,
    ]
  );
};
