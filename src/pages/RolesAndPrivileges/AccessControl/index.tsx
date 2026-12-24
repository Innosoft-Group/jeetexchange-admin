import { DateRangePicker } from '@/components/common/DateRangePicker';
import { Modal } from '@/components/common/Modal';
import Pagination from '@/components/common/Pagination';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import ResponsiveDataTable from '@/components/mobileCards/ResponsiveDataTable';
import useAccessControl from '@/hooks/RolesAndPrivledges/useAccessControl';
import DeleteModal from '@/pages/Banker-management/Modal/DeleteModal';
import { User } from '@/types/rolesTypes';
import { formatReadableDateTime, getErrorMessage, showToastMessage } from '@/utils';
import { ColumnDef } from '@tanstack/react-table';
import { Search, X } from 'lucide-react';
import { useState } from 'react';
import CreateAccessControl from '../components/CreateAccessControl';
import { useSensitiveData } from '@/hooks/useSensitiveData';
import { usePermissions } from '@/context/PermissionContext';
import { dotColor, statusColor } from '@/utils/constent';
import { useChangeStatusMutation } from '@/store/api/DownlineApi';
import ChangePassword from '@/pages/Downline/Modal/PasswordChange';
import OwnerMfaStatus from '@/pages/Downline/Modal/OwnerMfaStatus';
import { FieldName, SelectedUser as MfaSelectedUser } from '@/types';
import { useNavigate } from 'react-router-dom';
import { useChangeRoleUserStatusMutation } from '@/store/api/rolesApi';

