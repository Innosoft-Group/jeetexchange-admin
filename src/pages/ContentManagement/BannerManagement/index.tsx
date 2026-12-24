import { useEffect, useState } from 'react';
import { DataTable } from '@/components/common/DataTable';
import Pagination from '@/components/common/Pagination';
import StatusBadge from '@/components/ui/StatusBadge';
import {
  useDeleteBannerMutation,
  useGetBannersQuery,
  useUpdateBannerMutation,
} from '@/store/api/contentManagementApi';
import { BannersResponce } from '@/types';
import { showToastMessage } from '@/utils';
import { ColumnDef } from '@tanstack/react-table';
import moment from 'moment';
import { Modal } from '@/components/common/Modal';
import { X } from 'lucide-react';
import { handleApiError } from '@/store/api/apiErrorHandler';
import DeleteModal from '@/pages/Banker-management/Modal/DeleteModal';
import ResponsiveDataTable from '@/components/mobileCards/ResponsiveDataTable';
import { usePermissions } from '@/context/PermissionContext';

const BannerManagement = () => {
  const [activeModal, setActiveModal] = useState<string | null>('');
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const closeModal = () => setActiveModal(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [banneListing, setBannerListing] = useState<BannersResponce[]>([]);
  const [deleteId, setDeleteId] = useState<string>('');
  const { data, isLoading, isError } = useGetBannersQuery({
    page: currentPage,
    limit: pageSize,
  });
  const { hasModuleAccess } = usePermissions();
  const canUpdate = hasModuleAccess('ContentManagement', 'update');
  const canDelete = hasModuleAccess('ContentManagement', 'delete');
  const totalItems = Number(data?.pagination?.totalItems);
  const imagekit = import.meta.env.VITE_IMAGEKIT_URL;
  const [deleteBanner, { isLoading: isDeleating }] = useDeleteBannerMutation();
  const [updateBanner] = useUpdateBannerMutation();

  const handleDelete = async (id: string) => {
    try {
      setBannerListing((prev) => prev.filter((item) => Number(item.id) !== Number(id)));
      const res = await deleteBanner(Number(id)).unwrap();
      closeModal();
      setCurrentPage(1);
      showToastMessage('success', 'Banners deleted!');
    } catch (err) {
      handleApiError(err, 'Failed to delete banner');
    }
  };
  const handleUpdateStatus = async (id: number, currentStatus: boolean) => {
    try {
      setBannerListing((prev) =>
        prev.map((item) => (item.id === id ? { ...item, isPubliced: !currentStatus } : item))
      );
      const res = await updateBanner(id).unwrap();
      showToastMessage('success', 'Banner Status Updated Sucessflly!');
    } catch (error) {
      handleApiError(error, 'Failed to update banner status');
    }
  };
  useEffect(() => {
    if (data?.data) {
      setBannerListing(data.data);
    }
  }, [data]);
  const banners: ColumnDef<BannersResponce>[] = [
    {
      accessorKey: 'sno',
      header: 'S. No.',
      cell: ({ row }) => {
        return row.index + 1 + (currentPage - 1) * pageSize;
      },
    },
    {
      accessorKey: 'image',
      header: 'Banner Image',
      cell: ({ row }) => {
        const banner = row.original;
        return (
          <div>
            <img
              src={banner.image}
              alt={banner.name}
              className="w-28 h-14"
              onClick={() => {
                banner.image && setPreviewImage(banner.image);
                setActiveModal('preview');
              }}
            />
          </div>
        );
      },
    },
    {
      accessorKey: 'name',
      header: 'Banner Name',
      cell: ({ row }) => <span className="text-xs sm:text-sm">{row.original.name}</span>,
    },
    {
      accessorKey: 'type',
      header: 'Banner Type',
      cell: ({ row }) => <span className="text-xs sm:text-sm">{row.original.type}</span>,
    },
    {
      accessorKey: 'platform',
      header: 'Platform',
      cell: ({ row }) => <span className="text-xs sm:text-sm">{row.original.platform}</span>,
    },

    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const user = row.original;
        return (
          <div>
            <StatusBadge isActive={user.isPubliced} removebg={true} />
          </div>
        );
      },
    },

    {
      accessorKey: 'createdAt',
      header: 'Date',
      cell: ({ row }) => (
        <span className="text-xs sm:text-sm text-dark-gray2">
          {moment(row.original.createdAt).format('MMM DD, YYYY h:mm A')}
        </span>
      ),
    },

    {
      accessorKey: 'actions',
      header: 'Actions',
      cell: ({ row }) => {
        const user = row.original;

        return (
          <div className="flex items-center gap-3">
            <StatusBadge
              isActive={user.isPubliced}
              onToggle={() => canUpdate && handleUpdateStatus(user.id, user.isPubliced)}
              disabled={!canUpdate}
            />

            <button
              disabled={!canDelete}
              className="cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={() => {
                setDeleteId(String(user.id));
                setActiveModal('delete');
              }}
            >
              <img
                src={`${imagekit}/contentManagement/delet.svg`}
                className=" w-4 sm:w-6"
                alt="delet"
              />
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <>
      <div className="text-sm">
        <ResponsiveDataTable<BannersResponce>
          data={banneListing}
          pinnedKeys={['image', 'status']}
          actionKeys={['actions']}
          columns={banners}
          variant="default"
          isLoading={isLoading}
        />
      </div>

      <div className="py-8">
        <Pagination
          currentPage={currentPage}
          totalItems={totalItems}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setCurrentPage(1);
          }}
          pageSizeOptions={[10, 25, 50, 100]}
        />
      </div>
      <Modal
        open={activeModal === 'preview' || activeModal === 'delete'}
        onOpenChange={closeModal}
        title={activeModal === 'preview' ? 'Preview Banner' : 'Delete Banner'}
        closeBtn={<X />}
      >
        {activeModal === 'preview' && <img src={previewImage ?? undefined} alt="" />}
        {activeModal === 'delete' && (
          <DeleteModal
            onCancel={closeModal}
            deleteId={deleteId}
            onConfirm={handleDelete}
            text="Deleting this banner is permanent and cannot be reversed. Please confirm to continue."
            subText={''}
            isDeleating={isDeleating}
          />
        )}
      </Modal>
    </>
  );
};

export default BannerManagement;
