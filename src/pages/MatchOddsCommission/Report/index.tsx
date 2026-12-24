import { useState } from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { subDays } from 'date-fns';
import Header from '@/components/common/Header';
import Pagination from '@/components/common/Pagination';
import { Modal } from '@/components/common/Modal';
import { Button } from '@/components/ui/button';
import Dropdown from '@/components/common/Dropdown';
import { DateRange, DateRangePicker } from '@/components/common/DateRangePicker';
import ResponsiveDataTable from '@/components/mobileCards/ResponsiveDataTable';
import {
  useGetMatchOddsCommissionReportsQuery,
  useReprocessMatchOddsCommissionMutation,
} from '@/store/api/matchOddsCommissionApi';
import { handleApiError } from '@/store/api/apiErrorHandler';
import { formatNumberWithCommas, formatTimestamp, showToastMessage, useRefresh } from '@/utils';
import { MatchOddsCommissionReportItem } from '@/types';

const statusClass = (status: string) => {
  switch (status) {
    case 'Paid':
      return ' text-black';
    case 'Pending':
      return ' text-black';
    case 'Skipped':
      return ' text-black';
    default:
      return ' text-black';
  }
};

const MatchOddsCommissionReport = () => {
  const today = new Date();
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedRange, setSelectedRange] = useState<DateRange | undefined>({
    from: subDays(today, 6),
    to: today,
  });
  const [appliedRange, setAppliedRange] = useState<DateRange | undefined>({
    from: subDays(today, 6),
    to: today,
  });
  const [statusFilter, setStatusFilter] = useState('All');

  const resetPage = () => setCurrentPage(1);

  const { data, isLoading, isFetching, refetch } = useGetMatchOddsCommissionReportsQuery({
    page: currentPage,
    limit: pageSize,
    fromDate: appliedRange?.from?.toISOString(),
    toDate: appliedRange?.to?.toISOString(),
    status: statusFilter === 'All' ? '' : statusFilter,
  });

  const { rotating, handleRefresh } = useRefresh(refetch);

  const [showReprocessConfirm, setShowReprocessConfirm] = useState(false);
  const [reprocessCommission, { isLoading: isReprocessing }] =
    useReprocessMatchOddsCommissionMutation();

  const handleReprocess = async () => {
    try {
      await reprocessCommission().unwrap();
      showToastMessage('success', 'Commission reprocessed successfully!');
      setShowReprocessConfirm(false);
    } catch (err) {
      handleApiError(err, 'Failed to reprocess commission');
    }
  };

  const reportList = data?.data ?? [];
  const totalItems = data?.meta?.total ?? 0;
  const summary = data?.summary;

  const columns: ColumnDef<MatchOddsCommissionReportItem>[] = [
    {
      id: 'sno',
      header: 'S.No',
      cell: ({ row }) => (currentPage - 1) * pageSize + row.index + 1,
    },
    {
      id: 'user',
      header: 'User',
      cell: ({ row }) => {
        const user = row.original.user;
        const fullName = [user.firstname, user.lastname].filter(Boolean).join(' ');
        return (
          <div>
            <p className="font-medium">{user.username}</p>
            {fullName && <p className="text-xs text-gray-500">{fullName}</p>}
          </div>
        );
      },
    },

    {
      id: 'market',
      header: 'Market',
      cell: ({ row }) => {
        const bet = row.original.bet;
        return (
          <div>
            <p className="font-medium">{bet.marketName}</p>
            <p className="text-xs text-gray-500">{bet.marketType}</p>
          </div>
        );
      },
    },
    {
      id: 'betAmount',
      header: 'Bet Amount',
      cell: ({ row }) => `₹${formatNumberWithCommas(row.original.bet.amount)}`,
    },
    {
      id: 'payout',
      header: 'Payout',
      cell: ({ row }) => `₹${formatNumberWithCommas(row.original.bet.payout)}`,
    },
    {
      accessorKey: 'grossWinning',
      header: 'Gross Winning',
      cell: ({ row }) => `₹${formatNumberWithCommas(row.original.grossWinning)}`,
    },
    {
      accessorKey: 'commissionPercent',
      header: 'Commission %',
      cell: ({ row }) => `${row.original.commissionPercent}%`,
    },
    {
      accessorKey: 'commissionAmount',
      header: 'Commission Amount',
      cell: ({ row }) => `₹${formatNumberWithCommas(row.original.commissionAmount)}`,
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => (
        <span
          className={`inline-block whitespace-nowrap px-3 py-1 rounded text-sm font-medium ${statusClass(row.original.status)}`}
        >
          {row.original.status}
        </span>
      ),
    },
    {
      id: 'settledAt',
      header: 'Settled At',
      cell: ({ row }) => formatTimestamp(row.original.bet.settledAt),
    },
  ];

  return (
    <div className="padding">
      <Header title="Commission Report" onRefresh={handleRefresh} isRefreshing={rotating} />

      <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-lg border bg-white p-4">
          <p className="text-xs text-gray-500">Total Commission Collected</p>
          <p className="mt-1 font-semibold text-black">
            ₹{formatNumberWithCommas(summary?.totalCommissionCollected)}
          </p>
        </div>
        <div className="rounded-lg border bg-white p-4">
          <p className="text-xs text-gray-500">Total Gross Winning</p>
          <p className="mt-1 font-semibold text-black">
            ₹{formatNumberWithCommas(summary?.totalGrossWinning)}
          </p>
        </div>
        <div className="rounded-lg border bg-white p-4">
          <p className="text-xs text-gray-500">Total Paid Count</p>
          <p className="mt-1 font-semibold text-black">{summary?.totalPaidCount ?? 0}</p>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
        <Dropdown
          title="Status"
          filterOptions={['All', 'Paid', 'Skipped', 'Rolledback']}
          defaultValue={statusFilter}
          onFilterChange={(selected) => {
            setStatusFilter(selected);
            resetPage();
          }}
          style="w-full sm:w-auto py-2.5 rounded-xl"
          width="w-full sm:w-[180px]"
        />
        <DateRangePicker
          value={selectedRange}
          onChange={(newRange) => setSelectedRange(newRange)}
          onApply={() => {
            setAppliedRange(selectedRange);
            resetPage();
          }}
          className="w-[300px] max-sm:w-fit"
        />
      </div>

      <div className="mt-4">
        <ResponsiveDataTable<MatchOddsCommissionReportItem>
          data={reportList}
          columns={columns}
          pinnedKeys={['user', 'commissionAmount', 'status']}
          isLoading={isLoading || isFetching}
        />
      </div>

      <Pagination
        currentPage={currentPage}
        totalItems={totalItems}
        pageSize={pageSize}
        onPageChange={setCurrentPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          resetPage();
        }}
        pageSizeOptions={[10, 25, 50, 100]}
      />

      <Modal
        open={showReprocessConfirm}
        onOpenChange={setShowReprocessConfirm}
        title="Give Manual Commission"
      >
        <div className="space-y-4 p-2">
          <p className="text-sm text-textcolor">
            Are you sure you want to manually trigger commission reprocessing? This will process all
            pending/skipped bets.
          </p>
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setShowReprocessConfirm(false)}
              disabled={isReprocessing}
            >
              Cancel
            </Button>
            <Button onClick={handleReprocess} disabled={isReprocessing}>
              {isReprocessing ? 'Processing...' : 'Yes, Proceed'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default MatchOddsCommissionReport;
