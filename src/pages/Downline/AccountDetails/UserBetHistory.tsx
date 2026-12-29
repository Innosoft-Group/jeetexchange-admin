import { /* UserCasinoBets, */ UserSportsBets } from '@/components/routes';
import { TabItem, Tabs } from '@/components/ui/tab';
import { useState } from 'react';

const UserBetHistory = () => {
  const [activeTab, setActiveTab] = useState('sportbet');
  const tabList: TabItem[] = [
    { id: 'sportbet', label: 'Sports' },
    // { id: 'casinobets', label: 'Casino' },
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
      {activeTab === 'sportbet' && <UserSportsBets />}
      {/* {activeTab === 'casinobets' && <UserCasinoBets />} */}
    </>
  );
};

export default UserBetHistory;
