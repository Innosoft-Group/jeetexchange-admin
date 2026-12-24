import { useState } from 'react';
import { reactIcons } from '@/utils/icons';
import Text from '@/utils/responsiveText';
import { DateRange, DateRangePicker } from '@/components/common/DateRangePicker';
import { AccountSummaryres, LoginActivity } from '@/types';
import { ColumnDef } from '@tanstack/react-table';
import { DataTable } from '@/components/common/DataTable';
import Pagination from '@/components/common/Pagination';
import { useGetLoginHistoryQuery } from '@/store/api/DownlineDetailsApi';
import { useLocalStorage } from '@/hooks';
import moment from 'moment';
import { showToastMessage } from '@/utils';
import { useExportActivityLogMutation } from '@/store/api/ExportApi';
import ResponsiveDataTable from '@/components/mobileCards/ResponsiveDataTable';
import { usePermissions } from '@/context/PermissionContext';

const ActivityLog = () => {
  const { hasModuleAccess } = usePermissions();
  const canDownload = hasModuleAccess('Users', 'download');
  const images: string[] = ['Excel', 'Pdf', 'Csv', 'refresh'];
  const [appliedRange, setAppliedRange] = useState<DateRange | undefined>(undefined);
  const [summary] = useLocalStorage<AccountSummaryres | undefined>('accountSummary', undefined);
  const [selectedRange, setSelectedRange] = useState<DateRange | undefined>({
    from: undefined,
    to: undefined,
  });
  const [exportActivityLog] = useExportActivityLogMutation();
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [visibleRows, setVisibleRows] = useState<Record<string, boolean>>({});
  const { data, isLoading, isFetching, isError, refetch } = useGetLoginHistoryQuery(
    {
      fromDate: appliedRange?.from?.toISOString(),
      toDate: appliedRange?.to?.toISOString(),
      page: currentPage,
      limit: pageSize,
      userId: summary!.id,
    },
    {
      skip: !summary?.id,
    }
  );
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
        searchByUserId: summary!.id,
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
      meta: {
        align: 'center',
      },
      cell: ({ row }) => {
        return <div className="text-center">{(currentPage - 1) * pageSize + row.index + 1}</div>;
      },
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
      cell: ({ row }) => (
        <div className="text-xs sm:text-sm text-dark-gray2">{row.original.ipAddress}</div>
      ),
    },
    {
      accessorKey: 'isp',
      header: 'ISP',
      cell: ({ row }) => {
        const isVisible = visibleRows[row.id];

        return (
          <div className="text-xs sm:text-sm text-dark-gray2">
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
          <div className="text-xs sm:text-sm text-dark-gray2">
            {isVisible ? locationText || '-' : maskValue(locationText || '-')}
          </div>
        );
      },
    },
    {
      id: 'action',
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
  const iconMap: { [key: string]: React.ElementType } = {
    Excel: reactIcons.excel,
    Pdf: reactIcons.pdf,
    Csv: reactIcons.csv,
    refresh: reactIcons.refresh,
  };
  const handleExportClick = (imgName: string) => {
    if (imgName === 'refresh') {
      refetch();
    } else {
      canDownload && handleExport?.(imgName);
    }
  };
  return (
    <div>
      {' '}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between mb-4">
        {/* Actions */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Title */}
          <Text min={16} max={22} className="font-semibold text-textcolor">
            Activity Log
          </Text>
          {/* Icons */}
          <div className="flex flex-wrap items-center gap-2">
            {images.map((imgName) => {
              const IconComponent = iconMap[imgName];

              if (!IconComponent) return null;

              return (
                <div
                  key={imgName}
                  className="border-white border text-textcolor p-1.5 rounded-sm shrink-0"
                  onClick={() => handleExportClick(imgName)}
                >
                  <IconComponent
                    className={` ${imgName !== 'refresh' && !canDownload ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'} ${
                      imgName === 'refresh' && isFetching ? 'animate-spin ' : ''
                    } ${imgName === 'refresh' ? 'cursor-pointer' : ''}`}
                    size={18}
                  />
                </div>
              );
            })}
          </div>
        </div>
        {/* Date Picker */}
        <div className="w-full sm:w-auto">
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
      <div className="table-text">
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

export default ActivityLog;
