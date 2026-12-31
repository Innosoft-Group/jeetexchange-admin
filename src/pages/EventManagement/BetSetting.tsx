import { useState } from 'react';
import Header from '@/components/common/Header';
import { Tabs } from '@/components/ui/tab';
import { usePermissions } from '@/context/PermissionContext';
import { SportsTabs } from '@/utils/constent';
import BetConfigForm from './betConfig/BetConfigForm';
import { SPORT_MARKETS } from './betConfig/constants';
import GlobalDefaultInfo from './betConfig/GlobalDefaultInfo';
import MarketTabs from './betConfig/MarketTabs';
import { MarketType } from './betConfig/types';

const BetSetting = () => {
  const { hasModuleAccess } = usePermissions();
  const canUpdateEvent = hasModuleAccess('EventManagement', 'update');

  const [activeSport, setActiveSport] = useState<string>(
    (SportsTabs[0]?.id as string) ?? 'Cricket'
  );
  const [activeMarket, setActiveMarket] = useState<MarketType>('NORMAL');

  const markets = SPORT_MARKETS[activeSport] ?? [];

  // Each sport exposes a different set of markets, so start from its first one
  const handleSportChange = (sport: string) => {
    setActiveSport(sport);
    setActiveMarket(SPORT_MARKETS[sport]?.[0] ?? 'NORMAL');
  };

  return (
    <div className="padding relative">
      <Header title="Default Setting" />

      <div className="shadow-black-shadow2 rounded-2xl space-y-4 p-3 sm:p-5 w-full my-4 bg-white">
        <div className="flex items-center justify-between gap-4">
          <Tabs tabs={SportsTabs} activeTab={activeSport} onTabChange={handleSportChange} />
          <GlobalDefaultInfo />
        </div>

        <div>
          <MarketTabs markets={markets} activeMarket={activeMarket} onChange={setActiveMarket} />

          <div className="text-black">
            <BetConfigForm
              key={`${activeSport}-${activeMarket}`}
              sport={activeSport}
              marketType={activeMarket}
              disabled={!canUpdateEvent}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default BetSetting;