export type SelectedUser = {
  id: string;
  username: string;
  fieldName: FieldName;
  value?: string;
};
const AccessControl = () => {
  const {
    accessData,
    isLoading,
    selectedRange,
    setSelectedRange,
    setAppliedRange,
    setCurrentPage,
    totalItems,
    pageSize,
    setPageSize,
    currentPage,
    setSearch,
    search,
    handleDeleteRole,
    activeModal,
    setActiveModal,
    deleteId,
    setDeleteId,
    closeModal,
  } = useAccessControl();
  const { hasModuleAccess } = usePermissions();
  const navigate = useNavigate();
  const canUpdate = hasModuleAccess('Roles Privileges', 'update');
  const canDelete = hasModuleAccess('Roles Privileges', 'delete');
  const canSeeDetailedView = hasModuleAccess('Roles Privileges', 'detailedView');
  const [selectedUser, setSelectedUser] = useState<SelectedUser | null>(null);
  const [openModal, setOpenModal] = useState(false);
  const [openChangePass, setOpenChangePass] = useState(false);
  const [selectedMfaUser, setSelectedMfaUser] = useState<MfaSelectedUser | null>(null);
  const [openMfaModal, setOpenMfaModal] = useState(false);

  const { revealEmail, revealPhone } = useSensitiveData();
  const [info, setInfo] = useState({ id: 0, type: '' });
  const onCancel = () => setOpenModal(false);
  const [changeStatus, { isLoading: statusUpdating }] = useChangeRoleUserStatusMutation();

  const handleSubmit = async (id: number, newStatus: 'Active' | 'Inactive') => {
    if (!id) return;

    try {
      await changeStatus({
        userId: id,
        status: newStatus,
      }).unwrap();
      showToastMessage('success', 'Change Status Successfully!');
      onCancel();
    } catch (error) {
      showToastMessage('error', getErrorMessage(error));
    }
  };
  const closeModalChangePass = () => setOpenChangePass(false);
  const closeMfaModal = () => {
    setOpenMfaModal(false);
    setSelectedMfaUser(null);
  };

  const administratorsColumns: ColumnDef<User>[] = [
    {
      accessorKey: 'sno',
      meta: {
        align: 'center',
      },
      header: 'S. No.',
      cell: ({ row }) => (
        <div className="text-center">{(currentPage - 1) * pageSize + row.index + 1}</div>
      ),
    },

    {
      accessorKey: 'username',
      header: 'User Name',
      cell: ({ row }) => <div className=" ">{row.original?.firstname}</div>,
    },

    {
      accessorKey: 'email',
      header: 'Email',
      cell: ({ row }) => <div className=" ">{row.original?.email || ''}</div>,
    },
    {
      accessorKey: 'name',
      header: 'Role Name',
      cell: ({ row }) => <div className=" ">{row.original?.role?.name}</div>,
    },
    {
      // accessorKey: 'description',
      header: 'Description',
      // accessorFn: (row) => {
      //   row?.role?.description;
      // }, // ✅ gives sorter a real Date object
      sortingFn: 'text',
      cell: ({ row }) => <div className="">{row.original?.role?.description}</div>,
    },
    {
      accessorKey: 'permission',
      header: 'Permission',
      meta: {
        align: 'center',
      },
      cell: ({ row }) => {
        const roleId = row.original.role.id;
        return (
          <div className=" flex justify-center items-center">
            <Button
              disabled={!canSeeDetailedView}
              onClick={() => navigate(`/create-roles/${roleId}/view`)}
            >
              View
            </Button>
          </div>
        );
      },
    },
    {
      accessorKey: 'createdAt',
      header: 'Created At',
      meta: {
        align: 'center',
      },
      cell: ({ row }) => (
        <div className="text-center">{formatReadableDateTime(row.original.createdAt)}</div>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const user = row.original;
        return (
          <div
            className={`flex items-center gap-2 px-2 py-1 w-fit  rounded-full  ${
              statusColor[user.status as keyof typeof statusColor]
            }`}
          >
            <div
              className={`w-2 h-2 rounded-full ${dotColor[user.status as keyof typeof dotColor]}`}
            ></div>
            {user.status}
          </div>
        );
      },
    },
    {
      id: 'action',
      header: 'Action',
      meta: {
        align: 'center',
      },
      cell: ({ row }) => {
        const { id } = row.original;
        const isActive = row.original.status === 'Active';

        return (
          <div className="flex items-center justify-center gap-2">
            <Button
              variant="outline"
              className="text-black"
              disabled={!canUpdate}
              onClick={() => {
                setOpenModal(true);
                setInfo({
                  id,
                  type: 'edit',
                });
              }}
            >
              Edit
            </Button>

            <Button
              disabled={!canUpdate || statusUpdating}
              variant={isActive ? 'secondary' : 'default'}
              className="w-[88px]"
              onClick={() => {
                const newStatus = isActive ? 'Inactive' : 'Active';
                handleSubmit(Number(id), newStatus);
              }}
            >
              {isActive ? 'Inactive' : 'Active'}
            </Button>
            <Button
              variant="yellow"
              className="text-white"
              disabled={!canUpdate}
              onClick={() => {
                if (canUpdate) {
                  setOpenChangePass(true);
                  setSelectedUser({
                    id: String(id) ?? '',
                    username: row.original?.username ?? '',
                    fieldName: row.original.firstname as FieldName,
                    value: '******',
                  });
                }
              }}
            >
              Change Password
            </Button>
            <Button
              disabled={!canUpdate}
              onClick={() => {
                setOpenMfaModal(true);
                setSelectedMfaUser({
                  id: String(id),
                  role: row?.original?.role?.name,
                  username: row.original?.username ?? row.original?.firstname ?? '',
                });
              }}
            >
              MFA
            </Button>
            <Button
              disabled={!canDelete}
              onClick={() => {
                setDeleteId(id);
                setActiveModal('deleteModal');
              }}
              variant="destructive"
            >
              Delete
            </Button>
          </div>
        );
      },
    },
  ];

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
        <div className="relative max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            placeholder={`Search by username...`}
            className=" pl-9 text-dark-gray border-green focus-visible:ring-green"
            value={search}
            onChange={(e) => {
              setSearch?.(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>
        <DateRangePicker
          value={selectedRange}
          onChange={(newRange) => setSelectedRange(newRange)}
          onApply={() => {
            setAppliedRange(selectedRange);
            setCurrentPage(1);
          }}
          className="w-fit"
        />
      </div>
      <div className="py-2">
        <ResponsiveDataTable
          data={accessData ?? []}
          columns={administratorsColumns}
          isLoading={isLoading}
          variant="default"
          pinnedKeys={['username', 'status']}
          actionKeys={['permission', 'action']}
        />
      </div>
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
      {activeModal && (
        <Modal
          open={!!activeModal}
          onOpenChange={closeModal}
          title={'Delete Role'}
          closeBtn={<X />}
          style={activeModal === 'qr' && 'max-w-[70dvw]'}
        >
          {activeModal === 'deleteModal' && (
            <DeleteModal
              onCancel={closeModal}
              deleteId={String(deleteId)}
              onConfirm={handleDeleteRole}
              phrase="this Access"
            />
          )}
        </Modal>
      )}
      <Modal
        open={openModal}
        onOpenChange={() => setOpenModal(false)}
        title={'Manage Roles'}
        closeBtn={<X />}
        // fullWidth={activeTab === 'Notification'}
      >
        {openModal && <CreateAccessControl onCancel={onCancel} id={info.id} type={info.type} />}
      </Modal>

      <Modal
        open={!!openChangePass}
        onOpenChange={closeModalChangePass}
        title={openChangePass ? 'Change Password' : ''}
        closeBtn={<X />}
      >
        {openChangePass && selectedUser && (
          <ChangePassword
            selectedUser={selectedUser}
            onCancel={closeModalChangePass}
            isRoleUser={true}
          />
        )}
      </Modal>
      <Modal
        open={openMfaModal}
        onOpenChange={closeMfaModal}
        title={selectedMfaUser ? `MFA Status - ${selectedMfaUser.username}` : 'MFA Status'}
        closeBtn={<X />}
      >
        {openMfaModal && selectedMfaUser && (
          <OwnerMfaStatus selectedUser={selectedMfaUser} onCancel={closeMfaModal} />
        )}
      </Modal>
    </>
  );
};

export default AccessControl;
