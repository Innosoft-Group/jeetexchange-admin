import { useCallback, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ColumnDef } from '@tanstack/react-table';
import { RootState } from '@/store';
import { useGetCasinoBetListQuery } from '@/store/api/reportsApi';
import { CasinoBetItem } from '@/types';
import {
  formatNumberWithCommas,
  formatTimestamp,
  getProfitLossClass,
  showToastMessage,
  useRefresh,
} from '@/utils';
import { DateRange } from '@/components/common/DateRangePicker';
import { useDebounce } from '../debounce';
import TooltipTruncate from '@/components/TooltipTruncate';
import { SelectedMarketProps } from '@/pages/Reports/PlByEvent';
import { subDays } from 'date-fns';
import { useExportCasinoBetListMutation } from '@/store/api/ExportApi';
import { hierarchyColumnsByRole } from '@/utils/constants';

export const useCasinoBetList = ({
  selectedMarket,
  initialRange,
}: {
  selectedMarket?: SelectedMarketProps | null;
  initialRange?: DateRange;
}) => {
  /* ---------------- state ---------------- */
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search);
  const [exportCasinoBetList] = useExportCasinoBetListMutation();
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

  const [status, setStatus] = useState('All');

  const loggedInRole = useSelector((state: RootState) => state.user.data?.role.name);

  /* ---------------- tabs ---------------- */
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') ?? 'Direct';

  const handleTabChange = useCallback(
    (tabId: string) => {
      setSearchParams((prev) => {
        const params = new URLSearchParams(prev);
        params.set('tab', tabId);
        setCurrentPage(1);
        setSearch('');
        return params;
      });
    },
    [setSearchParams]
  );

  const resetPage = useCallback(() => {
    setCurrentPage(1);
  }, []);
  const getCasinoBetsParms = () => ({
    searchByUserName: debouncedSearch.trim(),
    fromDate: appliedRange?.from?.toISOString(),
    toDate: appliedRange?.to?.toISOString(),
    reportType: activeTab.toUpperCase(),
    gameId: selectedMarket?.id,
    status: status !== 'All' ? status : undefined,
  });
  /* ---------------- query ---------------- */
  const { data, isLoading, isFetching, refetch } = useGetCasinoBetListQuery({
    page: currentPage,
    limit: pageSize,
    ...getCasinoBetsParms(),
  });

  const handleExport = async (format: string) => {
    if (data?.casinoBets?.length === 0) {
      return showToastMessage('error', 'No Data To Export');
    }
    try {
      const userTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const result = await exportCasinoBetList({
        exportFormat: format,
        timezone: userTimezone,
        ...getCasinoBetsParms(),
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
  const casinoBetList = data?.casinoBets;
  const totalItems = data?.pagination?.totalItems;

  /* ---------------- refresh ---------------- */
  const { rotating, handleRefresh } = useRefresh(refetch);

  /* ---------------- hierarchy ---------------- */

  /* ---------------- helpers ---------------- */
  const renderTooltipCell = useCallback(
    (getText: (row: CasinoBetItem) => string | undefined, maxLength = 20) =>
      ({ row }: { row: { original: CasinoBetItem } }) => {
        const text = getText(row.original) ?? '-';
        return <TooltipTruncate text={text} maxLength={maxLength} id={`tooltip-${text}`} />;
      },
    []
  );

  /* ---------------- columns ---------------- */
  const getBetListColumns = (
    activeTab: string,
    currentPage: number,
    pageSize: number
  ): ColumnDef<CasinoBetItem>[] => {
    const columns: ColumnDef<CasinoBetItem>[] = [
      {
        accessorKey: 'sno',
        header: 'S. No.',
        meta: {
          align: 'center',
        },
        cell: ({ row }) => (
          <span className="flex-center">{(currentPage - 1) * pageSize + row.index + 1}</span>
        ),
      },
    ];

    if (activeTab === 'Hierarchy') {
      const visibleHierarchy = hierarchyColumnsByRole[loggedInRole ?? ''] ?? [];

      const hierarchyColumnMap: Record<string, ColumnDef<CasinoBetItem>> = {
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

    columns.push(
      {
        accessorKey: 'pl',
        header: 'User',
        cell: renderTooltipCell((row) => row.username),
      },

      {
        accessorKey: 'betid',
        header: 'Bet ID',
        meta: {
          align: 'center',
        },
        cell: ({ row }) => {
          const { id } = row.original;
          return <span className="flex-center">{id}</span>;
        },
      },
      {
        accessorKey: 'time',
        header: 'Date & Time',
        cell: ({ row }) => {
          const { createdAt } = row.original;
          return <span>{formatTimestamp(createdAt)}</span>;
        },
      },

      {
        accessorKey: 'gamename',
        header: 'Game Name',
        cell: ({ row }) => {
          const { gameName } = row.original;
          return <span>{gameName}</span>;
        },
      },
      {
        accessorKey: 'providername',
        header: 'Provider Name',
        cell: ({ row }) => {
          const { gameProviderName } = row.original;
          return <span>{gameProviderName}</span>;
        },
      },
      {
        accessorKey: 'gameid',
        header: 'Game Id',
        meta: {
          align: 'center',
        },
        cell: ({ row }) => {
          const { gameId } = row.original;
          return <span className="flex-center"> {formatNumberWithCommas(gameId)}</span>;
        },
      },
      {
        accessorKey: 'betAmount',
        header: 'Bet Amount',
        meta: {
          align: 'center',
        },
        cell: ({ row }) => {
          const { totalBets } = row.original;
          return (
            <div className=" w-[120px] sm:flex-center">{formatNumberWithCommas(totalBets)}</div>
          );
        },
      },
      {
        accessorKey: 'profitloss',
        header: 'P/L',
        meta: {
          align: 'center',
        },
        cell: ({ row }) => {
          const { totalWins, totalBets } = row.original;
          const pl =
            Number(totalWins) == 0 ? -Number(totalBets) : Number(totalWins) - Number(totalBets);
          return (
            <div className={` text-cente ${getProfitLossClass(Number(pl))}`}>
              {formatNumberWithCommas(pl)}
            </div>
          );
        },
      },
      {
        accessorKey: 'outcome',
        header: 'Outcome',
        cell: ({ row }) => {
          const { totalWins, totalBets } = row.original;
          const pl =
            Number(totalWins) == 0 ? -Number(totalBets) : Number(totalWins) - Number(totalBets);
          const label = pl > 0 ? 'Won' : pl < 0 ? 'Loss' : 'Rollback';
          const color = pl > 0 ? 'text-green2' : pl < 0 ? 'text-red-600' : 'text-gray';

          return <span className={`text-[13px] ${color}`}>{label}</span>;
        },
      }
    );

    return columns;
  };

  const betListColumn = useMemo(
    () => getBetListColumns(activeTab, currentPage, pageSize),
    [activeTab, currentPage, pageSize, loggedInRole]
  );

  /* ---------------- return ---------------- */
  return useMemo(
    () => ({
      // state
      currentPage,
      pageSize,
      search,
      selectedRange,
      appliedRange,
      status,
      activeTab,

      // setters
      setCurrentPage,
      setPageSize,
      setSearch,
      setSelectedRange,
      setAppliedRange,
      setStatus,

      // data
      casinoBetList,
      totalItems,
      betListColumn,

      // flags
      isLoading,
      isFetching,
      rotating,

      // handlers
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
      status,
      activeTab,
      casinoBetList,
      totalItems,
      betListColumn,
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
