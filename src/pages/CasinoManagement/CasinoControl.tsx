import Header from '@/components/common/Header';
import { Tabs } from '@/components/ui/tab';
import {
  useGetAllCategoryQuery,
  useGetAllGamesQuery,
  useGetProvidersQuery,
} from '@/store/api/casinoApi';
import { CasinoTabs } from '@/utils/constent';
import { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';

const CasinoControl = () => {
  const [rotating, setRotating] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const activeTab =
    location.pathname.split('/').pop() === 'casino-management'
      ? 'category'
      : (location.pathname.split('/').pop() ?? 'category');

  const handleTabChange = (id: string) => {
    if (id === 'category') navigate('/casino-management');
    else navigate(`/casino-management/${id}`);
  };

  const { refetch: category } = useGetAllCategoryQuery();
  const { refetch: provider } = useGetProvidersQuery();
  const { refetch: games } = useGetAllGamesQuery({
    page: 1,
    limit: 10,
  });

  const handleRefresh = () => {
    setRotating(true);
    setTimeout(() => {
      if (activeTab === 'category') {
        category().finally(() => {
          setRotating(false);
        });
      } else if (activeTab === 'provider') {
        provider().finally(() => {
          setRotating(false);
        });
      } else {
        games().finally(() => {
          setRotating(false);
        });
      }
    }, 500);
  };

  return (
    <div className="padding">
      <Header title="Casino Control" onRefresh={handleRefresh} isRefreshing={rotating} />
      <Tabs
        tabs={CasinoTabs}
        className="flex gap-2.5 bg-green/25 rounded-xl p-1 w-fit my-3"
        ActivetabClassName="bg-light-green rounded-lg"
        activeTab={activeTab}
        onTabChange={handleTabChange}
      />

      <Outlet />
    </div>
  );
};

export default CasinoControl;
