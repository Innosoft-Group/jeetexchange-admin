import { DateRangePicker } from '@/components/common/DateRangePicker';
import Dropdown from '@/components/common/Dropdown';
import Header from '@/components/common/Header';
import Pagination from '@/components/common/Pagination';
import ResponsiveDataTable from '@/components/mobileCards/ResponsiveDataTable';
import { Input } from '@/components/ui/input';
import { Tabs } from '@/components/ui/tab';
import { usePermissions } from '@/context/PermissionContext';
import { useClipboard } from '@/hooks';
import { useGetGameTransactionsQuery, useGetMyTransactionsQuery } from '@/store/api/commonApi';
import { useExportAccountStatementMutation } from '@/store/api/ExportApi';
import {
  debounce,
  formatContextLabel,
  formatNumberWithCommas,
  showToastMessage,
  useRefresh,
} from '@/utils';
import { transectiionTypes } from '@/utils/constent';
import { formatReadableDateTime } from '@/utils/dateutils';
import { ColumnDef } from '@tanstack/react-table';
import dayjs from 'dayjs';
import { Copy, Search } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
const contextOptions = ['ALL', 'Deposit', 'Withdrawal', 'Bonus'];

const contextOptionsForGameTransaction = [
  'ALL',
  'Won',
  'Lost',
  'Rollback',
  'Bet',
  // 'CasinoBetRefund',
];

// type (Debit / Credit)
const typeOptions = ['ALL', 'Debit', 'Credit'];

