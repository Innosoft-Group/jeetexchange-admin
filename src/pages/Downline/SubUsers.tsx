import { useCallback, useEffect, useState } from 'react';
import { DataTable } from '@/components/common/DataTable';
import { DateRange, DateRangePicker } from '@/components/common/DateRangePicker';
import Dropdown from '@/components/common/Dropdown';
import Pagination from '@/components/common/Pagination';
import { Input } from '@/components/ui/input';
import { Member, SelectedUser } from '@/types';
import { cn, formatNumberWithCommas, getRoleBadge, useRoleIds } from '@/utils';
import { DefineIcons, dotColor, statusColor } from '@/utils/constent';
import { ColumnDef } from '@tanstack/react-table';
import { Search, X } from 'lucide-react';
import Header from '@/components/common/Header';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useGetSubMembersQuery, useGetSummaryQuery } from '@/store/api/DownlineApi';
import { useDebounce } from '@/hooks/debounce';
import BalanceSummary from '@/components/common/BalanceSummary';
import moment from 'moment';
import { Modal } from '@/components/common/Modal';
import SportPermission from './Modal/SportPermission';
import ChangeStatus from './Modal/ChangeStatus';
import CreditLimit from './Modal/CreditLimit';
import ChangePassword from './Modal/PasswordChange';
import { TabItem, Tabs } from '@/components/ui/tab';
import Loader from '@/components/ui/loader';
import { ResponsiveDataTable } from '@/components/mobileCards/ResponsiveDataTable';
import { roleNameToNextNameMap } from '@/utils/constants';
import { usePermissions } from '@/context/PermissionContext';

