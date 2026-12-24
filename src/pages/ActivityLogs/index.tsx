import { DateRange, DateRangePicker } from '@/components/common/DateRangePicker';
import { AccountSummaryres, LoginActivity } from '@/types';
import { ColumnDef } from '@tanstack/react-table';
import moment from 'moment';
import { useState } from 'react';
import { reactIcons } from '@/utils/icons';
import Pagination from '@/components/common/Pagination';
import { useGetActivityLogsQuery } from '@/store/api/reportsApi';
import Header from '@/components/common/Header';
import { showToastMessage, useRefresh } from '@/utils';
import { useExportActivityLogMutation } from '@/store/api/ExportApi';
import { useLocalStorage } from '@/hooks';
import ResponsiveDataTable from '@/components/mobileCards/ResponsiveDataTable';
import { usePermissions } from '@/context/PermissionContext';

const ActivityLogs = () => {
  const { hasModuleAccess } = usePermissions();
  const canDownload = hasModuleAccess('Activity Logs', 'download');
  const [appliedRange, setAppliedRange] = useState<DateRange | undefined>(undefined);
  const [selectedRange, setSelectedRange] = useState<DateRange | undefined>({
    from: undefined,
    to: undefined,
  });
  const [summary] = useLocalStorage<AccountSummaryres | undefined>('accountSummary', undefined);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [visibleRows, setVisibleRows] = useState<Record<string, boolean>>({});
  const { data, isLoading, isError, refetch } = useGetActivityLogsQuery({
    fromDate: appliedRange?.from?.toISOString(),
    toDate: appliedRange?.to?.toISOString(),
    page: currentPage,
    limit: pageSize,
  });
  const totalItems = Number(data?.pagination?.totalItems);
  const toggleVisibility = (rowId: string): void => {
    setVisibleRows((prev) => ({
      ...prev,
      [rowId]: !prev[rowId],
    }));
  };
  const maskValue = (value?: string): string => {
    return value ? '*****' : '';
  };

  const columns: ColumnDef<LoginActivity>[] = [
    {
      id: 'sno',
      header: 'S. No.',
      cell: ({ row }) => <div className=" text-dark-gray2">{(currentPage - 1) * pageSize + row.index + 1}</div>,
    },
    {
      accessorKey: 'dateTime',
      header: 'Date/Time',
      cell: ({ row }) => (
        <div className="text-xs sm:text-sm text-dark-gray2">
          {moment(row.original.loginAt).format('MMM DD, YYYY h:mm A')}
        </div>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Login Status',
      cell: ({ row }) => {
        const status = row.original?.loginStatus;

        const isSuccess = status === 'Success';
        const isFailed = status === 'Failed';

        const label = isSuccess ? 'Login Success' : isFailed ? 'Login Failed' : 'Unknown';

        return (
          <div
            className={`flex items-center w-[130px] gap-2 p-1 rounded-lg
              ${
                isSuccess
                  ? 'bg-dark-green/10 border border-dark-green/20'
                  : isFailed
                    ? 'bg-red-600/10 border border-red-600/20'
                    : 'bg-gray-200/50 border border-gray-300'
              }`}
          >
            <span
              className={`w-2 h-2 rounded-full
                ${isSuccess ? 'bg-dark-green' : isFailed ? 'bg-red-600' : 'bg-gray-400'}`}
            />
            <span
              className={`text-xs sm:text-sm
                ${isSuccess ? 'text-dark-green' : isFailed ? 'text-red-600' : 'text-gray-600'}`}
            >
              {label}
            </span>
          </div>
        );
      },
    },

    {
      accessorKey: 'ipAddress',
      header: 'IP Address',
      cell: ({ row }) => <div className="text-sm text-dark-gray2">{row.original.ipAddress}</div>,
    },
    {
      accessorKey: 'isp',
      header: 'ISP',
      cell: ({ row }) => {
        const isVisible = visibleRows[row.id];

        return (
          <div className="text-sm text-dark-gray2">
            {isVisible ? row.original.isp : maskValue(row.original.isp || '-')}
          </div>
        );
      },
    },
    {
      accessorKey: 'location',
      header: 'City / State / Country',
      cell: ({ row }) => {
        const isVisible = visibleRows[row.id];
        const { city, state, country } = row.original;

        const locationText = [city, state, country].filter(Boolean).join(' / ');

        return (
          <div className="text-sm text-dark-gray2">
            {isVisible ? locationText || '-' : maskValue(locationText || '-')}
          </div>
        );
      },
    },
    {
      id: 'actions',
      header: 'Action',
      cell: ({ row }) => {
        const isVisible = visibleRows[row.id];

        return (
          <div className="flex justify-center">
            {isVisible ? (
              <reactIcons.eye
                className="h-5 w-5 cursor-pointer text-primary"
                onClick={() => toggleVisibility(row.id)}
              />
            ) : (
              <reactIcons.eyeof
                className="h-5 w-5 cursor-pointer text-dark-gray2-500 hover:text-primary"
                onClick={() => toggleVisibility(row.id)}
              />
            )}
          </div>
        );
      },
    },
  ];
  const { rotating, handleRefresh } = useRefresh(refetch);
  const [exportActivityLog] = useExportActivityLogMutation();

  const handleExport = async (type: string) => {
    if (data?.data.length === 0) {
      return showToastMessage('error', 'No Data To Export');
    }
    try {
      const userTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const result = await exportActivityLog({
        fromDate: appliedRange?.from?.toISOString(),
        toDate: appliedRange?.to?.toISOString(),
        exportFormat: type,
        timezone: userTimezone,
        // searchByUserId: summary!.id,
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

  return (
    <div className="padding">
      {' '}
      <Header
        title="Activity Log"
        showExport={true}
        handleExport={handleExport}
        onRefresh={handleRefresh}
        isRefreshing={rotating}
        canDownloadReports={canDownload}
      />
      <div className="flex-end py-3">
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
      <div className="table-text">
        {/* <DataTable<LoginActivity>
          data={data?.data ?? []}
          columns={columns}
          variant="secondary"
          total={false}
          isLoading={isLoading}
        /> */}
        <ResponsiveDataTable
          data={data?.data ?? []}
          columns={columns}
          pinnedKeys={['sno', 'dateTime', 'status']}
          actionKeys={['actions']}
          isLoading={isLoading}
          // pageSize={pageSize}
          total
          // totals={totals}
        />
      </div>
      <Pagination
        currentPage={currentPage}
        totalItems={totalItems}
        pageSize={pageSize}
        onPageChange={setCurrentPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setCurrentPage(1); // reset to first page when size changes
        }}
        pageSizeOptions={[10, 25, 50, 100]}
      />
    </div>
  );
};

export default ActivityLogs;
