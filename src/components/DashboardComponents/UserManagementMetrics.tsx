import { useGetUserManagementQuery } from '@/store/api/dashboardApi';
import { resolveDateRange } from '@/utils/helper';
import { useRef, useState } from 'react';
import dayjs from 'dayjs';
import { useNavigate } from 'react-router-dom';
import { reactIcons } from '@/utils/icons';
import MetricCard from './MetricCard';
import DropdownWithDate from '../common/DropdownWithDate';
import { formatNumberWithCommas, getAllowedRoles } from '@/utils';
import { useCurrentUser } from '@/hooks';
import { useRoleCheck } from '@/hooks/useRoleCheck';

const UserManagementMetrics: React.FC = () => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [atEnd, setAtEnd] = useState(false);

  const [dateRange, setDateRange] = useState<{
    fromDate?: Date;
    toDate?: Date;
  }>({});

  const { data, isLoading } = useGetUserManagementQuery({
    ...resolveDateRange(dateRange, { defaultDays: 6 }),
  });

  const handleArrowClick = () => {
    if (!scrollRef.current) return;

    const scrollContainer = scrollRef.current;
    const scrollAmount = scrollContainer.offsetWidth; // scroll by container width

    if (!atEnd) {
      // scroll to the end
      scrollContainer.scrollBy({ left: scrollAmount, behavior: 'smooth' });
      setTimeout(() => {
        setAtEnd(true);
      }, 300); // wait for smooth scroll
    } else {
      // scroll back to start
      scrollContainer.scrollTo({ left: 0, behavior: 'smooth' });
      setTimeout(() => {
        setAtEnd(false);
      }, 300);
    }
  };

  const navigate = useNavigate();

  const metrics = [
    {
      title: 'Total Admin',
      value: formatNumberWithCommas(data?.userManagement.admin),
      role: 'ADMIN',
    },
    // {
    //   title: 'Total SuperMasters',
    //   value: formatNumberWithCommas(data?.userManagement.superMaster),
    //   role: 'SUPER MASTER',
    // },
    // {
    //   title: 'Total Sub SuperMasters',
    //   value: formatNumberWithCommas(data?.userManagement.subSuperMaster),
    //   role: 'SUPER MASTER',
    // },
    {
      title: 'Total Masters',
      value: formatNumberWithCommas(data?.userManagement.master),

      role: 'MASTER',
    },
    {
      title: 'Total Users',
      value: formatNumberWithCommas(data?.userManagement.user),
      role: 'USER',
    },
    {
      title: 'New Users',
      value: formatNumberWithCommas(data?.userManagement.newUser),
      role: 'USER',
    },
    {
      title: 'Active Users',
      value: formatNumberWithCommas(data?.userManagement.activeUser),
      role: 'USER',
    },
    {
      title: 'Total Idle Users',
      value: formatNumberWithCommas(data?.userManagement.idleUser),
      role: 'USER',
      onClick: () => navigate(`/business-reports?category=${encodeURIComponent('Idle Users')}`),
    },
  ];
  const user = useCurrentUser();
  const { isRoleUser } = useRoleCheck();
  const loggedInRole = user?.data?.role?.name?.toUpperCase();
  const allowedRoles = getAllowedRoles(isRoleUser ? 'OWNER' : loggedInRole);
  const filterdUser = metrics?.filter((item) => allowedRoles.includes(item?.role));

  return (
    <div className="p-3 sm:p-4 border-purple mx-2 sm:mx-5 rounded-lg bg-light">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4">
        {/* Title */}
        <div className="flex justify-between items-start w-full">
          <div className="flex items-center gap-2 font-semibold text-base sm:text-lg">
            <reactIcons.user size={28} className="bg-purple text-white p-1 rounded-md shrink-0" />
            <h3 className="font-semibold text-sm md:text-lg">User Management</h3>
          </div>

          {/* Filter */}

          <DropdownWithDate
            filterOptions={['Last 7 Days', 'Today', 'CustomRange']}
            title="Day"
            selectedRange={dateRange}
            setSelectedRange={setDateRange}
            onFilterChange={(filter, startDate, endDate) => {
              if (filter === 'Last 7 Days') {
                const today = new Date();
                setDateRange({
                  fromDate: dayjs(today).startOf('day').subtract(6, 'day').toDate(),
                  toDate: dayjs(today).toDate(),
                });
              }
              if (filter === 'Today') {
                const today = new Date();
                setDateRange({ fromDate: today, toDate: today });
              }
              if (filter === 'CustomRange') {
                setDateRange({
                  fromDate: startDate,
                  toDate: endDate,
                });
              }
              if (filter === 'All') {
                setDateRange({});
              }
            }}
            width="w-40"
          />
        </div>
      </div>

      {/* Metrics Section */}
      <div className="flex items-center justify-center gap-3">
        {/* Scroll Container */}
        <div className="w-full overflow-x-auto scrollbar-none" ref={scrollRef}>
          <div className="grid grid-cols-2 gap-4 sm:flex sm:w-max">
            {isLoading
              ? Array.from({ length: 6 }).map((_, i) => (
                  <MetricCard key={i} title="Loading..." value="--" />
                ))
              : filterdUser.map((metric, index) => (
                  <MetricCard
                    key={index}
                    title={metric.title}
                    value={String(metric?.value ?? 0)}
                    onClick={metric.onClick}
                  />
                ))}
          </div>
        </div>

        {/* Arrow */}
        <div className="ml-2 hidden sm:flex items-center justify-center">
          <reactIcons.circleArrow
            size={36}
            color="purple"
            className={`cursor-pointer transition-transform duration-300 ${
              atEnd ? 'rotate-0' : 'rotate-180'
            }`}
            onClick={handleArrowClick}
          />
        </div>
      </div>
    </div>
  );
};
export default UserManagementMetrics;
