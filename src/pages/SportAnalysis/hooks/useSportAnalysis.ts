import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { usePermissions } from '@/context/PermissionContext';
import { DEFAULT_SPORT_TAB, SPORT_ANALYSIS_PERMISSION_MODULE, SPORT_TABS } from '../constants';
import { useGetPendingBetsByCompetitionQuery } from '../api/sportAnalysisApi';
import { sumExposureTotals } from '../utils';
import { SportKey } from '../types';

export function useSportAnalysis() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { hasModuleAccess } = usePermissions();
  const canViewBreakdown = hasModuleAccess(SPORT_ANALYSIS_PERMISSION_MODULE, 'detailedView');

  const activeTab = (searchParams.get('tab') as SportKey | null) ?? DEFAULT_SPORT_TAB;

  const handleTabChange = (tabId: string) => {
    setSearchParams((prev) => {
      const params = new URLSearchParams(prev);
      params.set('tab', tabId);
      return params;
    });
  };

  const { data, isLoading, isFetching, refetch } = useGetPendingBetsByCompetitionQuery(
    {
      sport: activeTab,
    },
    { pollingInterval: 5000 },
  );

  const competitions = data ?? [];

  const { totalEvents, ...summary } = useMemo(() => {
    const allEvents = (data ?? []).flatMap((competition) => competition.events);
    return { totalEvents: allEvents.length, ...sumExposureTotals(allEvents) };
  }, [data]);

  return {
    tabs: SPORT_TABS,
    activeTab,
    handleTabChange,
    leagues: competitions,
    isLoading,
    isFetching,
    canViewBreakdown,
    totalEvents,
    totalExposure: summary.exposure,
    totalMaxProfit: summary.maxProfit,
    refetch,
  };
}
