import { useState, useMemo, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { subDays } from 'date-fns';
import { SelectedMarketProps } from '@/pages/Reports/PlByEvent';
import { useDebounce } from '../debounce';
import { DateRange } from '@/components/common/DateRangePicker';
import { useGetPlbyEventQuery } from '@/store/api/reportsApi';
import { showToastMessage, useRefresh } from '@/utils';
import { useExportPlbyEventMutation } from '@/store/api/ExportApi';

export const usePlByEvent = () => {
  const today = useMemo(() => new Date(), []);
  const [exportPlByEvent] = useExportPlbyEventMutation();
  const defaultRange = useMemo(
    () => ({
      from: subDays(today, 6),
      to: today,
    }),
    [today]
  );

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search);
  const [sport, setSport] = useState('All');
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [selectedMarket, setSelectedMarket] = useState<SelectedMarketProps | null>(null);

  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('event') ?? 'Sports';

  const [appliedRange, setAppliedRange] = useState<DateRange | undefined>(defaultRange);
  const [selectedRange, setSelectedRange] = useState<DateRange | undefined>(defaultRange);

  const resetPage = useCallback(() => setCurrentPage(1), []);

  const closeModal = useCallback(() => {
    setActiveModal(null);
    searchParams.delete('tab');
    setSearchParams(searchParams, { replace: true });
  }, [searchParams, setSearchParams]);

  const handleTabChange = useCallback(
    (tabId: string) => {
      setSearchParams((prev) => {
        const params = new URLSearchParams(prev);
        params.set('event', tabId);
        return params;
      });
      setCurrentPage(1);
      setSearch('');
      setSport('All');
    },
    [setSearchParams]
  );

  const queryParams = useMemo(
    () => ({
      page: currentPage,
      limit: pageSize,

      searchByEvent: debouncedSearch,
      sport: sport === 'All' ? '' : sport,
      fromDate: appliedRange?.from?.toISOString(),
      toDate: appliedRange?.to?.toISOString(),
      gameType: activeTab.toUpperCase(),
    }),
    [currentPage, pageSize, debouncedSearch, sport, appliedRange, activeTab]
  );
  const handleExport = async (format: string) => {
    if (data?.eventProfitLoss?.length === 0) {
      return showToastMessage('error', 'No Data To Export');
    }
    try {
      const userTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const result = await exportPlByEvent({
        searchByEvent: debouncedSearch,
        sport: sport === 'All' ? '' : sport,
        fromDate: appliedRange?.from?.toISOString(),
        toDate: appliedRange?.to?.toISOString(),
        gameType: activeTab.toUpperCase(),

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
  const { data, isFetching, isLoading, refetch } = useGetPlbyEventQuery(queryParams);

  const plByEvent = useMemo(() => data?.eventProfitLoss, [data]);
  const totalItems = useMemo(() => data?.pagination?.totalItems, [data]);

  const { rotating, handleRefresh } = useRefresh(refetch);

  return {
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    resetPage,

    search,
    setSearch,
    sport,
    setSport,
    activeTab,
    handleTabChange,

    appliedRange,
    setAppliedRange,
    selectedRange,
    setSelectedRange,

    activeModal,
    setActiveModal,
    selectedMarket,
    setSelectedMarket,
    closeModal,

    plByEvent,
    totalItems,
    isLoading,
    isFetching,

    rotating,
    handleRefresh,
    handleExport,
  };
};
