import Loader from '@/components/ui/loader';
import Toggle from '@/components/ui/toggle';
import { usePermissions } from '@/context/PermissionContext';
import { useGetProvidersQuery, useUpdateProviderStatusMutation } from '@/store/api/casinoApi';
import { ProviderItem } from '@/types';
import { showToastMessage } from '@/utils';
import Text from '@/utils/responsiveText';
import { ExternalLink } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const ProviderControl = () => {
  const { hasModuleAccess } = usePermissions();
  const canSeeDetailedView = hasModuleAccess('CasinoControl', 'detailedView');
  const canUpdateCasino = hasModuleAccess('CasinoControl', 'update');
  const { data, isLoading } = useGetProvidersQuery();
  const [allProvider, setAllProvider] = useState<ProviderItem[] | undefined>([]);
  // const [currentPage, setCurrentPage] = useState(1);
  // const [pageSize, setPageSize] = useState(10);
  // const totalItems = Number(data?.pagination?.total);

  useEffect(() => {
    setAllProvider(data?.providers);
  }, [data]);
  const navigate = useNavigate();
  const [updateProviderStatus, { isLoading: isUpdating }] = useUpdateProviderStatusMutation();
  const handleChangeStatus = async (provider: string, newVal: boolean) => {
    try {
      const res = await updateProviderStatus({
        provider,
        status: newVal ? 'ACTIVE' : 'INACTIVE',
      }).unwrap();
      if (res.success) {
        // refetch();
        setAllProvider((prev) =>
          prev?.map((item) =>
            item.provider === provider
              ? {
                  ...item,
                  status: newVal ? 'Active' : 'Inactive',
                }
              : item
          )
        );
        showToastMessage('success', 'Status Update Successfully');
      } else {
        showToastMessage('error', 'Failed To Update');
      }
    } catch (error) {
      showToastMessage('error', 'Failed to update provider status');
    }
  };

  return (
    <div>
      {isLoading ? (
        <Loader />
      ) : (
        <div>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 w-full">
            {allProvider?.map((provider, index) => {
              const isActive = provider.status === 'Active';
              return (
                <div
                  key={index}
                  className="flex-between bg-green/30 py-1.5 px-4 border-green rounded-md text-black bg-[#FFF8E5]"
                >
                  <Text min={12} max={14} className="font-medium" as="h3">
                    {provider?.provider}
                  </Text>
                  <div className="flex-end gap-2">
                    <Toggle
                      value={isActive}
                      onChange={(newVal) =>
                        canUpdateCasino && handleChangeStatus(provider?.provider, newVal)
                      }
                      disabled={!canUpdateCasino}
                      activeColor="bg-dark-green"
                    />
                    <ExternalLink
                      size={18}
                      className={`${canSeeDetailedView ? 'cursor-pointer' : 'cursor-not-allowed'}  hover:text-purple `}
                      onClick={() =>
                        canSeeDetailedView &&
                        navigate(`/casino-management/games?provider=${provider?.provider}`)
                      }
                    />
                  </div>
                </div>
              );
            })}
          </div>
          {/* <Pagination
            currentPage={currentPage}
            totalItems={totalItems || 0}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            onPageSizeChange={(size) => {
              setPageSize(size);
              setCurrentPage(1);
            }}
            pageSizeOptions={[10, 25, 50, 100]}
          /> */}
        </div>
      )}
    </div>
  );
};

export default ProviderControl;
