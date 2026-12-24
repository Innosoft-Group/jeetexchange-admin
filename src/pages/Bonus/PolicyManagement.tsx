import { useMemo, useState } from 'react';
import Header from '@/components/common/Header';
import { DateRange, DateRangePicker } from '@/components/common/DateRangePicker';
import Dropdown from '@/components/common/Dropdown';
import Pagination from '@/components/common/Pagination';
import { ColumnDef } from '@tanstack/react-table';
import moment from 'moment';
import { Eye, Trash2 } from 'lucide-react';
import Form from './components/Form';
import ConfirmationModal from './components/ConfirmationModal';

import { BonusResponse, BonusCategory } from '@/types/bonus';
import dayjs from 'dayjs';
import toast from 'react-hot-toast';
import {
  useDeleteBonusMutation,
  useGetBonusByIdQuery,
  useGetBonusesQuery,
  useUpdateBonusStatusMutation,
} from '@/store/api/bonsuApi';
import ResponsiveDataTable from '@/components/mobileCards/ResponsiveDataTable';
import { usePermissions } from '@/context/PermissionContext';

function PolicyManagement() {
  const { hasModuleAccess } = usePermissions();
  const canSeeDetailedView = hasModuleAccess('Bonus', 'detailedView');
  const canUpdate = hasModuleAccess('Bonus', 'update');
  const canCreate = hasModuleAccess('Bonus', 'create');
  const canDelete = hasModuleAccess('Bonus', 'delete');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<string>('All');
  const [category, setCategory] = useState<string>('All');
  const [selectedRange, setSelectedRange] = useState<DateRange | undefined>({
    from: dayjs().startOf('day').subtract(6, 'day').toDate(),
    to: dayjs().endOf('day').toDate(),
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [isBonusFormOpen, setIsBonusFormOpen] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const [selectedBonusId, setSelectedBonusId] = useState<number | null>(null);
  const [actionType, setActionType] = useState<'status' | 'delete' | null>(null);
  const [formMode, setFormMode] = useState<'view' | 'create'>('create');

  // ===== LIST API =====
  const { data, isLoading } = useGetBonusesQuery({
    page: currentPage,
    limit: pageSize,
    search: search || undefined,
    status: status !== 'All' ? status : undefined,
    category: category !== 'All' ? (category as BonusCategory) : undefined,
    // fromDate: selectedRange?.from
    //   ? dayjs(selectedRange.from).startOf('day').toISOString()
    //   : undefined,
    // toDate: selectedRange?.to ? dayjs(selectedRange.to).endOf('day').toISOString() : undefined,
  });

  const bonuses = data?.bonuses ?? [];
  const pagination = data?.pagination;

  // ===== VIEW BY ID =====
  const { data: bonusDetails } = useGetBonusByIdQuery(selectedBonusId as number, {
    skip: !selectedBonusId,
  });

  // ===== MUTATIONS =====
  const [updateBonusStatus, { isLoading: isUpdating }] = useUpdateBonusStatusMutation();

  const [deleteBonus, { isLoading: isDeleting }] = useDeleteBonusMutation();

  // ===== Handlers =====
  const handleView = (id: number) => {
    setFormMode('view');
    setSelectedBonusId(id);
    setIsBonusFormOpen(true);
  };

  const handleStatusChange = (id: number) => {
    setSelectedBonusId(id);
    setActionType('status');
    setShowModal(true);
  };

  const handleDelete = (id: number) => {
    setSelectedBonusId(id);
    setActionType('delete');
    setShowModal(true);
  };

  const confirmStatusChange = async () => {
    if (!bonusDetails || !selectedBonusId) return;

    const newStatus = bonusDetails.status === 'Active' ? 'Inactive' : 'Active';

    try {
      await updateBonusStatus({
        id: selectedBonusId,
        status: newStatus,
      }).unwrap();

      toast.success('Bonus status updated successfully');
    } catch (error: any) {
      toast.error(error?.data?.message || 'Failed to update bonus status.');
    } finally {
      setShowModal(false);
      setSelectedBonusId(null);
    }
  };

  const confirmDelete = async () => {
    if (!selectedBonusId) return;

    try {
      await deleteBonus(selectedBonusId).unwrap();

      toast.success('Bonus deleted successfully');
    } catch (error: any) {
      toast.error(error?.data?.message || 'Failed to delete bonus.');
    } finally {
      setShowModal(false);
      setSelectedBonusId(null);
    }
  };

  const handleCreateBonus = () => {
    setFormMode('create');
    setIsBonusFormOpen(true);
  };
  // ===== Columns =====
  const columns = useMemo<ColumnDef<BonusResponse>[]>(
    () => [
      {
        accessorKey: 'sno',
        header: 'S. No.',
        cell: ({ row }) => <span>{row.index + 1}</span>,
      },
      {
        accessorKey: 'category',
        header: 'Bonus Category',
      },
      {
        accessorKey: 'name',
        header: 'Bonus Name',
      },
      {
        accessorKey: 'minDepositAmount',
        header: 'Min Amount',
      },
      {
        accessorKey: 'approvalType',
        header: 'Approval Method',
      },
      {
        accessorKey: 'validity',
        header: 'Date Range',
        cell: ({ row }) => (
          <span>
            {moment(row.original.startDate).format('DD/MM/YYYY')} -{' '}
            {moment(row.original.endDate).format('DD/MM/YYYY')}
          </span>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => {
          const status = row.original.status;
          return (
            <button
              onClick={() => handleStatusChange(row.original.id!)}
              disabled={!canUpdate}
              className={`px-3 py-1 rounded-md text-xs font-medium shadow-md text-white ${
                status === 'Active'
                  ? 'bg-green2 hover:bg-green-700 disabled:hover:bg-green2'
                  : 'bg-red-500 hover:bg-red-600 disabled:hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-50'
              }`}
            >
              {status}
            </button>
          );
        },
      },
      {
        accessorKey: 'createdAt',
        header: 'Created',
        cell: ({ row }) => (
          <span>{moment(row.original.createdAt).format('DD/MM/YYYY HH:mm:ss')}</span>
        ),
      },
      {
        accessorKey: 'actions',
        header: 'Action',
        cell: ({ row }) => (
          <div className="flex gap-2">
            <button
              disabled={!canSeeDetailedView}
              onClick={() => handleView(row.original.id!)}
              className="border border-yellow-400 text-yellow-500 p-1 rounded hover:bg-yellow-500 hover:text-white transition disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Eye size={18} />
            </button>

            <button
              disabled={!canDelete}
              onClick={() => handleDelete(row.original.id!)}
              className="border border-red-400 text-red-500 p-1 rounded hover:bg-red-500 hover:text-white transition disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Trash2 size={18} />
            </button>
          </div>
        ),
      },
    ],
    [bonusDetails]
  );

  if (isBonusFormOpen)
    return (
      <Form
        onClose={() => {
          setIsBonusFormOpen(false);
          setSelectedBonusId(null);
        }}
        mode={formMode}
        bonusData={bonusDetails}
      />
    );

  return (
    <div className="padding">
      <Header
        title="Policy Management"
        showButton={canCreate}
        buttonLabel="Create"
        onButtonClick={handleCreateBonus}
      />

      {/* Filters */}
      <div className="flex flex-col gap-3 py-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Right Filters */}
        <div className="flex flex-wrap sm:flex-nowrap gap-3 w-full lg:w-auto">
          <Dropdown
            filterOptions={['All', 'JoiningBonus', 'DepositBonus', 'ReferralBonus']}
            title="Category"
            onFilterChange={(val) => setCategory(val)}
            width="w-48"
          />

          <Dropdown
            filterOptions={['All', 'Active', 'Inactive']}
            title="Status"
            onFilterChange={(val) => setStatus(val)}
            width="w-40"
          />
        </div>
        <div className="flex gap-2 ">
          {/* Search */}
          <input
            type="text"
            placeholder="Search Bonus"
            className="w-40 sm:w-60 lg:w-72 border px-3 py-2 rounded-md"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {/* <DateRangePicker
            value={selectedRange}
            onChange={(range) => setSelectedRange(range)}
            onApply={() => {}}
          /> */}
        </div>
      </div>
      {/* Table */}
      {/* <DataTable data={bonuses} columns={columns} variant="secondary" isLoading={isLoading} /> */}
      <ResponsiveDataTable
        data={bonuses ?? []}
        columns={columns}
        pinnedKeys={['name', 'category', 'validity', 'status']}
        actionKeys={['actions']}
        isLoading={isLoading}
        pageSize={pageSize}
        total
        // totals={totals}
      />

      {/* Pagination */}
      {pagination && (
        <div className="py-3">
          <Pagination
            currentPage={currentPage}
            totalItems={pagination.totalItems}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            onPageSizeChange={setPageSize}
            pageSizeOptions={[10, 25, 50]}
          />
        </div>
      )}

      {/* Confirmation Modal */}
      {showModal && (
        <ConfirmationModal
          onClose={() => setShowModal(false)}
          onConfirm={actionType === 'delete' ? confirmDelete : confirmStatusChange}
          message={
            actionType === 'delete'
              ? 'Are you sure you want to delete this bonus?'
              : 'Are you sure you want to change bonus status?'
          }
          confirmText="Yes"
          cancelText="No"
          isLoading={isDeleting || isUpdating}
        />
      )}
    </div>
  );
}

export default PolicyManagement;
