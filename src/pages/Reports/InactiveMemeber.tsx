import DataTable from '@/components/common/DataTable';
import { DateRange, DateRangePicker } from '@/components/common/DateRangePicker';
import Header from '@/components/common/Header';
import Pagination from '@/components/common/Pagination';
import { Input } from '@/components/ui/input';
import { Tabs } from '@/components/ui/tab';
import { useDebounce } from '@/hooks/debounce';
import { useRoleCheck } from '@/hooks/useRoleCheck';
import { RootState } from '@/store';
import { useChangeStatusMutation, useGetMembersQuery } from '@/store/api/DownlineApi';
import { useExportInactiveUserMutation } from '@/store/api/ExportApi';
import { Member } from '@/types';
import {
  formatNumberWithCommas,
  getErrorMessage,
  getRoleBadge,
  showToastMessage,
  useRefresh,
  useRoleIds,
} from '@/utils';
import { InactiveMemberTab } from '@/utils/constent';
import { ColumnDef } from '@tanstack/react-table';
import { subDays } from 'date-fns';
import { Search } from 'lucide-react';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';

const InactiveMemerList = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const { isOwner } = useRoleCheck();
  const loggedInRole = useSelector((state: RootState) => state.user.data?.role);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 500);
  const { superAdminID, adminID, superMasterId, masterId, userId } = useRoleIds();
  const roleId = isOwner
    ? superAdminID
    : loggedInRole?.name === 'SUPER ADMIN'
      ? adminID
      : loggedInRole?.name === 'ADMIN'
        ? superMasterId
        : loggedInRole?.name === 'SUPER MASTER'
          ? masterId
          : loggedInRole?.name === 'MASTER' && userId;
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') ?? 'Direct';
  const resetPage = () => setCurrentPage(1);
  const today = new Date();
  const [appliedRange, setAppliedRange] = useState<DateRange | undefined>({
    from: subDays(today, 6),
    to: today,
  });
  const [selectedRange, setSelectedRange] = useState<DateRange | undefined>({
    from: subDays(today, 6),
    to: today,
  });
  const [exportInativeUser] = useExportInactiveUserMutation();
  const handleTabChange = (tabId: string) => {
    setSearchParams((prev) => {
      const params = new URLSearchParams(prev);
      params.set('tab', tabId);
      setCurrentPage(1);
      return params;
    });
  };

  const { data, isLoading, isFetching, refetch } = useGetMembersQuery({
    rollId: activeTab === 'Hierarchy' ? Number(roleId) : Number(userId),
    level: 1,
    status: 'Inactive',
    page: currentPage,
    limit: pageSize,
    username: debouncedSearch,
    fromDate: appliedRange?.from?.toISOString(),
    toDate: appliedRange?.to?.toISOString(),
  });

  const inactiveMember = data?.downlineUsers ?? [];
  const totalItems = data?.pagination?.totalItems || 0;

  const [changeStatus] = useChangeStatusMutation();

  const handleSubmit = async (userId: number) => {
    if (!userId) return;

    try {
      await changeStatus({
        userId,
        status: 'Active',
      }).unwrap();

      showToastMessage('success', 'Change Status Successfully!');
    } catch (error) {
      showToastMessage('error', getErrorMessage(error));
    }
  };
  const handleExport = async (format: string) => {
    if (data?.downlineUsers?.length === 0) {
      return showToastMessage('error', 'No Data To Export');
    }
    try {
      const userTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const result = await exportInativeUser({
        username: debouncedSearch.trim(),
        fromDate: appliedRange?.from?.toISOString(),
        toDate: appliedRange?.to?.toISOString(),
        exportFormat: format,
        timezone: userTimezone,
        status: 'Inactive',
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

  const exportColumns: ColumnDef<Member>[] = [
    {
      accessorKey: 'serial',
      header: 'S. No.',
      meta: {
        align: 'center',
      },
      cell: ({ row }) => (currentPage - 1) * pageSize + row.index + 1,
    },
    {
      accessorKey: 'username',
      header: 'Username',
      cell: ({ row }) => {
        // const { code, bg } = getRoleBadge(row.original.role);

        return (
          <div className="flex items-center gap-2">
            {/* <div
              className={`flex h-5 w-5 p-0.5 items-center justify-center rounded-sm ${bg}  text-white text-xs font-medium`}
            >
              {code}
            </div> */}
            <span className="text-blue underline cursor-pointer ">{row.original.username}</span>
          </div>
        );
      },
    },
    {
      accessorKey: 'balance',
      header: 'Balance',
      meta: {
        align: 'center',
      },
      cell: ({ row }) => (
        <span className="flex-center"> {formatNumberWithCommas(row.original.downlineBalance)}</span>
      ),
    },
    {
      accessorKey: 'totalPL',
      header: 'Total P/L',
      meta: {
        align: 'center',
      },
      cell: ({ row }) => (
        <span className="flex-center">{formatNumberWithCommas(row.original.referance)}</span>
      ),
    },
    {
      accessorKey: 'exposure',
      header: 'Exposure',
      meta: {
        align: 'center',
      },
      cell: ({ row }) => {
        const { role, exposure, exposureAmount } = row.original;
        const expo = role === 'USER' ? exposureAmount : exposure;
        return <span className="text-red-500 flex-center">({formatNumberWithCommas(expo)})</span>;
      },
    },
    {
      accessorKey: 'playerBalance',
      header: 'User Balance',
      meta: {
        align: 'center',
      },
      cell: ({ row }) => (
        <span className=" text-green-700 flex-center">
          {formatNumberWithCommas(row.original.playerBalance)}
        </span>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => (
        <span className="flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-red-100 text-red-600 border border-red-500 w-fit">
          <span className="w-2 h-2 rounded-full bg-red-600" />
          {row.original.status}
        </span>
      ),
    },
    {
      header: 'Action',
      cell: ({ row }) => {
        const user = row.original;
        return (
          <button
            onClick={() => handleSubmit(Number(user.id))}
            className="flex-center gap-1 text-xs px-3 py-1 rounded-full bg-green2/10 text-green2 border border-green2"
          >
            <div className="w-2 h-2 rounded-full bg-green2" />
            Active
          </button>
        );
      },
    },
  ];

  const { rotating, handleRefresh } = useRefresh(refetch);

  return (
    <div className="padding">
      <Header
        title="InActive Members List"
        showExport={true}
        onRefresh={handleRefresh}
        isRefreshing={rotating}
        handleExport={handleExport}
      />
      <div className="py-3 flex items-start justify-between">
        <div className="relative max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            placeholder={`Search ...`}
            className="bg-transparent pl-9 text-dark-gray border-green focus-visible:ring-green"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              resetPage();
            }}
          />
        </div>
        <div className="flex-end flex-wrap gap-2">
          {loggedInRole?.name !== 'MASTER' && (
            <Tabs
              tabs={InactiveMemberTab}
              className="flex gap-2.5 bg-green/25 rounded-xl p-1 w-fit"
              ActivetabClassName="bg-light-green rounded-lg"
              activeTab={activeTab}
              onTabChange={handleTabChange}
            />
          )}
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
      </div>

      <DataTable
        data={inactiveMember}
        columns={exportColumns}
        variant="secondary"
        isLoading={isLoading || isFetching}
      />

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
  );
};

export default InactiveMemerList;
