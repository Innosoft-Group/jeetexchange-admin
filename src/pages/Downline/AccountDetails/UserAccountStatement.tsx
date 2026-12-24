import { TabItem, Tabs } from '@/components/ui/tab';
import { useState } from 'react';
import DwTransection from './AccontSatatementTransection/DwTransection';
import SportsTransection from './AccontSatatementTransection/SportsTransection';

const UserAccountStatement = () => {
  const [activeTab, setActiveTab] = useState('sports');
  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId);
  };
  const tabList: TabItem[] = [
    { id: 'sports', label: 'Sports Transaction' },
    { id: 'depoitwithdraw', label: 'D/W Transaction' },
  ];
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
      {activeTab === 'sports' && <SportsTransection />}
      {activeTab === 'depoitwithdraw' && <DwTransection />}
    </>
  );
};

export default UserAccountStatement;
