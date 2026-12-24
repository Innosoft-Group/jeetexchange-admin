import DataTable from '@/components/common/DataTable';
import { DateRange, DateRangePicker } from '@/components/common/DateRangePicker';
import Dropdown from '@/components/common/Dropdown';
import Header from '@/components/common/Header';
import Pagination from '@/components/common/Pagination';
import { Input } from '@/components/ui/input';
import { ColumnDef } from '@tanstack/react-table';
import { Download, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { subDays } from 'date-fns';
import { useDebounce } from '@/hooks/debounce';
import { useGetAllExportsQuery } from '@/store/api/ExportApi';
import { BetReportItem } from '@/types';
import { formatReadableDateTime } from '@/utils/dateutils';
import { reactIcons } from '@/utils/icons';
import { ResponsiveDataTable } from '@/components/mobileCards/ResponsiveDataTable';
import { usePermissions } from '@/context/PermissionContext';

const Export = () => {
  const { hasModuleAccess } = usePermissions();
  const canDownload = hasModuleAccess('Export History', 'download');
  const today = useMemo(() => new Date(), []);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [filter, setFilter] = useState({
    fileType: 'All',
    status: 'All',
    search: '',
  });
  const [appliedRange, setAppliedRange] = useState<DateRange | undefined>({
    from: subDays(today, 6),
    to: today,
  });

  const [selectedRange, setSelectedRange] = useState<DateRange | undefined>({
    from: subDays(today, 6),
    to: today,
  });
  const debounceSearch = useDebounce(filter.search);
  const { data, isLoading, isFetching } = useGetAllExportsQuery({
    page: currentPage,
    limit: pageSize,
    exportFormat: filter.fileType === 'All' ? '' : filter.fileType,
    status: filter.status === 'All' ? '' : filter.status,
    search: debounceSearch,
    fromDate: appliedRange?.from?.toISOString(),
    toDate: appliedRange?.to?.toISOString(),
  });

  const totalItems = data?.pagination?.totalItems;
  const exportsFiles = data?.data ?? [];

  const exportColumns: ColumnDef<BetReportItem>[] = [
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
      header: 'Report Name',
      cell: ({ row }) => <span className=" font-medium">{row.original.name}</span>,
    },
    {
      accessorKey: 'dateTime',
      header: 'Date & Time',
      cell: ({ row }) => (
        <span className=" text-dark-gray2">{formatReadableDateTime(row.original.createdAt)}</span>
      ),
    },
    // {
    //   accessorKey: 'fileSize',
    //   header: 'File Size',
    //   cell: ({ row }) => <span className=" text-dark-gray2"></span>,
    // },
    {
      accessorKey: 'fileType',
      header: 'File Type',
      meta: { align: 'center' },
      cell: ({ row }) => {
        const pdf = row.original.format === 'Pdf';
        const csv = row.original.format === 'Csv';
        const imgurl = pdf ? '/pdf.svg' : 'exel.svg';
        return (
          <div className="flex justify-center">
            {csv ? <reactIcons.csv size={20} /> : <img src={`/images/${imgurl}`} alt="s" />}
          </div>
        );
      },
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const isCompleted = row.original.status === 'Completed';
        const isPending = row.original.status === 'Pending';

        return (
          <div
            className={`flex-center gap-1 text-xs px-2 py-1 rounded-full w-full max-w-24 
            ${
              isCompleted
                ? 'bg-green2/10 text-green2 border border-green2'
                : isPending
                  ? 'bg-yellow-300 text-yellow-600 border-yellow-600'
                  : 'bg-red-200 text-red-600 border border-red-600'
            }`}
          >
            <span
              className={`w-2 h-2 text-xs rounded-full ${isCompleted ? 'bg-green' : isPending ? 'bg-yellow-600' : 'bg-red-600'}`}
            />
            {row.original.status}
          </div>
        );
      },
    },
    {
      accessorKey: 'actions',
      header: 'Action',
      meta: { align: 'center' },
      cell: ({ row }) => {
        const fileUrl = row.original.attachment;
        const isCompleted = row.original.status === 'Completed';
        const isDownloadable = isCompleted && canDownload;
        return (
          <div
            className={`flex justify-center  ${isDownloadable ? 'cursor-pointer' : 'cursor-not-allowed opacity-50'}`}
          >
            {isDownloadable ? (
              <a href={fileUrl} download target="_blank" rel="noopener noreferrer">
                <Download className="w-5 h-5 text-green2" />
              </a>
            ) : (
              <Download className="w-5 h-5 text-green2 pointer-events-none" />
            )}
          </div>
        );
      },
    },
  ];
  return (
    <div className="padding">
      <Header title="Export Reports" count="Track your export progress and download history" />

      <div className="flex gap-3 py-2 lg:flex-row lg:items-center lg:justify-between">
        {/* Search */}
        <div className="relative w-40 sm:w-60">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

          <Input
            type="text"
            placeholder="Search by Report Name..."
            className="w-full bg-transparent pl-9 text-dark-gray border-green focus-visible:ring-green"
            value={filter.search}
            onChange={(e) => {
              setFilter((prev) => ({ ...prev, search: e.target.value }));
              setCurrentPage(1);
            }}
          />
        </div>

        {/* Date Range */}
        <div className="w-full lg:w-auto flex justify-start lg:justify-end">
          <DateRangePicker
            value={selectedRange}
            onChange={(newRange) => setSelectedRange(newRange)}
            onApply={() => {
              setAppliedRange(selectedRange);
              setCurrentPage(1);
            }}
          />
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-3 pb-2.5 sm:flex-row sm:justify-end">
        <Dropdown
          filterOptions={['All', 'Excel', 'Csv', 'Pdf']}
          onFilterChange={(selected) => setFilter((prev) => ({ ...prev, fileType: selected }))}
          title="Type"
          style="w-full sm:w-auto py-2.5 rounded-xl"
          width="w-[140px] sm:w-[180px]"
        />

        <Dropdown
          filterOptions={['All', 'Completed', 'Pending', 'Failed']}
          onFilterChange={(selected) => setFilter((prev) => ({ ...prev, status: selected }))}
          title="Status"
          style="w-full sm:w-auto py-2.5 rounded-xl"
          width="w-[160px] sm:w-[180px]"
        />
      </div>

      {/* <DataTable
        columns={exportColumns}
        data={exportsFiles}
        variant="secondary"
        isLoading={isLoading || isFetching}
      /> */}
      <ResponsiveDataTable
        data={exportsFiles ?? []}
        columns={exportColumns}
        pinnedKeys={['userName', 'status']}
        actionKeys={['actions']}
        isLoading={isLoading}
        pageSize={pageSize}
        total
        // totals={totals}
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

export default Export;