const statusStyles: Record<string, string> = {
  pending: 'bg-yellow-50 text-yellow-600 border border-yellow-300',
  confirmed: 'bg-blue/10 text-blue border border-blue/30',
  approved: 'bg-green/10 text-green border border-green/20',
  failed: 'bg-red-100 text-red-600 border border-red-300',
  rejected: 'bg-red-100 text-red-600 border border-red-300',
};
type TabType = 'Deposit/Withdraw' | 'Game Transaction';
const RoleWiseAccountStatement = () => {
  const [context, setContext] = useState<'ALL' | string>('ALL');
  const [type, setType] = useState<string>('ALL');

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedRange, setSelectedRange] = useState<any>(null);
  const [appliedRange, setAppliedRange] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<TabType>('Deposit/Withdraw');
  const [search, setSearch] = useState('');
  const { copy } = useClipboard();
  const { hasModuleAccess } = usePermissions();
  const canDownloadReports = hasModuleAccess('Account Statement', 'download');

  const commonParams = {
    page: currentPage,
    limit: pageSize,
    context: context !== 'ALL' ? context : undefined,
    type: type !== 'ALL' ? type : undefined,
    search: search,
    ...(appliedRange?.from
      ? { fromDate: dayjs(appliedRange.from).startOf('day').toISOString() }
      : {}),
    ...(appliedRange?.to ? { toDate: dayjs(appliedRange.to).endOf('day').toISOString() } : {}),
  };
  const isGameTab = activeTab === 'Game Transaction';

  const {
    data: depositWithdrawData,
    isLoading: isDepositLoading,
    refetch: refetchDeposit,
    isFetching: isDepositFetching,
  } = useGetMyTransactionsQuery(commonParams, {
    skip: isGameTab,
  });

  const {
    data: gameTransactionData,
    isLoading: isGameLoading,
    refetch: refetchGame,
    isFetching: isGameFetching,
  } = useGetGameTransactionsQuery(commonParams, {
    skip: !isGameTab,
  });

  const tableData = isGameTab
    ? (gameTransactionData?.transactions ?? [])
    : (depositWithdrawData?.data ?? []);

  const paginationData = isGameTab
    ? gameTransactionData?.pagination
    : depositWithdrawData?.pagination;

  const isLoading = isGameTab ? isGameLoading : isDepositLoading;
  const isFetching = isGameTab ? isGameFetching : isDepositFetching;

  const refetch = isGameTab ? refetchGame : refetchDeposit;

  const transactionColumns = (): ColumnDef<any>[] => [
    {
      accessorKey: 'sno',
      header: 'Transaction Id',
      cell: ({ row }) => (
        <span className="inline-flex items-center gap-2 max-w-[150px]">
          <span className="truncate">{formatNumberWithCommas(row.original.id) ?? '--'}</span>
          <button onClick={() => copy(row?.original.id)}>
            <Copy className="h-4 w-4 text-gray" />
          </button>
        </span>
      ),
    },
    {
      accessorKey: 'username',
      header: 'Transaction Time',
      cell: ({ row }) => formatReadableDateTime(row.original.timestamp),
    },
    ...(isGameTab
      ? [
          {
            header: 'Player',
            cell: ({ row }: { row: any }) => row.original.username,
          },
        ]
      : []),
    {
      header: 'Description',
      cell: ({ row }) => (row?.original?.narration ? row.original.narration : '--'),
    },
    {
      accessorKey: 'status',
      header: 'Type',
      cell: ({ row }) => {
        const type = row.original?.type ? row.original.type?.toLowerCase() : '';

        const styles =
          type === 'credit'
            ? 'bg-green/10 text-green2 border border-green2'
            : type === 'debit'
              ? 'bg-red-50 text-red-500 border border-red-500'
              : 'bg-gray-100 text-gray-600';

        return (
          <span
            className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold capitalize ${styles}`}
          >
            {type ?? '--'}
          </span>
        );
      },
    },
    {
      accessorKey: 'amount',
      header: 'Amount',
      cell: ({ row }) => {
        const type = row.original?.type ? row.original.type?.toLowerCase() : '';

        return (
          <span
            className={`font-semibold ${
              type === 'credit'
                ? 'text-green2'
                : type === 'debit'
                  ? 'text-red-500'
                  : 'text-gray-700'
            }`}
          >
            {`${type === 'debit' ? '-' : '+'}${formatNumberWithCommas(row.original?.amount) || 0}`}
          </span>
        );
      },
    },
    {
      accessorKey: 'context',
      header: 'Context',
      cell: ({ row }) => (
        <span className="capitalize">{formatContextLabel(row.original.context)}</span>
      ),
    },
    {
      header: 'Status',
      cell: ({ row }) => {
        const status = row?.original?.status ? row?.original?.status?.toLowerCase() : '';
        if (!status) return '--';

        const styleClass = statusStyles[status] ?? 'text-gray-600 bg-gray-200';

        return (
          <span
            className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold capitalize ${styleClass}`}
          >
            {status}
          </span>
        );
      },
    },
    {
      accessorKey: 'availableBalance',
      header: 'Balance',
      cell: ({ row }) => <span>{formatNumberWithCommas(row.original?.availableBalance) || 0}</span>,
    },
    ...(activeTab === 'Deposit/Withdraw'
      ? [
          {
            accessorKey: 'actions',
            header: 'From/To',
            meta: { align: 'center' },
            cell: ({ row }: { row: any }) => (
              <span className="flex-center text-xs">
                {row.original.fromAccount && row.original.toAccount ? (
                  <span>
                    {row.original.fromAccount}
                    <span className="text-xl">{' → '}</span>
                    {row.original.toAccount}
                  </span>
                ) : (
                  '--'
                )}
              </span>
            ),
          },
        ]
      : []),
  ];

  const columns = useMemo(() => transactionColumns(), [activeTab]);
  const { handleRefresh, rotating } = useRefresh(refetch);

  const [exportAccountStatement] = useExportAccountStatementMutation();
  const handleExport = async (format: string) => {
    if (tableData?.length === 0) {
      return showToastMessage('error', 'No Data To Export');
    }
    try {
      const userTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const result = await exportAccountStatement({
        context: context !== 'ALL' ? context : undefined,
        type: type !== 'ALL' ? type : undefined,
        fromDate: appliedRange?.from,
        toDate: appliedRange?.to,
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

  useEffect(() => {
    setContext('ALL');
    setType('ALL');
    setCurrentPage(1);
  }, [activeTab]);

  const finalContext = isGameTab ? contextOptionsForGameTransaction : contextOptions;

  const debouncedSearch = useRef(
    debounce((value: string) => {
      setSearch(value);
    }, 500)
  ).current;
  const resetFilters = useCallback(() => {
    setCurrentPage(1);
    setType('ALL');
    setContext('ALL');
    setAppliedRange(undefined);
    setSelectedRange({ from: undefined, to: undefined });
    setSearch('');
  }, []);
  return (
    <div className="padding">
      <Header
        title="Account Statement"
        showExport
        onRefresh={handleRefresh}
        isRefreshing={rotating}
        handleExport={handleExport}
        canDownloadReports={canDownloadReports}
      />

      <div className="flex flex-col gap-4 py-4 xl:flex-row xl:items-start xl:justify-between">
        {/* Left Section */}
        <div className="flex flex-col gap-3">
          {/* Filters */}
          <div className="flex gap-3 ">
            {/* Context Filter */}
            <Dropdown
              title="Context"
              width="w-56"
              filterOptions={finalContext}
              onFilterChange={(v) => {
                setContext(v);
                setCurrentPage(1);
              }}
              defaultValue={context}
            />

            {/* Type Filter */}
            <Dropdown
              title="Type"
              width="w-44"
              filterOptions={typeOptions}
              onFilterChange={(v) => {
                setType(v);
                setCurrentPage(1);
              }}
              defaultValue={type}
            />
          </div>

          {/* Search */}
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

            <Input
              type="text"
              placeholder="Search by user name..."
              className="w-full border-green bg-transparent pl-9 text-dark-gray focus-visible:ring-green"
              onChange={(e) => {
                debouncedSearch?.(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>
        </div>

        {/* Date Filter */}
        <div className="w-full sm:w-fit">
          <DateRangePicker
            value={selectedRange}
            onChange={setSelectedRange}
            onApply={() => {
              setAppliedRange(selectedRange);
              setCurrentPage(1);
            }}
            className="w-fit"
          />
        </div>
      </div>
      <Tabs
        tabs={transectiionTypes}
        activeTab={activeTab}
        onTabChange={(tab) => {
          if (tab !== activeTab) {
            setActiveTab(tab);
            resetFilters();
          }
        }}
        ActivetabClassName="rounded-lg"
        className="flex gap-1 bg-green3 rounded-xl p-1 w-fit mb-6"
      />
      {/* <DataTable
        data={tableData}
        columns={columns}
        pageSize={pageSize}
        isLoading={isLoading || isFetching}
        variant="secondary"
      /> */}
      <ResponsiveDataTable
        data={tableData ?? []}
        columns={columns}
        pinnedKeys={['username', 'amount', 'context', 'availableBalance', 'status']}
        actionKeys={['actions']}
        isLoading={isFetching || isLoading}
        pageSize={pageSize}
        total
        // totals={totals}
      />

      <div className="py-8">
        <Pagination
          currentPage={currentPage}
          totalItems={paginationData?.totalItems ?? 0}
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

export default RoleWiseAccountStatement;
