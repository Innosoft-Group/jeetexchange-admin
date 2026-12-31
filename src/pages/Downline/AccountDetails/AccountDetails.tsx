import { TabItem, Tabs } from '@/components/ui/tab';
import { useEffect, useState } from 'react';
import { Outlet, useNavigate, useParams, useLocation } from 'react-router-dom';
import { reactIcons } from '@/utils/icons';
import { AccountSummaryres } from '@/types';
import { useLocalStorage } from '@/hooks';
import { useRoleIds } from '@/utils';
import GradientSelect from '@/components/common/GradientSelect';

type ParamsType = {
  id: any;
  memberid: any;
  userType: string;
  uplineId: string;
};

const AccountDetails = () => {
  const { id, memberid, userType, uplineId } = useParams<ParamsType>();
  const navigate = useNavigate();
  const location = useLocation();
  const [summary] = useLocalStorage<AccountSummaryres | undefined>('accountSummary', undefined);
  const tabListAdmins: TabItem[] = [
    { id: 'account-summary', label: 'Account Summary' },
    // { id: 'account-statement', label: 'Account Statement' },
    // { id: 'casino-detail', label: 'Casino Pnl' },
    // { id: 'bet-history', label: 'Bet History' },
    // { id: 'betting-pl', label: 'Betting PL' },
    // { id: 'casino-detail', label: 'Casino Pnl' },
    { id: 'transaction-history', label: 'Transaction History' },
    { id: 'login-history', label: 'Activity Log' },
    // { id: 'party-win-loss', label: 'Party Win Loss' },
  ];
  const tabListUsers: TabItem[] = [
    { id: 'account-summary', label: 'Account Summary' },
    { id: 'bet-history', label: 'Bet List' },
    { id: 'betting-pl', label: 'Betting Pnl' },
    // { id: 'casino-detail', label: 'Casino Pnl' },
    // { id: 'transaction-history', label: 'Transaction History' },
    { id: 'account-statement', label: 'Account Statement' },
    { id: 'login-history', label: 'Activity Log' },
    // { id: 'party-win-loss', label: 'Party Win Loss' },
  ];
  const { userId } = useRoleIds();
  const isUserRole = summary?.role?.id === userId;

  const activeTabList = isUserRole ? tabListUsers : tabListAdmins;
  const getPathTab = (): string => {
    const last = location.pathname.split('/').pop() ?? '';
    return activeTabList?.some((t) => t.id === last) ? last : 'account-summary';
  };

  const [activeTab, setActiveTab] = useState(getPathTab());

  useEffect(() => {
    setActiveTab(getPathTab());
  }, [location.pathname]);

  const handleTabChange = (tabId: string) => {
    navigate(`/members/${id}/sub/${memberid}/${userType}/${uplineId}/${tabId}`, { replace: true });
  };
  return (
    <div className="padding">
      <div className="border-b border-green3 pb-6 mb-2 flex items-start sm:items-center gap-2">
        <reactIcons.circleBack
          size={32}
          onClick={() => navigate(-1)}
          className="cursor-pointer text-textcolor shrink-0"
        />

        <div className="hidden sm:block flex-1">
          <Tabs
            tabs={activeTabList}
            activeTab={activeTab}
            onTabChange={handleTabChange}
            ActivetabClassName="rounded-lg"
          />
        </div>

        {/* Mobile Dropdown */}
        <div className="block sm:hidden flex-1">
          <GradientSelect
            className="w-full"
            filterOptions={activeTabList.map((tab) => tab.label)}
            defaultValue={activeTabList.find((tab) => tab.id === activeTab)?.label}
            onFilterChange={(selectedLabel) => {
              const selectedTab = activeTabList.find((tab) => tab.label === selectedLabel);

              if (selectedTab?.id !== undefined) {
                handleTabChange(String(selectedTab.id));
              }
            }}
            title="Select Page"
          />
        </div>
      </div>
      <Outlet />
    </div>
  );
};

export default AccountDetails;
