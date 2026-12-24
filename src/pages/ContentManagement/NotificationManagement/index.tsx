import { Modal } from '@/components/common/Modal';
import Pagination from '@/components/common/Pagination';
import ResponsiveDataTable from '@/components/mobileCards/ResponsiveDataTable';
import TooltipTruncate from '@/components/TooltipTruncate';
import LoaderSpinner from '@/components/ui/LoaderSpinner';
import StatusBadge from '@/components/ui/StatusBadge';
import { usePermissions } from '@/context/PermissionContext';
import DeleteModal from '@/pages/Banker-management/Modal/DeleteModal';
import { handleApiError } from '@/store/api/apiErrorHandler';
import {
  useDeleteNotificationMutation,
  useGetNotificationQuery,
  useUpdateNotificationMutation,
} from '@/store/api/contentManagementApi';
import { notificationResponce } from '@/types';
import { showToastMessage } from '@/utils';
import { ColumnDef } from '@tanstack/react-table';
import { X } from 'lucide-react';
import moment from 'moment';
import { useEffect, useState } from 'react';

const NotificationManagement = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [activeModal, setActiveModal] = useState<string | null>('');
  const [notifications, setNotifications] = useState<notificationResponce[]>([]);
  const [itemId, setItemId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<string>('');
  const imagekit = import.meta.env.VITE_IMAGEKIT_URL;
  const { data, isLoading, isError } = useGetNotificationQuery({
    page: currentPage,
    limit: pageSize,
  });
  const closeModal = () => setActiveModal(null);
  const [deleteNotification, { isLoading: isDeleting }] = useDeleteNotificationMutation();
  const [updateNotification, { isLoading: isUpdating }] = useUpdateNotificationMutation();

  const { hasModuleAccess } = usePermissions();
  const canUpdate = hasModuleAccess('ContentManagement', 'update');
  const canDelete = hasModuleAccess('ContentManagement', 'delete');

  useEffect(() => {
    if (data?.data) {
      setNotifications(data.data);
    }
  }, [data]);

  const handleDelete = async (id: string) => {
    const numId = Number(id);
    setItemId(numId);
    try {
      // Optimistically update UI
      const res = await deleteNotification(numId).unwrap();
      setNotifications((prev) => prev.filter((item) => item.id !== numId));
      closeModal();
      setCurrentPage(1);
      showToastMessage('success', 'Notification deleted!');
    } catch (err) {
      handleApiError(err);
    } finally {
      setItemId(null);
    }
  };
  const handleUpdateStatus = async (id: number, currentStatus: boolean) => {
    setItemId(id);
    try {
      setNotifications((prev) =>
        prev.map((item) => (item.id === id ? { ...item, isActive: !currentStatus } : item))
      );
      const res = await updateNotification(id).unwrap();
      showToastMessage('success', 'Notification Status updated Sucessflly!');
    } catch (error) {
      handleApiError(error);
    } finally {
      setItemId(null);
    }
  };
  const totalItems = Number(data?.pagination?.total);
  const notificationColumn: ColumnDef<notificationResponce>[] = [
    {
      accessorKey: 'sno',
      header: 'S. No.',
      cell: ({ row }) => (currentPage - 1) * pageSize + row.index + 1,
    },
    {
      accessorKey: 'type',
      header: 'Notification Type',
      cell: ({ row }) => <span className="text-xs sm:text-sm">{row.original.type}</span>,
    },
    {
      accessorKey: 'title',
      header: 'Notification Title',
      cell: ({ row }) => (
        <TooltipTruncate
          text={row.original.title}
          maxLength={30}
          id={`notif-body-${row.original.id}`}
          className="text-xs sm:text-sm"
          copybtn={true}
        />
      ),
    },
    {
      accessorKey: 'body',
      header: 'Message',
      cell: ({ row }) => (
        <TooltipTruncate
          text={row.original.body}
          maxLength={70}
          id={`notif-body-${row.original.id}`}
          className="text-xs sm:text-sm"
          copybtn={true}
        />
      ),
    },

    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const user = row.original;
        return (
          <div>
            <StatusBadge isActive={user.isActive} removebg={true} />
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
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => {
        const user = row.original;

        return (
          <div className="flex items-center gap-3 justify-start">
            {itemId === user.id ? (
              <LoaderSpinner />
            ) : (
              <StatusBadge
                disabled={!canUpdate}
                isActive={user.isActive}
                onToggle={() => canUpdate && handleUpdateStatus(user.id, user.isActive)}
              />
            )}

            <button
              disabled={itemId === user.id || !canDelete}
              onClick={() => {
                setDeleteId(String(user.id));
                setActiveModal('delete');
              }}
              className="cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {itemId === user.id ? (
                <LoaderSpinner />
              ) : (
                <img
                  src={`${imagekit}/contentManagement/delet.svg`}
                  className="w-4 sm:w-6"
                  alt="delete"
                />
              )}
            </button>
          </div>
        );
      },
    },
  ];
  return (
    <>
      <ResponsiveDataTable<notificationResponce>
        data={notifications}
        columns={notificationColumn}
        pinnedKeys={['title', 'status']}
        variant="default"
        isLoading={isLoading}
      />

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
        open={activeModal === 'delete'}
        onOpenChange={closeModal}
        title={'Delete Banner'}
        closeBtn={<X />}
      >
        {activeModal === 'delete' && (
          <DeleteModal
            onCancel={closeModal}
            deleteId={deleteId}
            onConfirm={handleDelete}
            text="Deleting this notification is permanent and cannot be reversed. Please confirm to continue."
            subText={''}
            isDeleating={isDeleting}
          />
        )}
      </Modal>
    </>
  );
};

export default NotificationManagement;
