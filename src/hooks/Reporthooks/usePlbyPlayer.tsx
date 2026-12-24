import { useState, useMemo, useCallback } from 'react';
import { subDays } from 'date-fns';
import { useDebounce } from '@/hooks/debounce';
import { useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { RootState } from '@/store';
import { useGetPlbyPlayerQuery } from '@/store/api/reportsApi';
import { DateRange } from '@/components/common/DateRangePicker';
import { showToastMessage, useRefresh } from '@/utils';
import { useExportPlbyPlayerMutation } from '@/store/api/ExportApi';

export const usePlByPlayer = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search);
  const [exportPlByPlayer] = useExportPlbyPlayerMutation();
  const today = new Date();
  const [appliedRange, setAppliedRange] = useState<DateRange | undefined>({
    from: subDays(today, 6),
    to: today,
  });
  const [selectedRange, setSelectedRange] = useState<DateRange | undefined>({
    from: subDays(today, 6),
    to: today,
  });

  const loggedInRole = useSelector((state: RootState) => state.user.data?.role.name);
  const resetPage = useCallback(() => setCurrentPage(1), []);

  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') ?? 'Hierarchy';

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
  const quaryParms = () => ({
    searchByUsername: debouncedSearch.trim(),
    fromDate: appliedRange?.from?.toISOString(),
    toDate: appliedRange?.to?.toISOString(),
    reportType: activeTab.toUpperCase(),
  });
  const { data, isLoading, isFetching, refetch } = useGetPlbyPlayerQuery({
    page: currentPage,
    limit: pageSize,
    ...quaryParms(),
  });

  const plByPlayer = data?.playerProfitLoss;
  const totalItems = data?.pagination?.totalItems;
  const playerPL = Number(data?.totalProfitLoss ?? 0);

  const totals = useMemo(() => ({ status: playerPL }), [playerPL]);

  const { rotating, handleRefresh } = useRefresh(refetch);

  const handleExport = async (format: string) => {
    if (data?.playerProfitLoss?.length === 0) {
      return showToastMessage('error', 'No Data To Export');
    }
    try {
      const userTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const result = await exportPlByPlayer({
        ...quaryParms(),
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
    appliedRange,
    setAppliedRange,
    selectedRange,
    setSelectedRange,
    loggedInRole,
    rotating,
    handleRefresh,
    resetPage,
    activeTab,
    handleTabChange,
    plByPlayer,
    totals,
    totalItems,
    isLoading,
    isFetching,
    handleExport,
  };
};
