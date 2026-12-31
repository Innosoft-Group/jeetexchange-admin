import { useState } from 'react';
import { Downline } from './Downline';
import { Member, SelectedUser } from '@/types';
import { ColumnDef } from '@tanstack/react-table';
import {
  formatNumberWithCommas,
  getErrorMessage,
  getRoleBadge,
  showToastMessage,
  useRoleIds,
} from '@/utils';
import { LogIn, X } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { dotColor, statusColor } from '@/utils/constent';
import { Modal } from '@/components/common/Modal';
import SportPermission from './Modal/SportPermission';
import ChangeStatus from './Modal/ChangeStatus';
import ChangePassword from './Modal/PasswordChange';
import UserAccessConfirm from './Modal/UserAccessConfirm';
import { useGetMembersQuery, useGetSummaryQuery } from '@/store/api/DownlineApi';
import { useLazyGetLoginAsTokenQuery } from '@/store/api/authApi';
import { DateRange } from '@/components/common/DateRangePicker';
import { useDebounce } from '@/hooks/debounce';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import moment from 'moment';
import { Button } from '@/components/ui/button';
import DepositWithdraw from '@/components/common/DepositWithdraw';
import { roleNameToNextNameMap } from '@/utils/constants';
import { useRoleCheck } from '@/hooks/useRoleCheck';
import { usePermissions } from '@/context/PermissionContext';

type ModalType =
  | 'changeStatus'
  | 'blockMarket'
  | 'password-change'
  | 'deposit'
  | 'withdraw'
  | 'userAccess'
  | null;

