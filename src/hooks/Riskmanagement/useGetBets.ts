import { useGetDownlineBetsQuery } from '@/store/api/riskApi';
import { useState } from 'react';

const useGetBets = (eventId: number, marketExternalId: string) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const { data, isLoading } = useGetDownlineBetsQuery({
    eventId: eventId,
    page: currentPage,
    limit: pageSize,
    marketId: marketExternalId,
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
  };
};

export default useGetBets;
