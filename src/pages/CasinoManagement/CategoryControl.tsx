import Loader from '@/components/ui/loader';
import { usePermissions } from '@/context/PermissionContext';
import { useGetAllCategoryQuery } from '@/store/api/casinoApi';
import Text from '@/utils/responsiveText';
import { ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const CategoryControl = () => {
  const { data, isLoading } = useGetAllCategoryQuery();
  const AllCategories = data?.games;
  const navigate = useNavigate();
  const { hasModuleAccess } = usePermissions();
  const canSeeDetailedView = hasModuleAccess('CasinoControl', 'detailedView');

  return (
    <div>
      {isLoading ? (
        <Loader />
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 w-full">
          {AllCategories?.map((category, index) => (
            <div
              key={index}
              className="flex-between bg-green/30 py-1.5 px-4 border-green rounded-md text-black bg-[#FFF8E5]"
            >
              <Text min={12} max={14} className="font-medium" as="h3">
                {category}
              </Text>
              <ExternalLink
                size={18}
                className={`${canSeeDetailedView ? 'cursor-pointer' : 'cursor-not-allowed'}  hover:text-purple `}
                onClick={() =>
                  canSeeDetailedView && navigate(`/casino-management/games?category=${category}`)
                }
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CategoryControl;
