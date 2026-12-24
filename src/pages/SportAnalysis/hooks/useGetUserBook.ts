import { useGetAnalysisUserBookBreakDownQuery } from '../api/sportAnalysisApi';
import { StateData } from '../types';
import { useCallback, useState } from 'react';

const useGetUserBook = (stateData: StateData) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const eventId = Number(stateData.eventId);
  const [activeTab, setActiveTab] = useState('Direct');
  const marketExtenralId = stateData.marketExternalId;
  const { data, isLoading } = useGetAnalysisUserBookBreakDownQuery({
    eventId,
    marketExtenralId,
    reportType: activeTab === 'Direct' ? 'DIRECT' : 'HIERARCHY',
  });
  const bookData = data?.downlines;
  const total = data?.pagination?.totalItems;
  const handleTabChange = useCallback(
    (tabId: string) => {
      setActiveTab(tabId);
    },
    [setActiveTab]
  );

  return {
    bookData,
    isLoading,
    currentPage,
    pageSize,
    setPageSize,
    setCurrentPage,
    total,
    activeTab,
    handleTabChange,
  };
};

export default useGetUserBook;