const AllDownlineListing = () => {
  const { id } = useParams();
  const imagekit = import.meta.env.VITE_IMAGEKIT_URL;
  const agentUrl = import.meta.env.VITE_AGENT_URL;
  const [rotating, setRotating] = useState(false);
  const navigate = useNavigate();
  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const closeModal = () => setActiveModal(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const { superAdminID, subSuperMasterId, adminID, superMasterId, masterId, userId } = useRoleIds();
  const [selectedRange, setSelectedRange] = useState<DateRange | undefined>({
    from: undefined,
    to: undefined,
  });
  const { hasModuleAccess } = usePermissions();
  const canDownload = hasModuleAccess('Users', 'download');
  const canUpdate = hasModuleAccess('Users', 'update');
  const canDelete = hasModuleAccess('Users', 'delete');
  const canCreate = hasModuleAccess('Users', 'create');
  const canSeeDetailedView = hasModuleAccess('Users', 'detailedView');
  const { isRoleUser, isOwner } = useRoleCheck();
  const [selectedUser, setSelectedUser] = useState<SelectedUser | null>(null);
  const [appliedRange, setAppliedRange] = useState<DateRange | undefined>(undefined);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 500);
  const [status, setStatus] = useState('All');
  const loggedInRoleName = useSelector((state: RootState) => state?.user?.data?.role?.name);
  const roles = useSelector((state: RootState) => state.roles);
  const { data: summaryData } = useGetSummaryQuery({});
  // check for available hierarchy
  const allowedNextRoles =
    roleNameToNextNameMap[loggedInRoleName ?? '']?.map((r) => r.toLowerCase()) ?? [];
  const isValidNextHierarchyRole =
    (roles?.availableRoles ?? []).some(
      ({ name, id: roleId }) =>
        allowedNextRoles.includes(name.toLowerCase()) && roleId === Number(id)
    ) || isRoleUser;
  const disableHierarchyButton = isValidNextHierarchyRole;
  // (loggedInRoleName ?? '')?.toLowerCase() === 'admin' &&
  // allowedNextRoles.includes('user') &&
  // (roles?.availableRoles ?? []).find(({ name }) => name === 'USER')?.id === Number(id)
  //   ? false
  //   : isValidNextHierarchyRole;

  const { data, isLoading, refetch, isFetching } = useGetMembersQuery(
    {
      username: debouncedSearch,
      rollId: Number(id),
      level: 1,
      fromDate: appliedRange?.from?.toISOString(),
      toDate: appliedRange?.to?.toISOString(),
      page: currentPage,
      limit: pageSize,
      status: status === 'All' ? '' : status,
    },
    // { skip: !isValidNextHierarchyRole }
    { skip: !isValidNextHierarchyRole }
  );

  const membarData = isValidNextHierarchyRole ? (data?.downlineUsers ?? []) : [];
  const totalItems = isValidNextHierarchyRole ? Number(data?.pagination?.totalItems ?? 0) : 0;
  // const balanceSummary = (isValidNextHierarchyRole ? (data?.summary ?? {}) : {}) as Summary;
  const handleRefresh = () => {
    setRotating(true);
    setTimeout(() => {
      refetch().finally(() => {
        setRotating(false);
      });
    }, 500);
  };
  const isDisable = (status?: string) => {
    const disableStatus = ['inactive', 'suspended', 'bet_lock'];
    return disableStatus.includes(status ?? '');
  };

  const [triggerLoginAsToken] = useLazyGetLoginAsTokenQuery();
  const [loginAsUserId, setLoginAsUserId] = useState<string | null>(null);

  const handleLoginAs = async (userId: string) => {
    if (!agentUrl) {
      showToastMessage('error', 'Agent panel URL is not configured.');
      return;
    }
    try {
      setLoginAsUserId(userId);
      const { code } = await triggerLoginAsToken({ userId }).unwrap();
      if (!code) {
        showToastMessage('error', 'Failed to generate login token.');
        return;
      }
      window.open(`${agentUrl}?code=${encodeURIComponent(code)}`, '_blank', 'noopener,noreferrer');
    } catch (error) {
      showToastMessage('error', getErrorMessage(error));
    } finally {
      setLoginAsUserId(null);
    }
  };

  const administratorsColumns: ColumnDef<Member>[] = [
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
    // ...(isOwner || isRoleUser
    //   ? [
    //       {
    //         accessorKey: 'newUserAccess',
    //         header: 'New User Access',
    //         meta: {
    //           align: 'center',
    //         },
    //         cell: ({ row }) => {
    //           const user = row.original;
    //           return (
    //             <div className="flex items-center justify-center">
    //               <input
    //                 type="checkbox"
    //                 disabled={!canUpdate}
    //                 checked={!!user.isVerified}
    //                 onChange={() => {
    //                   if (!canUpdate) return;
    //                   setActiveModal('userAccess');
    //                   setSelectedUser({
    //                     id: user.id,
    //                     username: user.username,
    //                     isVerified: user.isVerified,
    //                   });
    //                 }}
    //                 className="disabled:cursor-not-allowed disabled:opacity-50"
    //               />
    //             </div>
    //           );
    //         },
    //       } as ColumnDef<Member>,
    //     ]
    //   : []),
    {
      accessorKey: 'userName',
      header: 'userName',
      cell: ({ row }) => {
        const user = row.original;
        const { code, bg } = getRoleBadge(user.role);
        return (
          <div className="flex items-center space-x-3 max-w-52 min-w-0" title={user.username}>
            <div
              className={`flex h-7 w-7 p-0.5 items-center justify-center rounded-lg ${bg}  text-white font-medium`}
            >
              {code}
            </div>
            <div
              onClick={() =>
                navigate(
                  `/members/${id}/${user?.role}/${user.username}/${user?.id}/${user?.upline}?role=${user?.role}`
                )
              }
              className="underline text-blue  cursor-pointer truncate"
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
          <div className="flex items-center justify-center space-x-2 text-purple">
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
          <div className=" text-center text-red-600">({formatNumberWithCommas(user.exposure)})</div>
        );
      },
    },
    {
      accessorKey: 'partnership',
      header: 'Sport Partnership %',
      meta: {
        align: 'center',
      },
      cell: ({ row }) => {
        const user = row.original;
        return <div className=" text-center">{user.partnership}</div>;
      },
    },
    //     {
    //       accessorKey: 'casinoPartnership',
    //       header: 'Casino Partnership %',
    //       meta: {
    //         align: 'center',
    //       },
    //       cell: ({ row }) => {
    //         const user = row.original;
    //         return <div className=" text-center">{user.casinoPartnership || '-'}</div>;
    //       },
    //     },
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
    {
      accessorKey: 'playerBalance',
      header: 'User Bal.',
      meta: {
        align: 'center',
      },
      cell: ({ row }) => {
        const user = row.original;
        return (
          <div className="text-center text-dark-gray2">
            {formatNumberWithCommas(user.playerBalance)}
          </div>
        );
      },
    },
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

    // {
    //   accessorKey: 'availableBalance',
    //   header: 'Available Bal.',
    //   meta: {
    //     align: 'center',
    //   },
    //   cell: ({ row }) => {
    //     // availableBalance+exposureamount
    //     const { exposureAmount, availableBalance } = row.original;
    //     const amount = Number(availableBalance) + Number(exposureAmount);
    //     return (
    //       <div className="text-sm text-center text-dark-green">
    //         {formatNumberWithCommas(amount)}
    //       </div>
    //     );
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
    //     return (
    //       <div className="text-center text-sm">{formatNumberWithCommas(user.totalBalance)}</div>
    //     );
    //   },
    // },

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
    // {
    //   accessorKey: 'refrence',
    //   header: 'Reference',
    //   meta: {
    //     align: 'center',
    //   },
    //   cell: ({ row }) => {
    //     const user = row.original;
    //     return (
    //       <div className="text-sm text-center text-dark-gray2">
    //         {formatNumberWithCommas(user.referance)}
    //       </div>
    //     );
    //   },
    // },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const user = row.original;
        return (
          <div
            className={`flex items-center gap-2 px-2 py-1 w-fit capitalize  rounded-full text-xs ${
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
            <Button
              size="xsm"
              className={`${canUpdate ? 'text-dark-gray' : 'text-dark-gray cursor-not-allowed opacity-50'}`}
              onClick={() => {
                if (!canUpdate) return;
                setActiveModal('deposit');
                setSelectedUser({
                  id: user?.id,
                  username: user.username,
                  amount: Number(user.availableBalance),
                });
              }}
              variant={'green'}
              disabled={!canUpdate && isDisable(user?.status)}
              title="Deposit"
            >
              D
            </Button>
            <Button
              size="xsm"
              variant="yellow"
              className={`${canUpdate ? 'text-black/80' : 'text-black/80 cursor-not-allowed  opacity-50'}`}
              onClick={() => {
                if (!canUpdate) return;
                setActiveModal('withdraw');
                setSelectedUser({
                  id: user?.id,
                  username: user.username,
                  amount: Number(user.availableBalance),
                  withdrawalBalance: Number(user.withdrawalBalance),
                });
              }}
              disabled={!canUpdate && isDisable(user?.status)}
              title="Withdraw"
            >
              W
            </Button>
            <img
              src={`${imagekit}/downline/profile.svg`}
              onClick={() =>
                canSeeDetailedView &&
                navigate(`/members/${id}/sub/${user.id}/d/${user.upline}/account-summary`)
              }
              className={`${!canSeeDetailedView ? 'cursor-not-allowed opacity-50 ' : 'cursor-pointer'}`}
              alt="Profile"
              title="Profile"
            />
            <img
              src={`${imagekit}/downline/sportpermission.svg`}
              className={`${!canUpdate ? 'cursor-not-allowed opacity-50 ' : 'cursor-pointer'}`}
              alt="Sport Permission"
              onClick={() => {
                if (!canUpdate) return;
                setActiveModal('blockMarket');
                setSelectedUser({
                  id: user.id,
                  username: user.username,
                });
              }}
              title="Sport Permission"
            />
            <img
              src={`${imagekit}/downline/changestatus.svg`}
              className={`${!canUpdate ? 'cursor-not-allowed opacity-50 ' : 'cursor-pointer'}`}
              alt="Change Status"
              onClick={() => {
                if (!canUpdate) return;
                setActiveModal('changeStatus');
                setSelectedUser({ id: user.id, username: user.username, status: user.status });
              }}
              title="Change Status"
            />
          </div>
        );
      },
    },
    ...(isOwner
      ? [
          {
            id: 'loginAs',
            header: 'Login As',
            enableSorting: false,
            enableHiding: false,
            meta: {
              align: 'center',
            },
            cell: ({ row }) => {
              const user = row.original;
              return (
                <div className="flex items-center justify-center">
                  <Button
                    size="sm"
                    variant="green"
                    className={`gap-1.5 ${canUpdate ? '' : 'cursor-not-allowed opacity-50'}`}
                    onClick={() => {
                      if (!canUpdate) return;
                      handleLoginAs(user.id);
                    }}
                    disabled={!canUpdate || loginAsUserId === user.id}
                    title="Login As"
                  >
                    <LogIn className="h-4 w-4" />
                    Login As
                  </Button>
                </div>
              );
            },
          } as ColumnDef<Member>,
        ]
      : []),
  ];

  const userColumns: ColumnDef<Member>[] = [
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
          <div className="flex items-center space-x-3 max-w-52 min-w-0" title={user.username}>
            {/* <div
              className={`flex h-7 w-7 p-0.5 items-center justify-center rounded-lg ${bg} text-white font-medium`}
            >
              {code}
            </div> */}
            <span className=" text-blue   truncate">{user.username}</span>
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
          <div className="flex items-center justify-center space-x-2 text-purple">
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
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const user = row.original;
        return (
          <div
            className={`flex items-center gap-2 px-2 py-1 w-fit capitalize rounded-full text-xs  ${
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
          <div className=" text-dark-gray2">{moment(createdAt).format('MMM DD, YYYY h:mm A')}</div>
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
            <>
              <Button
                size="xsm"
                className={`${canUpdate ? 'text-dark-gray' : 'text-dark-gray cursor-not-allowed opacity-50'}`}
                onClick={() => {
                  if (!canUpdate) return;
                  setActiveModal('deposit');
                  setSelectedUser({
                    id: user?.id,
                    username: user.username,
                    amount: Number(user.availableBalance),
                  });
                }}
                variant="green"
                disabled={!canUpdate && (user.isselfregistered || isDisable(user?.status))}
              >
                D
              </Button>
              <Button
                size="xsm"
                variant="yellow"
                className={`${canUpdate ? 'text-black/80' : 'text-black/80 cursor-not-allowed opacity-50'}`}
                onClick={() => {
                  if (!canUpdate) return;
                  setActiveModal('withdraw');
                  setSelectedUser({
                    id: user?.id,
                    username: user.username,
                    amount: Number(user.availableBalance),
                    withdrawalBalance: Number(user.withdrawalBalance),
                  });
                }}
                disabled={!canUpdate && (user.isselfregistered || isDisable(user?.status))}
              >
                W
              </Button>
            </>
            <img
              src={`${imagekit}/downline/profile.svg`}
              onClick={() =>
                canSeeDetailedView &&
                navigate(`/members/${id}/sub/${user.id}/d/${user.upline}/account-summary`)
              }
              className={`${!canSeeDetailedView ? 'cursor-not-allowed opacity-50 ' : 'cursor-pointer'}`}
              alt="Profile"
            />
            <img
              src={`${imagekit}/downline/sportpermission.svg`}
              className={`${!canUpdate ? 'cursor-not-allowed opacity-50 ' : 'cursor-pointer'}`}
              alt="Sport Permission"
              onClick={() => {
                if (!canUpdate) return;
                setActiveModal('blockMarket');
                setSelectedUser({
                  id: user.id,
                  username: user.username,
                });
              }}
            />
            <img
              src={`${imagekit}/downline/changestatus.svg`}
              className={`${!canUpdate ? 'cursor-not-allowed opacity-50 ' : 'cursor-pointer'}`}
              alt="Change Status"
              onClick={() => {
                if (!canUpdate) return;
                setActiveModal('changeStatus');
                setSelectedUser({ id: user.id, username: user.username, status: user.status });
              }}
            />
            <img
              src={`${imagekit}/downline/history.svg`}
              onClick={() =>
                canSeeDetailedView &&
                navigate(`/members/${id}/sub/${user.id}/d/${user.upline}/bet-history`)
              }
              className={`${!canSeeDetailedView ? 'cursor-not-allowed opacity-50 ' : 'cursor-pointer'}`}
            />
          </div>
        );
      },
    },
  ];

  const titleMap: Record<number, string> = {};

  if (adminID !== null) titleMap[adminID] = 'Admin';
  if (superMasterId !== null) titleMap[superMasterId] = 'Super Master';
  if (subSuperMasterId !== null) titleMap[subSuperMasterId] = 'Sub Super Master';
  if (masterId !== null) titleMap[masterId] = 'Master';
  if (userId !== null) titleMap[userId] = 'User';

  const title = titleMap[Number(id)] ?? 'Downline';

  const modalConfig = {
    changeStatus: {
      title: 'Change Status',
      component: (props: any) => <ChangeStatus {...props} />,
    },
    blockMarket: {
      title: 'Sport Permission',
      component: (props: any) => <SportPermission {...props} />,
    },
    // change this from credit edit to deposit  on 25 dec
    // deposit: {
    //   title: (u: any) => `Deposit - ${u?.username}`,
    //   component: (props: any) => <CreditLimit {...props} />,
    // },
    'password-change': {
      title: (u: any) => `Password Change ${u?.username}`,
      component: (props: any) => <ChangePassword {...props} />,
    },
    deposit: {
      title: (u: any) => `Deposit - ${u?.username}`,
      component: (props: any) => <DepositWithdraw mode="deposit" {...props} />,
    },
    withdraw: {
      title: (u: any) => `Withdraw - ${u?.username}`,
      component: (props: any) => <DepositWithdraw mode="withdraw" {...props} />,
    },
    userAccess: {
      title: 'New User Access',
      component: (props: any) => <UserAccessConfirm {...props} />,
    },
  } as const;

  const currentConfig = activeModal ? modalConfig[activeModal] : null;

  return (
    <div className="">
      <Downline
        title={title}
        data={membarData}
        columns={Number(id) === userId ? userColumns : administratorsColumns}
        totalItems={totalItems}
        pageSize={pageSize}
        setPageSize={setPageSize}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        setAppliedRange={setAppliedRange}
        setSearch={setSearch}
        selectedRange={selectedRange}
        setSelectedRange={setSelectedRange}
        search={search}
        balanceSummary={summaryData?.summary}
        isLoading={isLoading || isFetching}
        setStatus={setStatus}
        handleRefresh={handleRefresh}
        isRotate={rotating}
        disableHierarchyButton={disableHierarchyButton}
        canCreate={canCreate}
      />

      <Modal
        open={!!activeModal}
        onOpenChange={closeModal}
        title={
          currentConfig
            ? typeof currentConfig.title === 'function'
              ? currentConfig.title(selectedUser)
              : currentConfig.title
            : ''
        }
        closeBtn={<X />}
      >
        {currentConfig &&
          currentConfig.component({
            selectedUser,
            onCancel: closeModal,
            selectedBanker: selectedUser,
          })}
      </Modal>
    </div>
  );
};

export default AllDownlineListing;
