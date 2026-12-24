import Header from '@/components/common/Header';
import Pagination from '@/components/common/Pagination';
import Loader from '@/components/ui/loader';
import Toggle from '@/components/ui/toggle';
import { usePermissions } from '@/context/PermissionContext';
import { useGameStatusChangeMutation, useGetAllGamesQuery } from '@/store/api/casinoApi';
import { showToastMessage } from '@/utils';
import Text from '@/utils/responsiveText';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';

const FilteredGames = () => {
  const [params] = useSearchParams();
  const category = params.get('category');
  const provider = params.get('provider');
  const { hasModuleAccess } = usePermissions();
  const canSeeDetailedView = hasModuleAccess('CasinoControl', 'detailedView');
  const canUpdateCasino = hasModuleAccess('CasinoControl', 'update');

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [rotating, setRotating] = useState(false);
  const { data, isLoading, refetch } = useGetAllGamesQuery({
    page: currentPage,
    limit: pageSize,
    category: category,
    provider: provider,
  });
  const games = data?.games ?? [];
  const totalItems = Number(data?.pagination?.total);
  const handleRefresh = () => {
    setRotating(true);
    setTimeout(() => {
      refetch().finally(() => {
        setRotating(false);
      });
    }, 500);
  };
  const [gameStatusChange] = useGameStatusChangeMutation();

  const handleToggle = async (id: number | string, status: boolean) => {
    try {
      await gameStatusChange({
        id,
        status: status ? 'ACTIVE' : 'INACTIVE',
      }).unwrap();
      showToastMessage('success', 'Successfully Changed!');
    } catch (error) {
      console.error('Failed to update status:', error);
    }
  };

  return (
    <div className="padding">
      <Header
        title={category || provider}
        onRefresh={handleRefresh}
        backbtn={true}
        isRefreshing={rotating}
      />
      {isLoading ? (
        <Loader />
      ) : (
        <div className="grid  grid-cols-2 gap-3 py-3">
          {games.length > 0 ? (
            games?.map((game, index) => {
              const status = game?.status === 'Active' ? true : false;
              return (
                <div
                  key={game.id}
                  className="bg-white border-green flex-between rounded-md py-2 px-4"
                >
                  <h4 className="text-sm">
                    {game?.name} <span></span>
                  </h4>
                  <Toggle
                    disabled={!canUpdateCasino}
                    value={status}
                    onChange={(newVal) => canUpdateCasino && handleToggle(game?.id, newVal)}
                  />
                </div>
              );
            })
          ) : (
            <div className="flex-center flex-col col-span-2">
              <img src="/images/empty.png" className="mx-auto h-44" />
              <Text min={22} max={30} as="h3" className="font-semibold text-gray">
                No Game found...
              </Text>
            </div>
          )}
        </div>
      )}

      <div className="py-8">
        <Pagination
          currentPage={currentPage}
          totalItems={totalItems || 0}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setCurrentPage(1);
          }}
          pageSizeOptions={[10, 25, 50, 100]}
        />
      </div>
    </div>
  );
};

export default FilteredGames;
