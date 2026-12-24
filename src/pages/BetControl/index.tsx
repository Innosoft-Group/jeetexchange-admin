import { useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import Header from '@/components/common/Header';
import { Tabs } from '@/components/ui/tab';
import BetVoidManagement from './BetVoidManagement';
import VoidHistory from './VoidHistory';
import { BET_CONTROL_TABS } from './constants';

const DEFAULT_TAB = 'void-management';

const BetControl = () => {
  const navigate = useNavigate();
  const { section } = useParams<{ section?: string }>();
  const activeTab = section || DEFAULT_TAB;

  const currentTab = useMemo(
    () => BET_CONTROL_TABS.find((tab) => tab.id === activeTab)?.id ?? DEFAULT_TAB,
    [activeTab]
  );

  const renderContent = () => {
    switch (currentTab) {
      case 'void-history':
        return <VoidHistory />;
      case 'void-management':
      default:
        return <BetVoidManagement />;
    }
  };

  return (
    <div className="p-2 md:padding">
      <Header title="Bet Control" />

      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <Tabs
          tabs={BET_CONTROL_TABS}
          activeTab={currentTab}
          onTabChange={(tab) => navigate(`/bet-control/${tab}`)}
          className="flex w-fit gap-1 rounded-lg bg-green/25 p-1"
          ActivetabClassName="bg-danger text-white"
          InActivetabClassName="text-dark-gray"
        />
      </div>

      {renderContent()}
    </div>
  );
};

export default BetControl;
