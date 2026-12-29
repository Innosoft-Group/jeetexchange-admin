import { DevicePieChart, TopCategoriesChart, TopUserChart } from '@/components/Charts/charts';
import { StatCard } from '@/components/common/DashboardCards';
import Dropdown from '@/components/common/Dropdown';
import Header from '@/components/common/Header';
import InPlay from '@/components/common/InPlay';
import { reactIcons } from '@/utils/icons';
import UserManagementMetrics from '@/components/DashboardComponents/UserManagementMetrics';
import {
  dashboardApi,
  useGetBalanceSummaryQuery,
  useGetBonusAnalyticsQuery,
  useGetBusinessAnalyticsQuery,
  // useGetCasinoAnalyticsQuery,
  useGetDeviceBreakdownQuery,
  useGetGameAnalyticsQuery,
  useGetLoginSummaryQuery,
  useGetTopCategoriesQuery,
  useGetTopUsersQuery,
} from '@/store/api/dashboardApi';
import { formatNumberWithCommas, getAllowedRoles } from '@/utils';
import { resolveDateRange } from '@/utils/helper';
import dayjs from 'dayjs';
import { LayoutGrid, User } from 'lucide-react';
import { useEffect, /* useMemo, */ useState } from 'react';
import { useDispatch } from 'react-redux';
import DropdownWithDate from '@/components/common/DropdownWithDate';
import { useCurrentUser } from '@/hooks';
import { useRoleCheck } from '@/hooks/useRoleCheck';

