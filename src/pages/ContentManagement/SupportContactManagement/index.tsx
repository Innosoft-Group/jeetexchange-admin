import { useEffect, useState } from 'react';
import { Modal } from '@/components/common/Modal';
import StatusBadge from '@/components/ui/StatusBadge';
import {
  useDeleteContactSupportMutation,
  useGetContactSupportQuery,
  useUpdateContactSupportMutation,
} from '@/store/api/contentManagementApi';
import { ContactInfo, SocialCard } from '@/types';
import { cn, showToastMessage } from '@/utils';
import { ColumnDef } from '@tanstack/react-table';
import { X } from 'lucide-react';
import AddSuportContact from '../Modal/AddSuportContact';
import Pagination from '@/components/common/Pagination';
import { handleApiError } from '@/store/api/apiErrorHandler';
import DeleteModal from '@/pages/Banker-management/Modal/DeleteModal';
import ResponsiveDataTable from '@/components/mobileCards/ResponsiveDataTable';
import { usePermissions } from '@/context/PermissionContext';

const SupportContactManagement = () => {
  const imagekit = import.meta.env.VITE_IMAGEKIT_URL;
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedCard, setSelectedCard] = useState<SocialCard | null>(null);
  const [contactListing, setContactListing] = useState<ContactInfo[]>([]);
  const [deleteId, setDeleteId] = useState<string>('');
  const [activeModal, setActiveModal] = useState<string | null>('');
  const closeModal = () => setActiveModal(null);

  const { hasModuleAccess } = usePermissions();
  const canCreate = hasModuleAccess('ContentManagement', 'create');
  const canUpdate = hasModuleAccess('ContentManagement', 'update');
  const canDelete = hasModuleAccess('ContentManagement', 'delete');

  const [deleteContactSupport, { isLoading: isDeleating }] = useDeleteContactSupportMutation();
  const [updateContactSupport] = useUpdateContactSupportMutation();
  const { data, isLoading } = useGetContactSupportQuery({
    page: currentPage,
    limit: pageSize,
  });
  const totalItems = Number(data?.pagination?.totalItems);
  useEffect(() => {
    if (data) {
      setContactListing(data?.data);
    }
  }, [data]);
  // const renderNumberByType = (row: any, expectedType: string) => {
  //   return row.original.type?.toLowerCase() === expectedType.toLowerCase()
  //     ? row.original.number
  //     : '-';
  // };

  const notificationColumn: ColumnDef<ContactInfo>[] = [
    {
      accessorKey: 'sno',
      header: 'S. No.',
      cell: ({ row }) => {
        return row.index + 1 + (currentPage - 1) * pageSize;
      },
    },
    {
      accessorKey: 'label',
      header: 'Support',
      cell: ({ row }) => <span className="text-xs sm:text-sm">{row.original.label}</span>,
    },

    {
      accessorKey: 'number',
      header: 'Number/ ID ',
      cell: ({ row }) => (
        <span className="text-xs sm:text-sm text-dark-gray2"> {row.original.number}</span>
      ),
    },
    // {
    //   accessorKey: 'telegramNumber',
    //   header: 'Telegram Number ',
    //   cell: ({ row }) => (
    //     <span className="text-sm text-dark-gray2"> {renderNumberByType(row, 'Telegram')}</span>
    //   ),
    // },

    // {
    //   accessorKey: 'imo',
    //   header: 'IMO',
    //   cell: ({ row }) => (
    //     <span className="text-sm text-dark-gray2"> {renderNumberByType(row, 'imo')}</span>
    //   ),
    // },
    {
      accessorKey: 'status',
      header: 'Default',
      cell: ({ row }) => {
        const user = row.original;
        return (
          <div>
            <StatusBadge isActive={user.isActive} removebg={true} />{' '}
          </div>
        );
      },
    },

    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => {
        const user = row.original;
        return (
          <div className="flex items-center gap-3 ">
            <StatusBadge
              isActive={user.isActive}
              disabled={!canUpdate}
              onToggle={() => canUpdate && handleUpdateStatus(user?.id, user.isActive)}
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
  const socialCards: SocialCard[] = [
    // {
    //   title: 'IMO Support',
    //   icon: `${imagekit}/contentManagement/imo.png`,
    //   borderColor: ' border-dark-blue ',
    //   buttonColor: '#00008B', // dark blue
    //   type: 'imo',
    // },
    {
      title: 'WhatsApp Support',
      icon: `${imagekit}/contentManagement/whatsapp.png`,
      borderColor: ' border-green2 ',
      buttonColor: '#00C853',
      type: 'Whatsapp',
    },
    {
      title: 'Telegram Channel',
      icon: `${imagekit}/contentManagement/teligram.png`,
      borderColor: 'border-sky-400',
      buttonColor: '#1DA1F2',
      type: 'Telegram',
    },
  ];
  const handleDelete = async (id: string) => {
    const numId = Number(id);
    try {
      const res = await deleteContactSupport(numId).unwrap();
      if (res?.success) {
        setContactListing((prev) => prev.filter((item) => item.id !== numId));
        closeModal();
        setCurrentPage(1);
        showToastMessage('success', res.message || 'Contact deleted successfully');
      } else {
        showToastMessage('error', 'Something went wrong');
      }
    } catch (err: any) {
      handleApiError(err, 'Failed to delete Contact support');
    }
  };
  const handleUpdateStatus = async (id: number, currentStatus: boolean) => {
    try {
      const updatedStatus = !currentStatus;
      const res = await updateContactSupport({
        id,
        isActive: updatedStatus,
      }).unwrap();
      const { status, message } = res;

      if (status === 200 || status === 201) {
        setContactListing((prev) =>
          prev.map((item) => (item.id === id ? { ...item, isActive: updatedStatus } : item))
        );
        showToastMessage('success', 'Contact support status updated Sucessflly!');
      } else showToastMessage('error', message || 'something went wrong');
    } catch (error) {
      handleApiError(error, 'something went wrong');
    }
  };
  const handleSupportClick = (card: SocialCard) => {
    setSelectedCard(card);
    setActiveModal('addSupport');
  };
  return (
    <>
      <div className="flex justify-center gap-2 sm:gap-6 mt-6 border-dark-blue ">
        {socialCards?.map((card, index) => (
          <div
            key={index}
            className={cn(
              'border-2 rounded-xl p-6 flex flex-col items-center justify-between gap-4 w-[250px] shadow-sm bg-white ',
              card?.borderColor
            )}
          >
            <div className="flex flex-col items-center gap-3">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center text-white text-3xl"
                style={{ background: card.buttonColor }}
              >
                <img src={card.icon} alt={card.title} />
              </div>
              <p className="font-semibold text-center">{card.title}</p>
            </div>

            <button
              disabled={!canCreate}
              className="text-white sm:px-4 px-1 py-2 rounded-md text-sm disabled:cursor-not-allowed disabled:opacity-50"
              style={{ background: card.buttonColor }}
              onClick={() => handleSupportClick(card)}
            >
              Click to Connect →
            </button>
          </div>
        ))}
      </div>
      <div className="flex justify-center gap-6 mt-6 flex-wrap"></div>
      <ResponsiveDataTable<ContactInfo>
        data={contactListing}
        columns={notificationColumn}
        pinnedKeys={['label', 'status', 'number']}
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
        open={activeModal === 'delete' || activeModal === 'addSupport'}
        onOpenChange={closeModal}
        title={activeModal === 'addSupport' ? selectedCard?.title : 'Delete Contact'}
        closeBtn={<X />}
      >
        {activeModal === 'addSupport' && (
          <AddSuportContact onOpenChange={closeModal} selectedCard={selectedCard} />
        )}
        {activeModal === 'delete' && (
          <DeleteModal
            onCancel={closeModal}
            deleteId={deleteId}
            onConfirm={handleDelete}
            text="Deleting this Support contact is permanent and cannot be reversed. Please confirm to continue."
            subText={''}
            isDeleating={isDeleating}
          />
        )}
      </Modal>
    </>
  );
};

export default SupportContactManagement;
