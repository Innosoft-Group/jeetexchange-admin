import { useMemo, useState } from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { X } from 'lucide-react';
import Pagination from '@/components/common/Pagination';
import Dropdown from '@/components/common/Dropdown';
import { InstallmentRows } from './components/InstallmentDropdown';
import moment from 'moment';
import Header from '@/components/common/Header';
import { DateRange, DateRangePicker } from '@/components/common/DateRangePicker';
import { Modal } from '@/components/common/Modal';
import ResponsiveDataTable from '@/components/mobileCards/ResponsiveDataTable';

import {
  ApprovalType,
  BonusApplicantItem,
  BonusApplicantStatus,
  BonusCategory,
  ReleaseType,
} from '@/types/bonus';
import dayjs from 'dayjs';
import toast from 'react-hot-toast';
import ReasonModal from './components/ReasonModal';
import { showToastMessage } from '@/utils';
import { useExportBonusStatementMutation } from '@/store/api/ExportApi';
import {
  useApproveRejectInstallmentMutation,
  useGetBonusApplicantsQuery,
} from '@/store/api/bonsuApi';

const BonusStatement = () => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('ALL');
  const [status, setStatus] = useState<string>('ALL');
  const [releaseType, setReleaseType] = useState<string>('ALL');
  const [approvalType, setApprovalType] = useState<string>('ALL');
  const [exportBonusStatement] = useExportBonusStatementMutation();

  const [selectedRange, setSelectedRange] = useState<DateRange | undefined>({
    from: dayjs().startOf('day').subtract(6, 'day').toDate(),
    to: dayjs().endOf('day').toDate(),
  });

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [installmentApplicantId, setInstallmentApplicantId] = useState<number | null>(null);

  // Modal and action states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isReason, setIsReason] = useState(false);
  const [reason, setReason] = useState('');
  const [loadingApplicantId, setLoadingApplicantId] = useState<number | null>(null);
  const [selectedApplicantId, setSelectedApplicantId] = useState<number | null>(null);
  const [selectedInstallmentId, setSelectedInstallmentId] = useState<number | null>(null);

  // API CALL
  const [approveRejectInstallment] = useApproveRejectInstallmentMutation();
  const { data, isFetching, refetch } = useGetBonusApplicantsQuery({
    page: currentPage,
    limit: pageSize,
    search: search || undefined,
    category: category !== 'ALL' ? (category as BonusCategory) : undefined,
    status: status !== 'ALL' ? (status as BonusApplicantStatus) : undefined,
    releaseType: releaseType !== 'ALL' ? (releaseType as ReleaseType) : undefined,
    fromDate: selectedRange?.from
      ? dayjs(selectedRange.from).startOf('day').toISOString()
      : undefined,
    toDate: selectedRange?.to ? dayjs(selectedRange.to).endOf('day').toISOString() : undefined,
    approvalType: approvalType !== 'ALL' ? (approvalType as ApprovalType) : undefined,
  });

  const bonusApplicants = data?.bonusApplicants ?? [];
  const pagination = data?.pagination;
  const installmentApplicant = bonusApplicants.find((item) => item.id === installmentApplicantId);

  const openInstallments = (item: BonusApplicantItem) => {
    setInstallmentApplicantId(item.id);
  };

  const handleApproval = async (
    action: 'approve' | 'reject',
    applicantId: number,
    installmentId?: number
  ) => {
    // const toastId = 'approval';
    setLoadingApplicantId(applicantId);

    try {
      const payload: {
        id: number;
        status?: string;
        reason?: string | undefined;
        installmentId?: number | undefined;
      } = {
        id: applicantId,
        status: action === 'approve' ? 'APPROVED' : 'REJECTED',
      };

      if (action === 'reject' && reason) {
        payload.reason = reason;
      }

      if (installmentId) {
        payload.installmentId = installmentId;
      }

      await approveRejectInstallment({
        ...payload,
      }).unwrap();

      toast.success(`${action === 'approve' ? 'Approved' : 'Rejected'} successfully`);

      refetch();
    } catch (error: any) {
      toast.error(error?.data?.message || 'Action failed');
    } finally {
      setLoadingApplicantId(null);
      setSelectedApplicantId(null);
      setSelectedInstallmentId(null);
      setReason('');
      setIsModalOpen(false);
      setIsReason(false);
    }
  };

  const handleRejectClick = (applicantId: number, installmentId?: number) => {
    setSelectedApplicantId(applicantId);
    setSelectedInstallmentId(installmentId || null);
    setIsReason(true);
    setIsModalOpen(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'CLAIMED':
        return 'text-blue bg-blue/30';
      case 'PENDING':
        return 'text-yellow-600 bg-yellow-100 border';
      case 'EXPIRED':
        return 'text-red-500 bg-red-100';
      case 'REJECTED':
        return 'text-red-600 bg-red-100';
      case 'APPROVED':
        return 'text-green-700 bg-green-100';
      case 'COMPLETED':
        return 'text-emerald-700 bg-emerald-100';
      default:
        return 'text-gray-500 bg-gray-500/30';
    }
  };

  const handleExport = async (format: string) => {
    if (data?.bonusApplicants?.length === 0) {
      return showToastMessage('error', 'No Data To Export');
    }
    try {
      const userTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const result = await exportBonusStatement({
        search: search || undefined,
        category: category !== 'ALL' ? (category as BonusCategory) : undefined,
        status: status !== 'ALL' ? (status as BonusApplicantStatus) : undefined,
        releaseType: releaseType !== 'ALL' ? (releaseType as ReleaseType) : undefined,
        fromDate: selectedRange?.from
          ? dayjs(selectedRange.from).startOf('day').toISOString()
          : undefined,
        toDate: selectedRange?.to ? dayjs(selectedRange.to).endOf('day').toISOString() : undefined,
        approvalType: approvalType !== 'ALL' ? (approvalType as ApprovalType) : undefined,
        exportFormat: format,
        timezone: userTimezone,
      }).unwrap();
      if (result.success) {
        showToastMessage('success', 'File Export Successfully');
      } else {
        showToastMessage('error', result.message || 'Failted To Export');
      }
    } catch (err) {
      showToastMessage('error', 'Export failed');
    }
  };

  const columns = useMemo<ColumnDef<BonusApplicantItem>[]>(
    () => [
      {
        accessorKey: 'sno',
        header: 'S. No.',
        cell: ({ row }) => <span>{(currentPage - 1) * pageSize + row.index + 1}</span>,
      },
      {
        accessorKey: 'username',
        header: 'Username',
        cell: ({ row }) => <span>{row.original.user.username}</span>,
      },
      {
        accessorKey: 'bonusName',
        header: 'Bonus Name',
        cell: ({ row }) => <span>{row.original.bonus.name}</span>,
      },
      {
        accessorKey: 'bonusId',
        header: 'Bonus ID',
        cell: ({ row }) => <span>{row.original.bonus.id}</span>,
      },
      {
        accessorKey: 'category',
        header: 'Category',
        cell: ({ row }) => <span>{row.original.bonus.category}</span>,
      },
      {
        accessorKey: 'releaseType',
        header: 'Release Type',
        cell: ({ row }) => <span>{row.original.bonus.releaseType}</span>,
      },
      {
        accessorKey: 'awardedAmount',
        header: 'Awarded Amount',
      },
      {
        accessorKey: 'turnover',
        header: 'Turnover (Completed / Required)',
        cell: ({ row }) => (
          <span>
            {row.original.turnoverCompleted}/{row.original.turnoverRequired}
          </span>
        ),
      },
      {
        accessorKey: 'installments',
        header: 'Installments',
        cell: ({ row }) => {
          const item = row.original;
          return (
            <div className="flex justify-center">
              {(item?.bonus?.installments ?? 0) > 1 ? (
                <button
                  onClick={() => openInstallments(item)}
                  className="bg-yellow-600 text-white rounded-md px-3 py-1.5"
                >
                  {item.bonus.installments}
                </button>
              ) : (
                <span>{item.bonus.installments}</span>
              )}
            </div>
          );
        },
      },
      {
        accessorKey: 'awardedAt',
        header: 'Awarded At',
        cell: ({ row }) =>
          moment(row.original.awardedAt).isValid()
            ? moment(row.original.awardedAt).format('DD/MM/YYYY HH:mm')
            : '-',
      },
      {
        accessorKey: 'expireAt',
        header: 'Expire At',
        cell: ({ row }) =>
          moment(row.original.expireAt).isValid()
            ? moment(row.original.expireAt).format('DD/MM/YYYY HH:mm')
            : '-',
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => {
          const item = row.original;
          return item.status === 'COMPLETED' && item.installments.length <= 1 ? (
            <div className="flex gap-2 justify-center">
              <button
                onClick={() => handleApproval('approve', item.id)}
                disabled={loadingApplicantId === item.id}
                className="px-3 py-1 rounded-md font-semibold bg-green-500 hover:bg-green-600 text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {loadingApplicantId === item.id ? 'Loading...' : 'Approve'}
              </button>
              <button
                onClick={() => handleRejectClick(item.id)}
                disabled={loadingApplicantId === item.id}
                className="px-3 py-1 rounded-md font-semibold bg-red-500 hover:bg-red-600 text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Reject
              </button>
            </div>
          ) : item.installments.length > 1 ? (
            <button
              onClick={() => openInstallments(item)}
              className={`px-2 py-1 rounded-md text-white font-semibold ${
                item.installments.some((inst) => inst.status === 'COMPLETED')
                  ? 'bg-green-500 hover:bg-green-600'
                  : 'bg-yellow-500 hover:bg-yellow-600'
              }`}
            >
              View Installments
            </button>
          ) : (
            <span
              className={`font-semibold rounded-full px-2 py-0.5 ${getStatusColor(item.status)}`}
            >
              {item.status}
            </span>
          );
        },
      },
    ],
    [currentPage, pageSize, loadingApplicantId]
  );

  return (
    <div className="p-6">
      <Header
        title="Bonus Statement"
        showExport={true}
        handleExport={handleExport}
        onRefresh={() => refetch()}
      />

      {/* Filters */}
      <div className="flex flex-col gap-3 py-4 lg:flex-row lg:items-center lg:justify-between lg:flex-wrap">
        <input
          type="text"
          placeholder="Search User"
          className="w-full sm:w-auto border border-yellow-500 px-3 py-2 rounded-md  focus:border-yellow-500 focus:outline-none"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="flex flex-wrap gap-3">
          <Dropdown
            filterOptions={['ALL', 'JoiningBonus', 'DepositBonus', 'ReferralBonus']}
            title="Category"
            onFilterChange={(val) => setCategory(val)}
            width="w-full sm:w-[180px]"
          />

          <Dropdown
            filterOptions={[
              'ALL',
              'PENDING',
              'APPROVED',
              'REJECTED',
              'ACTIVE',
              'COMPLETED',
              'CANCELLED',
              'EXPIRED',
              'CLAIMED',
            ]}
            title="Status"
            onFilterChange={(val) => setStatus(val)}
            width="w-full sm:w-[180px]"
          />

          <Dropdown
            filterOptions={['ALL', 'FIXED', 'PERCENTAGE']}
            title="Release Type"
            onFilterChange={(val) => setReleaseType(val)}
            width="w-full sm:w-[240px]"
          />

          <Dropdown
            filterOptions={['ALL', 'AUTO', 'MANUAL']}
            title="Approval Type"
            onFilterChange={(val) => setApprovalType(val)}
            width="w-full sm:w-[240px]"
          />
        </div>
      </div>

      <DateRangePicker
        value={selectedRange}
        onChange={(range) => setSelectedRange(range)}
        onApply={() => {}}
        className="w-full sm:w-max sm:ml-auto"
      />

      {/* Table */}
      <div className="py-3">
        <ResponsiveDataTable
          data={bonusApplicants}
          columns={columns}
          pinnedKeys={['username', 'bonusName', 'awardedAmount']}
          actionKeys={['status']}
          isLoading={isFetching}
          pageSize={pageSize}
        />
      </div>

      {/* Pagination */}
      <div className="py-3">
        <Pagination
          currentPage={currentPage}
          totalItems={pagination?.totalItems ?? 0}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={setPageSize}
          pageSizeOptions={[10, 25, 50]}
        />
      </div>

      {/* Confirm Modal */}
      {isModalOpen && (
        <ReasonModal
          loading={loadingApplicantId !== null}
          isOpen={isModalOpen}
          isReason={isReason}
          onClose={() => {
            setIsModalOpen(false);
            setIsReason(false);
            setReason('');
            setSelectedApplicantId(null);
            setSelectedInstallmentId(null);
          }}
          onConfirm={() => {
            if (selectedApplicantId) {
              handleApproval('reject', selectedApplicantId, selectedInstallmentId || undefined);
            }
          }}
          reason={reason}
          setReason={setReason}
        />
      )}

      {/* Installments Modal */}
      <Modal
        open={!!installmentApplicant}
        onOpenChange={(open) => !open && setInstallmentApplicantId(null)}
        title="Installments"
        closeBtn={<X size={20} />}
      >
        {installmentApplicant && (
          <InstallmentRows
            installments={installmentApplicant.installments}
            turnoverRequired={installmentApplicant.turnoverRequired}
            bonusId={installmentApplicant.id}
            handleApproval={handleApproval}
            handleRejectClick={handleRejectClick}
            loadingApplicantId={loadingApplicantId}
          />
        )}
      </Modal>
    </div>
  );
};

export default BonusStatement;