function DashboardPage() {
  const { isOwner, isRoleUser } = useRoleCheck();
  const imagekit = import.meta.env.VITE_IMAGEKIT_URL;
  const [sport, setSport] = useState('All');
  const [category, setCategory] = useState('SPORTS');
  const dispatch = useDispatch();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [gameDateRange, setGameDateRange] = useState<{
    fromDate?: Date | undefined;
    toDate?: Date | undefined;
  }>({});

  //   const [casinoDateRange, setCasinoDateRange] = useState<{
  //     fromDate?: Date;
  //     toDate?: Date;
  //   }>({});

  const [businessDateRange, setBusinessDateRange] = useState<{
    fromDate?: Date;
    toDate?: Date;
  }>({});

  const [topUserRange, setTopUserRange] = useState<{
    fromDate?: Date;
    toDate?: Date;
  }>({});

  const [categoryRange, setCategoryRange] = useState<{
    fromDate?: Date;
    toDate?: Date;
  }>({});

  const [deviceDateRange, setDeviceDateRange] = useState<{
    fromDate?: Date;
    toDate?: Date;
  }>({});

  const [bonusDateRange, setBonusDateRange] = useState<{
    fromDate?: Date;
    toDate?: Date;
  }>({});

  const [loginDateRange, setLoginDateRange] = useState<{
    fromDate?: Date;
    toDate?: Date;
  }>({});

  // API Queries
  const { data: balanceData } = useGetBalanceSummaryQuery();

  const { data: gameData } = useGetGameAnalyticsQuery({
    ...resolveDateRange(gameDateRange, { defaultDays: 6 }),
    ...(sport && sport !== 'All' ? { sport } : {}),
  });

  //   const { data: casinoData } = useGetCasinoAnalyticsQuery({
  //     ...resolveDateRange(casinoDateRange, { defaultDays: 6 }),
  //   });

  const { data: businessData } = useGetBusinessAnalyticsQuery({
    ...resolveDateRange(businessDateRange, { defaultDays: 6 }),
  });

  const { data: topUserData } = useGetTopUsersQuery({
    category,
    ...resolveDateRange(topUserRange, { defaultDays: 6 }),
  });

  const { data: categoryData } = useGetTopCategoriesQuery({
    ...resolveDateRange(categoryRange, { defaultDays: 6 }),
  });

  const { data: deviceData } = useGetDeviceBreakdownQuery({
    ...resolveDateRange(deviceDateRange, { defaultDays: 6 }),
  });

  const { data: bonusData } = useGetBonusAnalyticsQuery({
    ...resolveDateRange(bonusDateRange, { defaultDays: 6 }),
  });

  const { data: loginSummary } = useGetLoginSummaryQuery({
    ...resolveDateRange(loginDateRange, { defaultDays: 6 }),
  });

  // Format value helper
  const formatValue = (value?: number | string) => formatNumberWithCommas(Number(value ?? 0));

  // Device chart data
  const deviceChartData =
    deviceData?.deviceBreakdown.map((item) => ({
      name: item.device,
      value: Number(item.count),
      color: item.device.toLowerCase() === 'desktop' ? '#FF6B6B' : '#4C9AFF',
    })) ?? [];

  const totalDevices = deviceChartData.reduce((sum, item) => sum + item.value, 0);

  // Top user chart data
  const topUserChartData =
    topUserData?.topUsers.map((u) => ({
      name: u.username,
      betsCount: Number(u.totalBets),
      userWinning: Number(u.profitLoss),
    })) ?? [];

  // Top categories chart data
  const topCategoriesChartData =
    categoryData?.topCategories
      // Casino is hidden for now
      .filter((c) => c?.category?.toLowerCase() !== 'casino')
      .map((c) => ({
        name: c?.category && c.category.toLowerCase(),
        matches: c.matchCount ? Number(c.matchCount) : 0,
        betsCount: Number(c.totalBets),
        platformPL: Number(c.profitLoss),
      })) ?? [];

  const balanceSummary = [
    {
      img: `${imagekit}/dashboard/availablecredit.svg`,
      title: 'Total Balance',
      balance: formatValue(balanceData?.balanceSummary.totalBalance),
    },
    {
      img: `${imagekit}/dashboard/balancedown.svg`,
      title: 'Balance Down',
      balance: formatValue(balanceData?.balanceSummary.totalDownlineBalance),
    },
    {
      img: `${imagekit}/dashboard/balanceup.svg`,
      title: 'Available Credit',
      balance: formatValue(balanceData?.balanceSummary.availableBalance),
    },
    {
      img: `${imagekit}/dashboard/availablecredit.svg`,
      title: 'Player Balance',
      balance: formatValue(balanceData?.balanceSummary.playerBalance),
    },
    {
      img: `${imagekit}/dashboard/exposure.svg`,
      title: 'Net Exposure',
      balance: formatValue(balanceData?.balanceSummary.playerExposure),
    },
  ];

  const onRefresh = () => {
    setIsRefreshing(true);
    dispatch(
      dashboardApi.util.invalidateTags([
        'BalanceSummary',
        'UserManagement',
        'GameAnalytics',
        // 'CasinoAnalytics',
        'BusinessAnalytics',
        'TopUsers',
        'TopCategories',
        'DeviceBreakdown',
        'BonusAnalytics',
        'LoginSummary',
        'LiveGames',
      ])
    );
  };

  useEffect(() => {
    if (isRefreshing)
      setTimeout(() => {
        setIsRefreshing(false);
      }, 1500);
  }, [isRefreshing]);

  const loginSummery = [
    {
      label: 'Logged in Admin',
      value: formatValue(loginSummary?.loginSummary.admin),
      role: 'ADMIN',
    },
    // {
    //   label: 'Logged in Super Master',
    //   value: formatValue(loginSummary?.loginSummary.superMaster),
    //   role: 'SUPER MASTER',
    // },
    // {
    //   label: 'Logged in Sub Super Master',
    //   value: formatValue(loginSummary?.loginSummary.subSuperMaster),
    //   role: 'SUB SUPER MASTER',
    // },
    {
      label: 'Logged in Master',
      value: formatValue(loginSummary?.loginSummary.master),
      role: 'MASTER',
    },
    { label: 'Logged in User', value: formatValue(loginSummary?.loginSummary.user), role: 'USER' },
  ];
  const user = useCurrentUser();
  const loggedInRole = user?.data?.role?.name?.toUpperCase();
  const allowedRoles = getAllowedRoles(isRoleUser ? 'OWNER' : loggedInRole);
  const filteredLoginSummary = loginSummery.filter((item) => allowedRoles.includes(item?.role));
  //   const casinoAnalytics = [
  //     {
  //       label: 'Assigned Credit',
  //       value: formatValue(casinoData?.gameAnalytics.assignedCredit),
  //       visibility: 'OWNER_ONLY',
  //     },
  //     {
  //       label: 'Remaining Credit',
  //       value: formatValue(casinoData?.gameAnalytics.remainingCredit),
  //       visibility: 'OWNER_ONLY',
  //     },
  //     {
  //       label: 'Bet Count',
  //       value: formatValue(casinoData?.gameAnalytics.betCount),
  //       visibility: 'All',
  //     },
  //     {
  //       label: 'Bet Stake',
  //       value: formatValue(casinoData?.gameAnalytics.stake),
  //       visibility: 'All',
  //     },
  //     {
  //       label: 'Rollback Amount',
  //       value: formatValue(casinoData?.gameAnalytics.rollbackAmount),
  //       visibility: 'All',
  //     },
  //     {
  //       label: 'User Winning',
  //       value: formatValue(casinoData?.gameAnalytics.profitLoss),
  //       visibility: 'All',
  //     },
  //     {
  //       label: 'Platform PL',
  //       value: formatValue(casinoData?.gameAnalytics.platformProfitLoss),
  //       visibility: 'All',
  //     },
  //   ];

  //   const filteredCasinoAnalytics = useMemo(() => {
  //     return casinoAnalytics.filter((item) => {
  //       if (item.visibility === 'OWNER_ONLY') return isOwner;
  //       return true;
  //     });
  //   }, [isOwner, casinoData]);

  return (
    <div className="space-y-4">
      {/* Header */}
      <Header
        title="DASHBOARD"
        dashboard={true}
        isRefreshing={isRefreshing}
        onRefresh={onRefresh}
      />

      <div className="bg-light px-5 border-green py-6 mx-1 md:mx-5 rounded-lg">
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap sm:items-center sm:justify-between gap-3 sm:bg-login-gradient sm:px-4 sm:py-2 rounded-md">
          {balanceSummary?.map((item, index) => (
            <div
              key={index}
              className="flex items-center gap-2.5 min-w-0 bg-login-gradient sm:bg-none  p-2 rounded-md shadow-md sm:shadow-none"
            >
              {/* Icon */}
              <img
                src={item?.img}
                alt="icon"
                className="w-7 h-7 sm:w-10 sm:h-10 object-contain bg-card p-1.5 rounded-lg shadow-white-shadow shrink-0"
              />

              {/* Text */}
              <div className="min-w-0">
                <h2 className="text-xs sm:text-sm xl:text-base text-white font-medium truncate">
                  {item?.title}
                </h2>

                <h2
                  className={`text-sm sm:text-base font-semibold truncate ${
                    item?.title === 'Net Exposure' ? 'text-red-500' : 'text-white'
                  }`}
                >
                  {item?.balance}
                </h2>
              </div>
            </div>
          ))}
        </div>

        <InPlay />
      </div>

      {/* Metrics Grid */}
      <UserManagementMetrics />

      {/* Content Grid (add md:grid-cols-2 back when the casino card is re-enabled) */}
      <div className="grid gap-4 grid-cols-1 px-1 md:px-5">
        <StatCard
          title="Game analytics"
          icon={<reactIcons.game size={28} className="p-1 text-white" />}
          stats={[
            {
              label: 'Bet Count',
              value: formatValue(gameData?.gameAnalytics.betCount),
            },
            {
              label: 'Bet Stake',
              value: formatValue(gameData?.gameAnalytics.stake),
            },
            {
              label: 'Settled Bet',
              value: formatValue(gameData?.gameAnalytics.settleBet),
            },
            {
              label: 'Unsettled Bet',
              value: formatValue(gameData?.gameAnalytics.unsettleBet),
            },
            {
              label: 'User P/L',
              value: formatValue(gameData?.gameAnalytics.profitLoss),
            },
            {
              label: 'Platform PL',
              value: formatValue(gameData?.gameAnalytics.platformProfitLoss),
            },
          ]}
          filterComponent={
            <div className="flex flex-col gap-2 w-full">
              <DropdownWithDate
                filterOptions={['Last 7 Days', 'Today', 'CustomRange']}
                onFilterChange={(filter, startDate, endDate) => {
                  if (filter === 'Last 7 Days') {
                    const today = new Date();
                    setGameDateRange({
                      fromDate: dayjs(today).startOf('day').subtract(6, 'day').toDate(),
                      toDate: dayjs(today).endOf('day').toDate(),
                    });
                  }

                  if (filter === 'Today') {
                    const today = new Date();
                    setGameDateRange({ fromDate: today, toDate: today });
                  } else if (filter === 'CustomRange') {
                    setGameDateRange({ fromDate: startDate, toDate: endDate });
                  } else if (filter === 'All') {
                    setGameDateRange({});
                  }
                }}
                selectedRange={gameDateRange}
                setSelectedRange={setGameDateRange}
                title="Day"
              />

              <Dropdown
                filterOptions={['All', 'Cricket' /* , 'Soccer', 'Tennis' */]}
                onFilterChange={(filter) => {
                  setSport(filter);
                }}
                title="Game"
              />
            </div>
          }
          css="max-h-[320px]"
        />
        {/* <StatCard
          title="Casino analytics"
          icon={<reactIcons.casino size={28} className="p-1 text-white" />}
          stats={filteredCasinoAnalytics}
          filterComponent={
            <DropdownWithDate
              filterOptions={['Last 7 Days', 'Today', 'CustomRange']}
              onFilterChange={(filter, startDate, endDate) => {
                if (filter === 'Last 7 Days') {
                  const today = new Date();
                  setCasinoDateRange({
                    fromDate: dayjs(today).startOf('day').subtract(6, 'day').toDate(),
                    toDate: dayjs(today).endOf('day').toDate(),
                  });
                }
                if (filter === 'Today') {
                  const today = new Date();
                  setCasinoDateRange({ fromDate: today, toDate: today });
                } else if (filter === 'CustomRange') {
                  setCasinoDateRange({ fromDate: startDate, toDate: endDate });
                } else if (filter === 'All') {
                  setCasinoDateRange({});
                }
              }}
              selectedRange={casinoDateRange}
              setSelectedRange={setCasinoDateRange}
              title="Day"
            />
          }
          css="max-h-[320px]"
        /> */}
      </div>

      <div className="grid gap-4 grid-cols-1 md:grid-cols-2 px-1 md:px-5">
        <StatCard
          title="Business Snapshot"
          stats={[
            {
              label: 'Initial Deposit',
              value: formatValue(businessData?.businessAnalytics.firstDepositAmount),
            },
            {
              label: 'Refilled Deposits',
              value: formatValue(businessData?.businessAnalytics.refillDepositAmount),
            },
            {
              label: 'Inital Deposits (Users)',
              value: formatValue(businessData?.businessAnalytics.firstDepositsUsers),
            },
            {
              label: 'Refilled Deposits (Users)',
              value: formatValue(businessData?.businessAnalytics.refillDepositsUsers),
            },
            {
              label: 'Total Withdraws (Users)',
              value: formatValue(businessData?.businessAnalytics.totalWithdrawsUsers),
            },
            {
              label: 'Total Deposits',
              value: formatValue(businessData?.businessAnalytics.totalDeposits),
            },
            {
              label: 'Total Withdraws',
              value: formatValue(businessData?.businessAnalytics.totalWithdraws),
            },
          ]}
          filterComponent={
            <DropdownWithDate
              filterOptions={['Last 7 Days', 'Today', 'CustomRange']}
              onFilterChange={(filter, startDate, endDate) => {
                if (filter === 'Last 7 Days') {
                  const today = new Date();
                  setBusinessDateRange({
                    fromDate: dayjs(today).startOf('day').subtract(6, 'day').toDate(),
                    toDate: dayjs(today).endOf('day').toDate(),
                  });
                }
                if (filter === 'Today') {
                  const today = new Date();
                  setBusinessDateRange({ fromDate: today, toDate: today });
                } else if (filter === 'CustomRange') {
                  setBusinessDateRange({ fromDate: startDate, toDate: endDate });
                } else if (filter === 'All') {
                  setBusinessDateRange({});
                }
              }}
              selectedRange={businessDateRange}
              setSelectedRange={setBusinessDateRange}
              title="Day"
            />
          }
          css="max-h-[410px]"
        />
        <div className="rounded-xl border border-green/30 bg-white p-4 shadow-sm">
          <div className="flex items-start justify-between mb-4">
            <h3 className="font-semibold text-sm md:text-lg">
              Device Breakdown <span className="text-dark-gray">(current in)</span>
            </h3>
            <DropdownWithDate
              filterOptions={['Last 7 Days', 'Today', 'CustomRange']}
              onFilterChange={(filter, startDate, endDate) => {
                if (filter === 'Last 7 Days') {
                  const today = new Date();
                  setDeviceDateRange({
                    fromDate: dayjs(today).startOf('day').subtract(6, 'day').toDate(),
                    toDate: dayjs(today).endOf('day').toDate(),
                  });
                }
                if (filter === 'Today') {
                  const today = new Date();
                  setDeviceDateRange({ fromDate: today, toDate: today });
                } else if (filter === 'CustomRange') {
                  setDeviceDateRange({ fromDate: startDate, toDate: endDate });
                } else if (filter === 'All') {
                  setDeviceDateRange({});
                }
              }}
              setSelectedRange={setDeviceDateRange}
              selectedRange={deviceDateRange}
              title="Day"
            />
          </div>

          <DevicePieChart deviceData={deviceChartData} />
          <h3 className="text-center">Total Devices: {formatValue(totalDevices)}</h3>
          <div className="divide-y divide-green border border-green3 rounded-lg mt-12">
            {deviceChartData.map((device, index) => {
              const percentage =
                totalDevices > 0 ? ((device.value / totalDevices) * 100).toFixed(2) : '0';
              return (
                <div key={index} className="grid grid-cols-3 py-1.5 text-sm px-4 w-full">
                  <div className="font-medium flex items-center gap-1.5 capitalize">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: index === 0 ? '#FF6D59' : '#5096FF' }}
                    ></div>
                    {device.name}
                  </div>
                  <span className="rounded px-2 py-0.5 text-dark-gray text-right">
                    {formatValue(device.value)}
                  </span>
                  <span className="rounded px-2 py-0.5 text-green-600 text-right">
                    {percentage}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid gap-4 grid-cols-1 md:grid-cols-2 px-1 md:px-5">
        <div className="rounded-xl border border-green/30 bg-white p-4 shadow-sm">
          <div className="flex items-start justify-between gap-3 mb-4">
            {/* Heading */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <div className="bg-[#01B11A] rounded-md">
                <User className="text-white w-7 h-7 bg-green p-1 rounded-lg" />
              </div>
              <h2 className="font-semibold text-sm md:text-lg whitespace-nowrap">Top User</h2>
            </div>

            {/* Dropdowns */}
            <div className="flex flex-col gap-2 items-end">
              <DropdownWithDate
                filterOptions={['Last 7 Days', 'Today', 'CustomRange']}
                onFilterChange={(filter, startDate, endDate) => {
                  if (filter === 'Last 7 Days') {
                    const today = new Date();
                    setTopUserRange({
                      fromDate: dayjs(today).startOf('day').subtract(6, 'day').toDate(),
                      toDate: dayjs(today).endOf('day').toDate(),
                    });
                  } else if (filter === 'Today') {
                    const today = new Date();
                    setTopUserRange({
                      fromDate: today,
                      toDate: today,
                    });
                  } else if (filter === 'CustomRange') {
                    setTopUserRange({
                      fromDate: startDate,
                      toDate: endDate,
                    });
                  } else if (filter === 'All') {
                    setTopUserRange({});
                  }
                }}
                selectedRange={topUserRange}
                setSelectedRange={setTopUserRange}
                title="Day"
              />

              <Dropdown
                filterOptions={['SPORTS' /* , 'CASINO' */]}
                onFilterChange={(filter) => {
                  setCategory(filter);
                }}
                title="Category"
              />
            </div>
          </div>

          <TopUserChart data={topUserChartData} />
        </div>
        <div className="rounded-xl border border-green/30 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-3 mb-4 w-full">
            <div className="flex items-center gap-2 flex-1">
              <div className="bg-[#01B11A] rounded-full p-1.5">
                <LayoutGrid className="text-white w-6 h-6" />
              </div>
              <h2 className="font-semibold text-sm md:text-lg">Top Categories</h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <DropdownWithDate
                filterOptions={['Last 7 Days', 'Today', 'CustomRange']}
                onFilterChange={(filter, startDate, endDate) => {
                  if (filter === 'Last 7 Days') {
                    const today = new Date();
                    setCategoryRange({
                      fromDate: dayjs(today).startOf('day').subtract(6, 'day').toDate(),
                      toDate: dayjs(today).endOf('day').toDate(),
                    });
                  }
                  if (filter === 'Today') {
                    const today = new Date();
                    setCategoryRange({ fromDate: today, toDate: today });
                  } else if (filter === 'CustomRange') {
                    setCategoryRange({ fromDate: startDate, toDate: endDate });
                  } else if (filter === 'All') {
                    setCategoryRange({});
                  }
                }}
                selectedRange={categoryRange}
                setSelectedRange={setCategoryRange}
                title="Day"
              />
            </div>
          </div>
          <TopCategoriesChart data={topCategoriesChartData} />
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 grid-cols-1 md:grid-cols-2 px-1 md:px-5">
        <StatCard
          title="Login Summary"
          stats={filteredLoginSummary}
          filterComponent={
            <DropdownWithDate
              filterOptions={['Last 7 Days', 'Today', 'CustomRange']}
              onFilterChange={(filter, startDate, endDate) => {
                if (filter === 'Last 7 Days') {
                  const today = new Date();
                  setLoginDateRange({
                    fromDate: dayjs(today).startOf('day').subtract(6, 'day').toDate(),
                    toDate: dayjs(today).endOf('day').toDate(),
                  });
                }
                if (filter === 'Today') {
                  const today = new Date();
                  setLoginDateRange({ fromDate: today, toDate: today });
                } else if (filter === 'CustomRange') {
                  setLoginDateRange({ fromDate: startDate, toDate: endDate });
                } else if (filter === 'All') {
                  setLoginDateRange({});
                }
              }}
              selectedRange={loginDateRange}
              setSelectedRange={setLoginDateRange}
              title="Day"
            />
          }
          css="max-h-[160px]"
        />
        {isOwner && (
          <StatCard
            title="Bonus analytics"
            stats={[
              {
                label: 'Total Bonus Distributed',
                value: formatValue(bonusData?.bonusAnalytics.totalBonusAmount),
              },
              {
                label: 'Bonus User Count',
                value: formatValue(bonusData?.bonusAnalytics.uniqueApplicants),
              },
              {
                label: 'Current Active Bonus',
                value: formatValue(bonusData?.bonusAnalytics.activeBonusCount),
              },
            ]}
            filterComponent={
              <DropdownWithDate
                filterOptions={['Last 7 Days', 'Today', 'CustomRange']}
                onFilterChange={(filter, startDate, endDate) => {
                  if (filter === 'Last 7 Days') {
                    const today = new Date();
                    setBonusDateRange({
                      fromDate: dayjs(today).startOf('day').subtract(6, 'day').toDate(),
                      toDate: dayjs(today).endOf('day').toDate(),
                    });
                  }
                  if (filter === 'Today') {
                    const today = new Date();
                    setBonusDateRange({ fromDate: today, toDate: today });
                  } else if (filter === 'CustomRange') {
                    setBonusDateRange({ fromDate: startDate, toDate: endDate });
                  } else if (filter === 'All') {
                    setBonusDateRange({});
                  }
                }}
                selectedRange={bonusDateRange}
                setSelectedRange={setBonusDateRange}
                title="Day"
              />
            }
            css="max-h-[160px]"
          />
        )}
      </div>
    </div>
  );
}

export default DashboardPage;
