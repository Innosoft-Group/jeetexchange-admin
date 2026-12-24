import { DateRangePicker } from '@/components/common/DateRangePicker';
import Dropdown from '@/components/common/Dropdown';
import Header from '@/components/common/Header';
import Pagination from '@/components/common/Pagination';
import ResponsiveDataTable from '@/components/mobileCards/ResponsiveDataTable';
import { Input } from '@/components/ui/input';
import { Tabs } from '@/components/ui/tab';
import { usePermissions } from '@/context/PermissionContext';
import { useBussinessReports } from '@/hooks/Reporthooks/useBusinessReport';
import { RootState } from '@/store';
import { Upline } from '@/types';
import { formatNumberWithCommas, formatTimestamp, getProfitLossClass, getRoleBadge } from '@/utils';
import { BetListTab, BussinessReportTabs } from '@/utils/constent';
import { ColumnDef } from '@tanstack/react-table';
import { Search } from 'lucide-react';
import { useSelector } from 'react-redux';

export type ReportType = 'DEPOSIT' | 'WITHDRAW' | 'LOGIN' | 'ACTIVE_USER' | 'SIGNUP' | 'IDLE_USER';

const BussinessReports = () => {
  const {
    category,
    search,
    currentPage,
    pageSize,
    selectedRange,
    activeType,
    activeTab,
    tableData,
    totalItems,
    isLoading,
    isFetching,
    rotating,
    handleRefresh,
    handleCategoryChange,
    handleSearchChange,
    resetPage,
    setAppliedRange,
    setSelectedRange,
    setCurrentPage,
    handleTypeChange,
    handleTabChange,
    setPageSize,
    reportType,
    handleExport,
  } = useBussinessReports();
  const { hasModuleAccess } = usePermissions();
  const canDownloadReports = hasModuleAccess('MyReport', 'download');
  const loggedInRole = useSelector((state: RootState) => state.user.data?.role.name);
  const reportColumns: Record<ReportType, ColumnDef<any>[]> = {
    DEPOSIT: [
      {
        accessorKey: 'sno',
        header: 'S.No',
        meta: {
          align: 'center',
        },
        cell: ({ row }) => (
          <span className="flex-center">{(currentPage - 1) * pageSize + row.index + 1}</span>
        ),
      },
      ...(activeTab === 'Hierarchy'
        ? [
            {
              accessorKey: 'parent',
              header: 'Parent',
              cell: ({ row }) => {
                const { uplineDetails } = row.original;
                const { code, bg } = getRoleBadge(uplineDetails?.role || '');
                return (
                  <div className="flex items-center gap-1">
                    <div
                      className={`flex h-6 w-6 p-0.5 items-center justify-center rounded-lg ${bg}  text-white text-xs font-medium`}
                    >
                      {code}
                    </div>
                    <span className=" text-dark-gray2">{uplineDetails?.name}</span>
                  </div>
                );
              },
            } as ColumnDef<Upline>,
          ]
        : []),
      {
        accessorKey: 'username',
        header: 'Username',
        cell: ({ getValue }) => <span>{getValue<string>()}</span>,
      },
      {
        accessorKey: 'amount',
        header: 'Amount',
        meta: {
          align: 'center',
        },
        cell: ({ row }) => (
          <span className={`${getProfitLossClass(Number(row.original.amount))} sm:flex-center`}>
            {formatNumberWithCommas(row.original.amount)}
          </span>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Category',
        cell: ({ row }) => (
          <span className="px-2 capitalize py-px rounded text-xs bg-green2/10 border-green2 text-green2">
            {row.original.category}
          </span>
        ),
      },
      {
        accessorKey: 'subCategory',
        header: 'Subcategory',
        cell: ({ getValue }) => (
          <span className="px-2 py-1 rounded text-xs bg-purple-100 text-purple-700">
            {getValue<string>()}
          </span>
        ),
      },
      {
        accessorKey: 'actions',
        header: 'Transaction Date',
        cell: ({ row }) => (
          <span className="px-2 capitalize py-px rounded text-xs">
            {formatTimestamp(row.original.transactionDate)}
          </span>
        ),
      },
    ],
    WITHDRAW: [
      {
        accessorKey: 'sno',
        header: 'S.No',
        meta: {
          align: 'center',
        },
        cell: ({ row }) => (
          <span className="flex-center">{(currentPage - 1) * pageSize + row.index + 1}</span>
        ),
      },
      ...(activeTab === 'Hierarchy'
        ? [
            {
              accessorKey: 'parent',
              header: 'Parent',
              cell: ({ row }) => {
                const { uplineDetails } = row.original;
                const { code, bg } = getRoleBadge(uplineDetails?.role || '');
                return (
                  <div className="flex items-center gap-1">
                    <div
                      className={`flex h-6 w-6 p-0.5 items-center justify-center rounded-lg ${bg}  text-white text-xs font-medium`}
                    >
                      {code}
                    </div>
                    <span className=" text-dark-gray2">{uplineDetails?.name}</span>
                  </div>
                );
              },
            } as ColumnDef<Upline>,
          ]
        : []),
      {
        accessorKey: 'username',
        header: 'Username',
        cell: ({ getValue }) => <span>{getValue<string>()}</span>,
      },
      {
        accessorKey: 'amount',
        header: 'Withdraw Amount',
        meta: {
          align: 'center',
        },
        cell: ({ row }) => (
          <span className="text-red-600 sm:flex-center">
            {formatNumberWithCommas(row.original.amount)}
          </span>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Category',
        cell: ({ row }) => (
          <span className="px-2 py-px rounded text-xs bg-red-200 border border-red-600 text-red-600">
            {row.original.category}
          </span>
        ),
      },
      {
        accessorKey: 'actions',
        header: 'Transaction Date',
        cell: ({ row }) => (
          <span className="px-2 capitalize py-px rounded text-xs">
            {formatTimestamp(row.original.transactionDate)}
          </span>
        ),
      },
    ],
    LOGIN: [
      {
        accessorKey: 'sno',
        header: 'S.No',
        meta: {
          align: 'center',
        },
        cell: ({ row }) => (
          <span className="flex-center">{(currentPage - 1) * pageSize + row.index + 1}</span>
        ),
      },
      ...(activeTab === 'Hierarchy'
        ? [
            {
              accessorKey: 'parent',
              header: 'Parent',
              cell: ({ row }) => {
                const { uplineDetails } = row.original;
                const { code, bg } = getRoleBadge(uplineDetails?.role || '');
                return (
                  <div className="flex items-center gap-1">
                    <div
                      className={`flex h-6 w-6 p-0.5 items-center justify-center rounded-lg ${bg}  text-white text-xs font-medium`}
                    >
                      {code}
                    </div>
                    <span className=" text-dark-gray2">{uplineDetails?.name}</span>
                  </div>
                );
              },
            } as ColumnDef<Upline>,
          ]
        : []),
      {
        accessorKey: 'username',
        header: 'Username',
      },
      // {
      //   accessorKey: 'role',
      //   header: 'Role',
      //   cell: ({ row }) => {
      //     const role = row.original.role;
      //     const { code, bg } = getRoleBadge(role);

      //     return <span className={`px-2 py-1 rounded text-xs ${bg}`}>{code}</span>;
      //   },
      // },
      // {
      //   accessorKey: 'lastLoginTime',
      //   header: 'Login Date',
      //   cell: ({ getValue }) => {
      //     const value = getValue<string | null>();
      //     if (!value) return <span>-</span>;
      //     const date = new Date(value);
      //     return date.toLocaleString('en-IN', {
      //       day: '2-digit',
      //       month: 'short',
      //       year: 'numeric',
      //       hour: '2-digit',
      //       minute: '2-digit',
      //     });
      //   },
      // },
      {
        accessorKey: 'actions',
        header: 'Transaction Date',
        cell: ({ row }) => (
          <span className="px-2 capitalize py-px rounded text-xs">
            {formatTimestamp(row.original.lastLoginTime)}
          </span>
        ),
      },
    ],
    ACTIVE_USER: [
      {
        accessorKey: 'sno',
        header: 'S.No',
        meta: {
          align: 'center',
        },
        cell: ({ row }) => (
          <span className="flex-center">{(currentPage - 1) * pageSize + row.index + 1}</span>
        ),
      },
      ...(activeTab === 'Hierarchy'
        ? [
            {
              accessorKey: 'parent',
              header: 'Parent',
              cell: ({ row }) => {
                const { uplineDetails } = row.original;
                const { code, bg } = getRoleBadge(uplineDetails?.role || '');
                return (
                  <div className="flex items-center gap-1">
                    <div
                      className={`flex h-6 w-6 p-0.5 items-center justify-center rounded-lg ${bg}  text-white text-xs font-medium`}
                    >
                      {code}
                    </div>
                    <span className=" text-dark-gray2">{uplineDetails?.name}</span>
                  </div>
                );
              },
            } as ColumnDef<Upline>,
          ]
        : []),
      {
        accessorKey: 'username',
        header: 'Username',
      },
      // {
      //   accessorKey: 'role',
      //   header: 'Role',
      //   cell: ({ row }) => {
      //     const role = row.original.role;
      //     const { code, bg } = getRoleBadge(role);

      //     return <span className={`px-2 py-1 rounded text-xs text-white ${bg}`}>{code}</span>;
      //   },
      // },
      // {
      //   accessorKey: 'lastTransactionTime',
      //   header: 'Last Deposit Date',
      //   cell: ({ getValue }) => {
      //     const value = getValue<string | null>();
      //     if (!value) return <span>-</span>;
      //     const date = new Date(value);
      //     return date.toLocaleString('en-IN', {
      //       day: '2-digit',
      //       month: 'short',
      //       year: 'numeric',
      //       hour: '2-digit',
      //       minute: '2-digit',
      //     });
      //   },
      // },
      {
        accessorKey: 'actions',
        header: 'Transaction Date',
        cell: ({ row }) => (
          <span className="px-2 capitalize py-px rounded text-xs">
            {formatTimestamp(row.original.lastTransactionTime)}
          </span>
        ),
      },
    ],
    SIGNUP: [
      {
        accessorKey: 'sno',
        header: 'S.No',
        meta: {
          align: 'center',
        },
        cell: ({ row }) => (
          <span className="flex-center">{(currentPage - 1) * pageSize + row.index + 1}</span>
        ),
      },
      ...(activeTab === 'Hierarchy'
        ? [
            {
              accessorKey: 'parent',
              header: 'Parent',
              cell: ({ row }) => {
                const { uplineDetails } = row.original;
                const { code, bg } = getRoleBadge(uplineDetails?.role || '');
                return (
                  <div className="flex items-center gap-1">
                    <div
                      className={`flex h-6 w-6 p-0.5 items-center justify-center rounded-lg ${bg}  text-white text-xs font-medium`}
                    >
                      {code}
                    </div>
                    <span className=" text-dark-gray2">{uplineDetails?.name}</span>
                  </div>
                );
              },
            } as ColumnDef<Upline>,
          ]
        : []),
      {
        accessorKey: 'username',
        header: 'Username',
      },
      {
        accessorKey: 'mobile',
        header: 'Mobile No.',
        meta: {
          align: 'center',
        },
        cell: ({ getValue }) => <span className="flex-center">{getValue<string>()}</span>,
      },
      // {
      //   accessorKey: 'createdAt',
      //   header: 'Signup Date',
      //   cell: ({ getValue }) => {
      //     const value = getValue<string | null>();
      //     if (!value) return <span>-</span>;
      //     const date = new Date(value);
      //     return date.toLocaleString('en-IN', {
      //       day: '2-digit',
      //       month: 'short',
      //       year: 'numeric',
      //       hour: '2-digit',
      //       minute: '2-digit',
      //     });
      //   },
      // },
      {
        accessorKey: 'actions',
        header: 'Transaction Date',
        cell: ({ row }) => (
          <span className="px-2 capitalize py-px rounded text-xs">
            {formatTimestamp(row.original.createdAt)}
          </span>
        ),
      },
    ],
    IDLE_USER: [
      {
        accessorKey: 'sno',
        header: 'S.No',
        meta: {
          align: 'center',
        },
        cell: ({ row }) => (
          <span className="flex-center">{(currentPage - 1) * pageSize + row.index + 1}</span>
        ),
      },
      ...(activeTab === 'Hierarchy'
        ? [
            {
              accessorKey: 'parent',
              header: 'Parent',
              cell: ({ row }) => {
                const { uplineDetails } = row.original;
                const { code, bg } = getRoleBadge(uplineDetails?.role || '');
                return (
                  <div className="flex items-center gap-1">
                    <div
                      className={`flex h-6 w-6 p-0.5 items-center justify-center rounded-lg ${bg}  text-white text-xs font-medium`}
                    >
                      {code}
                    </div>
                    <span className=" text-dark-gray2">{uplineDetails?.name}</span>
                  </div>
                );
              },
            } as ColumnDef<Upline>,
          ]
        : []),
      {
        accessorKey: 'username',
        header: 'Username',
      },
      {
        accessorKey: 'actions',
        header: 'Mobile No.',
        meta: {
          align: 'center',
        },
        cell: ({ row }) => <span className="flex-center text-xs">{row.original.mobile}</span>,
      },
      {
        accessorKey: 'totalDeposits',
        header: 'Total Deposit',
        meta: {
          align: 'center',
        },
        cell: ({ row }) => (
          <span className="flex-center">{formatNumberWithCommas(row.original.totalDeposits)}</span>
        ),
      },
      {
        accessorKey: 'last_deposit_amount',
        header: 'Last Deposit Amount',
        meta: {
          align: 'center',
        },
        cell: ({ getValue }) => (
          <span className="flex-center">{formatNumberWithCommas(getValue<string>())}</span>
        ),
      },
      {
        accessorKey: 'last_deposit_date',
        header: 'Last Deposit Date',
        cell: ({ getValue }) => {
          const value = getValue<string | null>();
          if (!value) return <span>-</span>;
          const date = new Date(value);
          return date.toLocaleString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          });
        },
      },
    ],
  };

  return (
    <div className="padding">
      <Header
        title={`Business Reports ${category}`}
        showExport={true}
        isRefreshing={rotating}
        onRefresh={handleRefresh}
        handleExport={handleExport}
        canDownloadReports={canDownloadReports}
      />
      {/* Top Section */}
      <div className="flex gap-2 sm:gap-3 py-2 lg:flex-row lg:items-center lg:justify-between">
        {/* Search */}
        <div className="relative w-44 sm:w-60">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

          <Input
            type="text"
            placeholder="Search ..."
            className="w-full border-green bg-transparent pl-9 focus-visible:ring-green"
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
          />
        </div>

        {/* Date Picker */}
        <div className="w-full sm:w-fit">
          <DateRangePicker
            value={selectedRange}
            onChange={(newRange) => setSelectedRange(newRange)}
            onApply={() => {
              setAppliedRange(selectedRange);
              resetPage();
            }}
            className="w-fit ml-auto"
          />
        </div>
      </div>

      {/* Bottom Section */}
      <div className="flex flex-col gap-2 sm:gap-4 py-3 xl:flex-row xl:items-center xl:justify-between">
        {/* Tabs */}
        {loggedInRole !== 'MASTER' && (
          <div className="overflow-x-auto">
            <Tabs
              tabs={BetListTab}
              className="my-1 flex w-max gap-2.5 rounded-xl bg-green/25 p-1"
              ActivetabClassName="bg-light-green rounded-lg"
              activeTab={activeTab}
              onTabChange={handleTabChange}
            />
          </div>
        )}
        {/* Right Filters */}
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
          {/* Deposit Tabs */}
          {category === 'Deposit' && (
            <div className="overflow-x-auto">
              <Tabs
                tabs={BussinessReportTabs}
                className="flex w-max gap-2.5 rounded-xl bg-green/25 p-1"
                ActivetabClassName="bg-light-green rounded-lg"
                activeTab={activeType}
                onTabChange={handleTypeChange}
              />
            </div>
          )}

          {/* Category Dropdown */}
          <Dropdown
            filterOptions={[
              'Deposit',
              'Withdraw',
              'Logged in User',
              'Active User',
              'SignUp',
              'Idle Users',
            ]}
            onFilterChange={handleCategoryChange}
            title="Category"
            width="1"
            defaultValue={category}
          />
        </div>
      </div>
      {/* <DataTable
        data={tableData}
        columns={reportColumns[reportType]}
        variant="secondary"
        isLoading={isLoading || isFetching}
      />{' '} */}
      <ResponsiveDataTable
        data={tableData ?? []}
        columns={reportColumns[reportType]}
        pinnedKeys={['username', 'parent', 'amount', 'subCategory', 'status']}
        actionKeys={['actions']}
        isLoading={isLoading || isFetching}
        pageSize={pageSize}
      />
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
    </div>
  );
};

export default BussinessReports;
