import { useDebounce } from '@/hooks/debounce';
import { useGetAnalysisDownlineBetsQuery } from '../api/sportAnalysisApi';
import { useState } from 'react';

export const ALL_STATUS = 'All';

const useGetBets = (eventId: number, marketExternalId: string) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState(ALL_STATUS);
  const debouncedSearch = useDebounce(search);
  const { data, isLoading } = useGetAnalysisDownlineBetsQuery({
    eventId: eventId,
    page: currentPage,
    limit: pageSize,
    marketId: marketExternalId,
    searchByUserName: debouncedSearch.trim(),
    status: status !== ALL_STATUS ? status : undefined,
  });
  const total = data?.pagination?.totalItems;

  const bets = data?.bets;
  return {
    bets,
    isLoading,
    currentPage,
    pageSize,
    setPageSize,
    setCurrentPage,
    total,
    search,
    setSearch,
    status,
    setStatus,
  };
};

export default useGetBets;