const SubUsers = () => {
  const location = useLocation();
  const { id, memberid, role, user, upline } = useParams();
  const imagekit = import.meta.env.VITE_IMAGEKIT_URL;
  const navigate = useNavigate();
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const closeModal = () => setActiveModal(null);
  const [selectedUser, setSelectedUser] = useState<SelectedUser | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedRange, setSelectedRange] = useState<DateRange | undefined>({
    from: undefined,
    to: undefined,
  });
  const [rotating, setRotating] = useState(false);
  const [appliedRange, setAppliedRange] = useState<DateRange | undefined>(undefined);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const debouncedSearch = useDebounce(search, 500);
  const { data: summaryData } = useGetSummaryQuery({});
  const { hasModuleAccess } = usePermissions();
  const canSeeDetailedView = hasModuleAccess('Users', 'detailedView');

  const { adminID, superMasterId, masterId, userId, subSuperMasterId } = useRoleIds();
  const SubUserTabs: TabItem[] = [
    { label: 'Admin', id: adminID || 3 },
    { label: 'Super Master', id: superMasterId || 4 },
    { label: 'Sub Super Master', id: subSuperMasterId || 13 },
    { label: 'Master', id: masterId || 5 },
    { label: 'User', id: userId || 6 },
  ];
  const getVisibleTabs = (userRole?: string): TabItem[] => {
    if (!userRole) return [];

    const allowedRoles = roleNameToNextNameMap[userRole.toUpperCase()] || [];

    return allowedRoles
      .map((role) => SubUserTabs.find((tab) => tab.label.toLowerCase() === role.toLowerCase()))
      .filter((tab): tab is TabItem => Boolean(tab))
      .reverse();
  };

  const visibleTabs = getVisibleTabs(role);

  const [activeTab, setActiveTab] = useState(6);
  const handleTabChange = useCallback(
    (tabId: string) => {
      setActiveTab(Number(tabId)); // ✅ update immediately
      setCurrentPage(1);
      setSearch('');

      // setSearchParams((prev) => {
      //   const params = new URLSearchParams(prev);
      //   params.set('tab', tabId);
      //   return params;
      // });
    },
    [activeTab]
  );
  useEffect(() => {
    setActiveTab(6);
  }, [location.pathname]);

  const { data, isLoading, refetch, isFetching } = useGetSubMembersQuery({
    username: debouncedSearch,
    level: 1,
    fromDate: appliedRange?.from?.toISOString(),
    toDate: appliedRange?.to?.toISOString(),
    page: currentPage,
    limit: pageSize,
    userId: memberid,
    upline: upline,
    rollId: activeTab,
    status: status === 'All' ? '' : status,
  });

  const membarData = data?.downlineUsers;
  const totalItems = Number(data?.pagination?.totalItems);
  const subUsers: ColumnDef<Member>[] = [
    {
      accessorKey: 'sno',
      header: 'S. No.',
      meta: {
        align: 'center',
      },
      cell: ({ row }) => {
        return <div className="text-center">{(currentPage - 1) * pageSize + row.index + 1}</div>;
      },
    },
    {
      accessorKey: 'userName',
      header: 'userName',
      cell: ({ row }) => {
        const user = row.original;
        // const { code, bg } = getRoleBadge(user.role);
        return (
          <div className="flex items-center space-x-3">
            {/* <div
              className={`flex h-7 w-7 p-0.5 items-center justify-center rounded-lg ${bg}  text-white font-medium`}
            >
              {code}
            </div> */}
            <div
              onClick={() => {
                user?.role !== 'USER' &&
                  navigate(
                    `/members/${id}/${user.role}/${user.username}/${user?.id}/${user?.upline}`
                  );
              }}
              className={cn(user?.role !== 'USER' && 'text-blue  underline', ' cursor-pointer')}
            >
              {user.username}
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: 'limit',
      header: 'Credit Reference',
      meta: {
        align: 'center',
      },
      cell: ({ row }) => {
        const user = row.original;
        return (
          <div className="flex items-center justify-center space-x-2 text-purple ">
            <span>{formatNumberWithCommas(user.creditAmount ?? 0)}</span>
            {/* <Edit
                className="h-4 w-4 cursor-pointer"
                onClick={() => {
                  setActiveModal('credit-limit');
                  setSelectedUser({
                    id: user?.id,
                    username: user?.username,
                    amount: Number(user?.creditAmount ?? 0),
                  });
                }}
              /> */}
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
      cell: ({ row }) => {
        const user = row.original;
        return (
          <div className=" text-center text-dark-gray2">
            {formatNumberWithCommas(user.availableBalance)}
          </div>
        );
      },
    },

    {
      accessorKey: 'exposure',
      header: 'Exposure',
      meta: {
        align: 'center',
      },
      cell: ({ row }) => {
        const user = row.original;
        return (
          <div className=" text-center text-red-600">
            ({formatNumberWithCommas(user?.exposureAmount)})
          </div>
        );
      },
    },
    {
      accessorKey: 'lockedbonus',
      header: 'Locked Bonus',
      meta: {
        align: 'center',
      },
      cell: ({ row }) => {
        const user = row.original;
        return <div className=" text-center ">{formatNumberWithCommas(user?.lockedbonus)}</div>;
      },
    },
    // {
    //   accessorKey: 'availableBalance',
    //   header: 'Actual Bal.',
    //   meta: {
    //     align: 'center',
    //   },
    //   cell: ({ row }) => {
    //     const { availableBalance, exposureAmount } = row.original;
    //     const amount = Number(availableBalance) + Number(exposureAmount);
    //     return <div className=" text-center text-dark-green">{formatNumberWithCommas(amount)}</div>;
    //   },
    // },

    // {
    //   accessorKey: 'totalBalance',
    //   header: 'Total Bal.',
    //   meta: {
    //     align: 'center',
    //   },
    //   cell: ({ row }) => {
    //     const user = row.original;
    //     return <div className=" text-center">{formatNumberWithCommas(user?.totalBalance)}</div>;
    //   },
    // },
    {
      accessorKey: 'lockedAmount',
      header: 'Locked Bal.',
      meta: {
        align: 'center',
      },
      cell: ({ row }) => {
        const user = row.original;
        return <div className=" text-center ">{formatNumberWithCommas(user?.lockedAmount)}</div>;
      },
    },
    {
      accessorKey: 'withdrawalBalance',
      header: 'Withdrawal Bal.',
      meta: {
        align: 'center',
      },
      cell: ({ row }) => {
        const user = row.original;
        return (
          <div className=" text-center">{formatNumberWithCommas(user?.withdrawalBalance)}</div>
        );
      },
    },
    {
      accessorKey: 'totalpl',
      header: 'Total P/L',
      meta: {
        align: 'center',
      },
      cell: ({ row }) => {
        const user = row.original;
        return (
          <div
            className={`${user?.referance == 0 ? 'text-black' : user?.referance > 0 ? 'text-green-600' : 'text-red-500'} text-center`}
          >
            {formatNumberWithCommas(user?.referance)}
          </div>
        );
      },
    },
    {
      accessorKey: 'lifetimePl',
      header: 'Lifetime P/L',
      meta: {
        align: 'center',
      },
      cell: ({ row }) => {
        const user = row.original;
        return (
          <div
            className={`${user?.lifetimePl == 0 ? 'text-black' : user?.lifetimePl > 0 ? 'text-green-600' : 'text-red-500'} text-center`}
          >
            {formatNumberWithCommas(user?.lifetimePl)}
          </div>
        );
      },
    },
    {
      accessorKey: 'totalDw',
      header: 'Total Deposit',
      meta: {
        align: 'center',
      },
      cell: ({ row }) => {
        const user = row.original;
        return (
          <div className=" text-center text-dark-gray2">
            {formatNumberWithCommas(user?.totalDepositAmount)}
          </div>
        );
      },
    },
    {
      accessorKey: 'totalWd',
      header: 'Total Withdraw',
      meta: {
        align: 'center',
      },
      cell: ({ row }) => {
        const user = row.original;
        return (
          <div className=" text-center text-dark-gray2">
            {formatNumberWithCommas(user?.totalWithdrawAmount)}
          </div>
        );
      },
    },
    // STATUS COLUMN FIXED
    {
      accessorKey: 'phonenum',
      header: 'Phone No.',
      meta: {
        align: 'center',
      },
      cell: ({ row }) => {
        const user = row.original;
        return <div className=" text-center text-dark-gray2">{user.mobile ?? '-'}</div>;
      },
    },
    {
      accessorKey: 'created at',
      header: 'Created At',
      cell: ({ row }) => {
        const { createdAt } = row.original;
        return (
          <span className=" text-dark-gray2">
            {moment(createdAt).format('MMM DD, YYYY h:mm A')}
          </span>
        );
      },
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const user = row.original;
        return (
          <div
            className={`flex items-center capitalize text-xs gap-2 px-2 py-1 w-fit  rounded-full  ${
              statusColor[user.status as keyof typeof statusColor]
            }`}
          >
            <div
              className={`w-2 h-2  rounded-full ${dotColor[user.status as keyof typeof dotColor]}`}
            ></div>
            {user.status}
          </div>
        );
      },
    },
    {
      id: 'actions',
      header: 'Actions',
      enableSorting: false,
      enableHiding: false,
      cell: ({ row }) => {
        const user = row.original;
        return (
          <div className="flex items-center gap-3">
            <img
              src={`${imagekit}/downline/profile.svg`}
              onClick={() =>
                canSeeDetailedView &&
                // Route order: /:memberid/:userType/:uplineId — uplineId is used as the account summary path
                navigate(`/members/${id}/sub/${user.id}/h/${user.upline}/account-summary`)
              }
              className={`${canSeeDetailedView ? 'cursor-pointer' : 'cursor-not-allowed opacity-50'}`}
              alt="Profile"
            />
            {/* <img
              src={`${imagekit}/downline/sportpermission.svg`}
              className="cursor-pointer"
              alt="Sport Permission"
              onClick={() => {
                setActiveModal('blockMarket');
                setSelectedUser({
                  id: user.id,
                  username: user.username,
                });
              }}
            /> */}
            {/* {role === 'USER' && (
              <>
                <img
                  src={`${imagekit}/downline/deposit.svg`}
                  className="cursor-pointer"
                  alt="Sport Permission"
                />
                <img src={`${imagekit}/downline/history.svg`} />
              </>
            )} */}
          </div>
        );
      },
    },
  ];

  const subAdministratorsUsers: ColumnDef<Member>[] = [
    {
      accessorKey: 'sno',
      meta: {
        align: 'center',
      },
      header: 'S. No.',
      cell: ({ row }) => {
        return <div className="text-center">{(currentPage - 1) * pageSize + row.index + 1}</div>;
      },
    },
    {
      accessorKey: 'userName',
      header: 'userName',
      cell: ({ row }) => {
        const user = row.original;
        const { code, bg } = getRoleBadge(user.role);
        return (
          <div className="flex items-center space-x-3">
            <div
              className={`flex h-7 w-7 p-0.5 items-center justify-center rounded-lg ${bg}  text-white font-medium`}
            >
              {code}
            </div>
            <div
              onClick={() => {
                user?.role !== 'USER' &&
                  navigate(
                    `/members/${id}/${user.role}/${user.username}/${user?.id}/${user?.upline}`
                  );
              }}
              className={cn(user?.role !== 'USER' && 'text-blue  underline', ' cursor-pointer')}
            >
              {user.username}
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: 'limit',
      header: 'Credit Reference',
      meta: {
        align: 'center',
      },
      cell: ({ row }) => {
        const user = row.original;
        return (
          <div className="flex items-center justify-center space-x-2 text-purple ">
            <span>{formatNumberWithCommas(user.creditAmount ?? 0)}</span>
            {/* <Edit
              className="h-4 w-4 cursor-pointer"
              onClick={() => {
                setActiveModal('credit-limit');
                setSelectedUser({
                  id: user?.id,
                  username: user?.username,
                  amount: Number(user?.creditAmount ?? 0),
                });
              }}
            /> */}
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
      cell: ({ row }) => {
        const user = row.original;
        return (
          <div className=" text-center text-dark-gray2">
            {/* downlinebalance+exposure */}
            {formatNumberWithCommas(user.availableBalance)}
          </div>
        );
      },
    },
    {
      accessorKey: 'exposure',
      header: 'Exposure',
      meta: {
        align: 'center',
      },
      cell: ({ row }) => {
        const user = row.original;
        return (
          <div className=" text-center  text-red-600">
            ({formatNumberWithCommas(user.exposure)})
          </div>
        );
      },
    },
    {
      accessorKey: 'partnership',
      header: 'Partnership %',
      meta: {
        align: 'center',
      },
      cell: ({ row }) => {
        const user = row.original;
        return <div className=" text-center">{user.partnership}</div>;
      },
    },
    {
      accessorKey: 'downlineBalance',
      header: 'Downline Bal.',
      meta: {
        align: 'center',
      },
      cell: ({ row }) => {
        // availableBalance+exposureamount
        const { downlineBalance } = row.original;
        return (
          <div className=" text-center text-dark-green">
            {formatNumberWithCommas(downlineBalance)}
          </div>
        );
      },
    },
    {
      accessorKey: 'totalBalance',
      header: 'Total Bal.',
      meta: {
        align: 'center',
      },
      cell: ({ row }) => {
        const user = row.original;
        return <div className="text-center ">{formatNumberWithCommas(user.totalBalance)}</div>;
      },
    },
    // {
    //   accessorKey: 'playerBalance',
    //   header: 'User Bal.',
    //   meta: {
    //     align: 'center',
    //   },
    //   cell: ({ row }) => {
    //     const user = row.original;
    //     return (
    //       <div className=" text-center text-dark-gray2">
    //         {formatNumberWithCommas(user.playerBalance)}
    //       </div>
    //     );
    //   },
    // },
    {
      accessorKey: 'pointpl',
      header: 'Point W/L',
      meta: {
        align: 'center',
      },
      cell: ({ row }) => {
        const user = row.original;
        return (
          <div
            className={`${user?.referance == 0 ? 'text-black' : user?.referance > 0 ? 'text-green-600' : 'text-red-500'} text-center`}
          >
            {formatNumberWithCommas(user.referance)}
          </div>
        );
      },
    },
    {
      accessorKey: 'downlinePlInPercent',
      header: 'Upline P/L',
      meta: {
        align: 'center',
      },
      cell: ({ row }) => {
        const user = row.original;
        return (
          <div
            className={`${user?.downlinePlInPercent == 0 ? 'text-black' : user?.downlinePlInPercent > 0 ? 'text-green-600' : 'text-red-500'} text-center`}
          >
            {formatNumberWithCommas(user?.downlinePlInPercent) ?? '-'}
          </div>
        );
      },
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const user = row.original;
        return (
          <div
            className={`flex items-center gap-2 px-2 py-1 w-fit capitalize text-xs rounded-full  ${
              statusColor[user.status as keyof typeof statusColor]
            }`}
          >
            <div
              className={`w-2 h-2 capitalize rounded-full ${dotColor[user.status as keyof typeof dotColor]}`}
            ></div>
            {user.status}
          </div>
        );
      },
    },
    {
      id: 'actions',
      header: 'Actions',
      enableSorting: false,
      enableHiding: false,
      cell: ({ row }) => {
        const user = row.original;
        const role = row.original.role;
        return (
          <div className="flex items-center gap-3">
            <img
              src={`${imagekit}/downline/profile.svg`}
              onClick={() =>
                navigate(`/members/${id}/sub/${user.id}/h/${user.upline}/account-summary`)
              }
              className="cursor-pointer"
              alt="Profile"
            />
            {/* <img
              src={`${imagekit}/downline/sportpermission.svg`}
              className="cursor-pointer"
              alt="Sport Permission"
              onClick={() => {
                setActiveModal('blockMarket');
                setSelectedUser({
                  id: user.id,
                  username: user.username,
                });
              }}
            /> */}
            {role === 'USER' && (
              <>
                <img
                  src={`${imagekit}/downline/deposit.svg`}
                  className="cursor-pointer"
                  alt="Sport Permission"
                />
                <img src={`${imagekit}/downline/history.svg`} />
              </>
            )}
          </div>
        );
      },
    },
  ];

  const handleRefresh = () => {
    setRotating(true);
    setTimeout(() => {
      refetch().finally(() => {
        setRotating(false);
      });
    }, 500);
  };

  return (
    <div>
      {isFetching && <Loader />}
      <div className="space-y-6 padding">
        {/* Heading  */}
        <Header
          title={user}
          count={`showing ${membarData?.length}`}
          onRefresh={handleRefresh}
          isRefreshing={rotating}
          backbtn={true}
        />
        {/* total amount and exposure */}
        <BalanceSummary balanceSummary={summaryData?.summary ?? undefined} />
        {/* Search and Filter */}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative max-w-xs">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="text"
              placeholder={`Search by username...`}
              className="bg-transparent pl-9 text-dark-gray border-green focus-visible:ring-green"
              value={search}
              onChange={(e) => {
                setSearch?.(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>
          <div className="flex items-center justify-end gap-1 sm:gap-3">
            <Dropdown
              filterOptions={['All', 'Active', 'Inactive', 'BetLock', 'Suspended']}
              onFilterChange={(filter) => {
                setStatus(filter);
              }}
              title="Status"
              style="py-2.5 rounded-xl"
              width="w-[140px] sm:w-[180px]"
            />
            <DateRangePicker
              value={selectedRange}
              onChange={(newRange) => setSelectedRange(newRange)}
              onApply={() => {
                setAppliedRange(selectedRange);
                setCurrentPage(1);
              }}
              className={'max-w-[290px]'}
            />
          </div>
        </div>

        <Tabs
          tabs={visibleTabs}
          className="flex gap-2.5 bg-green/25 rounded-xl w-fit"
          ActivetabClassName=""
          activeTab={Number(activeTab)}
          onTabChange={handleTabChange}
        />
        {/* Table Data */}
        {/* <DataTable
          data={membarData ?? []}
          columns={activeTab === userId ? subUsers : subAdministratorsUsers}
          variant="secondary"
          isLoading={isLoading}
        /> */}
        <ResponsiveDataTable
          data={membarData ?? []}
          columns={activeTab === userId ? subUsers : subAdministratorsUsers}
          pinnedKeys={['userName', 'status']}
          actionKeys={['actions']}
          isLoading={isLoading}
          pageSize={pageSize}
          total
          // totals={totals}
        />
        {/* Icons Define */}
        <div className="ml-auto flex w-full flex-wrap items-center justify-center gap-2 rounded-2xl border border-green bg-white p-2 shadow-green-shadow sm:w-fit sm:justify-end">
          {DefineIcons?.map((item) => {
            return (
              <div
                key={item.id}
                className="
          flex items-center gap-1 sm:gap-2
          rounded-full border border-green
          px-2 py-1 sm:px-3 sm:py-2
          text-[10px] sm:text-xs
          font-medium
          whitespace-nowrap
        "
              >
                {item?.letter ? (
                  <span
                    className={`flex h-3 w-3 sm:h-4 sm:w-4 shrink-0 items-center justify-center rounded-full text-[8px] sm:text-[10px] font-bold ${item.letterClass}`}
                  >
                    {item.letter}
                  </span>
                ) : (
                  <img
                    src={item?.icon}
                    alt={item?.title}
                    className="h-3 w-3 sm:h-4 sm:w-4 shrink-0"
                  />
                )}

                <span className="truncate max-w-[80px] sm:max-w-none">{item?.title}</span>
              </div>
            );
          })}
        </div>

        {/* Pagination */}

        <div className="py-2">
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
      </div>
      <Modal
        open={!!activeModal}
        onOpenChange={closeModal}
        title={
          activeModal === 'changeStatus'
            ? 'Change Status'
            : activeModal === 'blockMarket'
              ? 'Sport Permission'
              : activeModal === 'credit-limit'
                ? `Credit Reference Edit - ${selectedUser?.username}`
                : activeModal === 'password-change'
                  ? `Password Change ${selectedUser?.username}`
                  : ''
        }
        closeBtn={<X />}
      >
        {activeModal === 'blockMarket' && selectedUser && (
          <SportPermission selectedUser={selectedUser} onCancel={closeModal} />
        )}
        {activeModal === 'changeStatus' && selectedUser && (
          <ChangeStatus selectedUser={selectedUser} onCancel={closeModal} />
        )}
        {activeModal === 'credit-limit' && selectedUser && (
          <CreditLimit selectedUser={selectedUser} onCancel={closeModal} />
        )}
        {activeModal === 'password-change' && (
          <ChangePassword selectedUser={selectedUser} onCancel={closeModal} />
        )}
      </Modal>
    </div>
  );
};

export default SubUsers;
