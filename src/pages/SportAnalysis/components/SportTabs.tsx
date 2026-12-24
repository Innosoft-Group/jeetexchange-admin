import { Tabs } from '@/components/ui/tab';
import GradientSelect from '@/components/common/GradientSelect';
import { SportTabConfig } from '../types';

interface SportTabsProps {
  tabs: SportTabConfig[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
}

const SportTabs = ({ tabs, activeTab, onTabChange }: SportTabsProps) => {
  const tabLabels = tabs.map(({ label }) => label);
  const activeLabel = tabs.find((tab) => tab.id === activeTab)?.label ?? tabs[0]?.label;

  const handleLabelChange = (label: string) => {
    const match = tabs.find((tab) => tab.label === label);
    if (match) onTabChange(match.id);
  };

  return (
    <div>
      <div className="hidden sm:block">
        <Tabs
          tabs={tabs}
          activeTab={activeTab}
          onTabChange={onTabChange}
          className="flex gap-1 bg-green/25 rounded-lg p-1 w-fit border border-green my-1"
        />
      </div>

      <div className="block sm:hidden">
        <GradientSelect
          filterOptions={tabLabels}
          defaultValue={activeLabel}
          onFilterChange={handleLabelChange}
          title="Sport"
        />
      </div>
    </div>
  );
};

export default SportTabs;
