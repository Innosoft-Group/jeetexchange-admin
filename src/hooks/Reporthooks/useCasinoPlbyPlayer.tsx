import { useState, useMemo } from 'react';
import { subDays } from 'date-fns';
import { useSearchParams } from 'react-router-dom';
import { DateRange } from '@/components/common/DateRangePicker';
import { showToastMessage, useRefresh } from '@/utils';
import { useGetPlbyCasinoPlayerQuery } from '@/store/api/reportsApi';
import { useDebounce } from '../debounce';
import { useExportPlCasinoPlayerMutation } from '@/store/api/ExportApi';

export const useCasinoPlByPlayer = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search);

  const [exportPlCasinoPlayer] = useExportPlCasinoPlayerMutation();
  const today = new Date();

  const [appliedRange, setAppliedRange] = useState<DateRange>({
    from: subDays(today, 6),
    to: today,
  });
  const [selectedRange, setSelectedRange] = useState<DateRange>({
    from: subDays(today, 6),
    to: today,
  });
  const resetPage = () => setCurrentPage(1);

  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') ?? 'Direct';

  const handleTabChange = (tabId: string) => {
    setSearchParams((prev) => {
      const params = new URLSearchParams(prev);
      params.set('tab', tabId);
      setCurrentPage(1);
      setSearch('');
      return params;
    });
  };
  const queryParms = () => ({
    searchByUserName: debouncedSearch.trim() || undefined,
    fromDate: appliedRange?.from?.toISOString(),
    toDate: appliedRange?.to?.toISOString(),
    reportType: activeTab.toUpperCase(),
  });

  const { data, isLoading, isFetching, refetch } = useGetPlbyCasinoPlayerQuery({
    page: currentPage,
    limit: pageSize,
    ...queryParms(),
  });
  const casinoPlByPlayer = useMemo(() => data?.casinoProfitLoss ?? [], [data]);
  const totalItems = data?.pagination?.totalItems ?? 0;
  const playerPL = Number(data?.totals?.totalProfitLoss ?? 0);

  const totals = useMemo(
    () => ({ [activeTab === 'Direct' ? 'status' : 'pl']: playerPL }),
    [playerPL, activeTab]
  );

  const { rotating, handleRefresh } = useRefresh(refetch);

  const handleExport = async (format: string) => {
    if (data?.casinoProfitLoss?.length === 0) {
      return showToastMessage('error', 'No Data To Export');
    }
    try {
      const userTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const result = await exportPlCasinoPlayer({
        ...queryParms(),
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
    rotating,
    handleRefresh,
    resetPage,
    activeTab,
    handleTabChange,
    casinoPlByPlayer,
    totalItems,
    totals,
    isLoading,
    isFetching,
    handleExport,
  };
};
