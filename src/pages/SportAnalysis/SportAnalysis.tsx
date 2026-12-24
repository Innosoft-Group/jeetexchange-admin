import Header from '@/components/common/Header';
import SportTabs from './components/SportTabs';
import LeagueExposureTable from './components/LeagueExposureTable';
import { useSportAnalysis } from './hooks/useSportAnalysis';

const SportAnalysis = () => {
  const { tabs, activeTab, handleTabChange, leagues, isLoading, canViewBreakdown, refetch } =
    useSportAnalysis();

  return (
    <div className="padding space-y-3">
      <Header title="Sport Analysis" onRefresh={refetch} isRefreshing={isLoading} />

      <div className="bg-light-green shadow-black-shadow2 p-2.5 rounded-lg border border-green">
        <div className="pb-2">
          <SportTabs tabs={tabs} activeTab={activeTab} onTabChange={handleTabChange} />
        </div>

        <div className="py-2">
          <LeagueExposureTable
            leagues={leagues}
            isLoading={isLoading}
            canExpand={canViewBreakdown}
            sport={activeTab}
          />
        </div>
      </div>
    </div>
  );
};

export default SportAnalysis;
