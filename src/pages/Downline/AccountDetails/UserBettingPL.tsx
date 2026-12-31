import { /* CasinoPl, */ SportsPL } from '@/components/routes';
import { TabItem, Tabs } from '@/components/ui/tab';
import { useState } from 'react';
const UserBettingPL = () => {
  const [activeTab, setActiveTab] = useState('sportpl');
  const tabList: TabItem[] = [
    { id: 'sportpl', label: 'Sports' },
    // { id: 'casinopl', label: 'Casino' },
  ];
  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId);
  };

  return (
    <>
      <div className="pb-2 mb-2 flex items-center gap-2 justify-between ">
        <Tabs
          tabs={tabList}
          activeTab={activeTab}
          onTabChange={handleTabChange}
          ActivetabClassName="rounded-lg"
          variant="underline"
          className="flex gap-6"
        />
      </div>
      {activeTab === 'sportpl' && <SportsPL />}
      {/* {activeTab === 'casinopl' && <CasinoPl />} */}
    </>
  );
};

export default UserBettingPL;
