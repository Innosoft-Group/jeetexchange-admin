import { useState, useMemo, useCallback } from 'react';
import { useSelector } from 'react-redux';
import { subDays } from 'date-fns';
import { ColumnDef } from '@tanstack/react-table';
import { DateRange } from '@/components/common/DateRangePicker';
import { useDebounce } from '../debounce';
import { RootState } from '@/store';
import { useGetPlDownlineQuery } from '@/store/api/reportsApi';
import { PlDownlineItem } from '@/types';
import {
  formatNumberWithCommas,
  getProfitLossClass,
  getRoleBadge,
  showToastMessage,
} from '@/utils';
import TooltipTruncate from '@/components/TooltipTruncate';
import { useExportPlDownlineMutation } from '@/store/api/ExportApi';

export const usePlDownline = () => {
  const today = useMemo(() => new Date(), []);
  const [exportPlDownline] = useExportPlDownlineMutation();
  /* -------------------- state -------------------- */
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [search, setSearch] = useState<string>('');
  const [rotating, setRotating] = useState<boolean>(false);

  const [appliedRange, setAppliedRange] = useState<DateRange | undefined>({
    from: subDays(today, 6),
    to: today,
  });

  const [selectedRange, setSelectedRange] = useState<DateRange | undefined>({
    from: subDays(today, 6),
    to: today,
  });

  const debouncedSearch = useDebounce(search);
  const userRole = useSelector((state: RootState) => state.user.data);

  /* -------------------- helpers -------------------- */
  const resetPage = useCallback((): void => {
    setCurrentPage(1);
  }, []);

  const queryParams = useMemo(
    () => ({
      page: currentPage,
      limit: pageSize,
      searchByUserName: debouncedSearch.trim(),
      fromDate: appliedRange?.from?.toISOString(),
      toDate: appliedRange?.to?.toISOString(),
    }),
    [currentPage, pageSize, debouncedSearch, appliedRange]
  );

  const { data, isLoading, isFetching, refetch } = useGetPlDownlineQuery(queryParams);
  const handleExport = async (format: string) => {
    if (data?.downlineUsers?.length === 0) {
      return showToastMessage('error', 'No Data To Export');
    }
    try {
      const userTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const result = await exportPlDownline({
        searchByUserName: debouncedSearch.trim(),
        fromDate: appliedRange?.from?.toISOString(),
        toDate: appliedRange?.to?.toISOString(),
        exportFormat: format,
        timezone: userTimezone,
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
  /* -------------------- derived data -------------------- */
  const plDownline: PlDownlineItem[] = data?.downlineUsers ?? [];
  const totalItems: number = data?.pagination?.totalItems ?? 0;

  const totals = useMemo(() => {
    const sums = plDownline.reduce(
      (acc, item) => {
        acc.playerpl += Number(item.profitLoss ?? 0);
        acc.downlinePl += Number(item.downlinePl ?? 0);
        acc.uplinePl += Number(item.uplinePl ?? 0);
        acc.clientPl += Number(item.clientPl ?? 0);
        return acc;
      },
      { playerpl: 0, downlinePl: 0, uplinePl: 0, clientPl: 0 }
    );

    return {
      status: sums.playerpl,
      downlinePl: sums.downlinePl,
      uplinePl: sums.uplinePl,
      clientPl: sums.clientPl,
    };
  }, [plDownline]);

  /* -------------------- handlers -------------------- */
  const handleRefresh = useCallback((): void => {
    setRotating(true);
    setTimeout(() => {
      refetch().finally(() => {
        setRotating(false);
      });
    }, 500);
  }, [refetch]);

  /* -------------------- columns -------------------- */
  const plDownlineColumns: ColumnDef<PlDownlineItem>[] = useMemo(
    () => [
      {
        accessorKey: 'sno',
        header: 'S. No.',
        meta: { align: 'center' },
        cell: ({ row }) => <span className="flex-center">{row.index + 1}</span>,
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
              <TooltipTruncate text={username} maxLength={30} id={`notif-body-${username}`} />
            </div>
          );
        },
      },
      {
        accessorKey: 'status',
        header: 'Player P/L',
        meta: { align: 'center' },
        cell: ({ row }) => {
          const { profitLoss } = row.original;
          return (
            <span className={`flex-center text-xs ${getProfitLossClass(Number(profitLoss))}`}>
              {formatNumberWithCommas(profitLoss)}
            </span>
          );
        },
      },
      // {
      //   accessorKey: 'clientPl',
      //   header: 'Client P/L',
      //   meta: { align: 'center' },
      //   cell: ({ row }) => {
      //     const { clientPl } = row.original;
      //     return (
      //       <span
      //         className={`flex-center ${
      //           clientPl === 0 ? 'text-black' : clientPl > 0 ? 'text-green-600' : 'text-red-700'
      //         }`}
      //       >
      //         {formatNumberWithCommas(clientPl)}
      //       </span>
      //     );
      //   },
      // },
      {
        accessorKey: 'downlinePl',
        header: 'Downline P/L',
        meta: { align: 'center' },
        cell: ({ row }) => {
          const { downlinePl } = row.original;
          // const formatted: number = profitLoss > 0 ? -profitLoss : Math.abs(profitLoss);

          return (
            <span className={`flex-center ${getProfitLossClass(Number(downlinePl))}`}>
              {formatNumberWithCommas(downlinePl)}
            </span>
          );
        },
      },
      {
        accessorKey: 'uplinePl',
        header: 'Upline P/L',
        meta: { align: 'center' },
        cell: ({ row }) => {
          const { uplinePl } = row.original;
          // const formatted: number = profitLoss > 0 ? -profitLoss : Math.abs(profitLoss);

          return (
            <span className={`flex-center ${getProfitLossClass(Number(uplinePl))}`}>
              {formatNumberWithCommas(uplinePl)}
            </span>
          );
        },
      },
    ],
    []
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
    plDownline,
    totalItems,
    totals,
    plDownlineColumns,
    userRole,

    /* flags */
    isLoading,
    isFetching,

    /* handlers */
    resetPage,
    handleRefresh,
    handleExport,
  };
};
