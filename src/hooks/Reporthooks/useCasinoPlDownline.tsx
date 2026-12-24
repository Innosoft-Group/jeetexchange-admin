import { useMemo, useState } from 'react';
import { subDays } from 'date-fns';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { showToastMessage, useRefresh } from '@/utils';
import { DateRange } from '@/components/common/DateRangePicker';
import { useGetCasinoDownlineProfitLossQuery } from '@/store/api/reportsApi';
import { useDebounce } from '../debounce';
import { useExportPlCasinoDownlineMutation } from '@/store/api/ExportApi';

export const useCasinoPlByDownline = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 500);
  const [exportPlCasinoDownline] = useExportPlCasinoDownlineMutation();
  const userRole = useSelector((state: RootState) => state.user.data);

  const today = new Date();
  const [appliedRange, setAppliedRange] = useState<DateRange>({
    from: subDays(today, 6),
    to: today,
  });
  const [selectedRange, setSelectedRange] = useState<DateRange>({
    from: subDays(today, 6),
    to: today,
  });
  const casinoDonlineParms = () => ({
    searchByUserName: debouncedSearch.trim() || undefined,
    fromDate: appliedRange?.from?.toISOString(),
    toDate: appliedRange?.to?.toISOString(),
  });
  const { data, isLoading, isFetching, refetch } = useGetCasinoDownlineProfitLossQuery({
    page: currentPage,
    limit: pageSize,
    ...casinoDonlineParms(),
  });

  const tableData = data?.downlineUsers ?? [];
  const totalItems = data?.pagination?.totalItems ?? 0;

  const totals = useMemo(
    () => ({
      status: tableData.reduce((sum, item) => sum + Number(item.profitLoss ?? 0), 0),
      downline: tableData.reduce((sum, item) => sum + Number(item.downlinePl ?? 0), 0),
      upline: tableData.reduce((sum, item) => sum + Number(item.uplinePl ?? 0), 0),
    }),
    [tableData]
  );

  const playerPL = totals.status;

  const { rotating, handleRefresh } = useRefresh(refetch);
  const handleExport = async (format: string) => {
    if (tableData.length <= 0) {
      return showToastMessage('error', 'No Data To Export');
    }
    try {
      const userTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const result = await exportPlCasinoDownline({
        ...casinoDonlineParms(),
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
  return {
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    search,
    setSearch,
    debouncedSearch,
    rotating,
    userRole,
    appliedRange,
    setAppliedRange,
    selectedRange,
    setSelectedRange,
    data,
    isLoading,
    isFetching,
    refetch,
    playerPL,
    totals,
    tableData,
    totalItems,
    handleRefresh,
    handleExport,
  };
};
