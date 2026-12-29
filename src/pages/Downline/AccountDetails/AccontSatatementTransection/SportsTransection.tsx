import { DateRange, DateRangePicker } from '@/components/common/DateRangePicker';
import Dropdown from '@/components/common/Dropdown';
import Pagination from '@/components/common/Pagination';
import ResponsiveDataTable from '@/components/mobileCards/ResponsiveDataTable';
import { Input } from '@/components/ui/input';
import { usePermissions } from '@/context/PermissionContext';
import { useDebounce } from '@/hooks';
import { useGetAccountStatementQuery } from '@/store/api/commonApi';
import { useExportAccountStatementMutation } from '@/store/api/ExportApi';
import { Transaction } from '@/types';
import { formatNumberWithCommas, showToastMessage } from '@/utils';
import { reactIcons } from '@/utils/icons';
import { ColumnDef } from '@tanstack/react-table';
import { Search } from 'lucide-react';
import moment from 'moment';
import { useState } from 'react';
import { useParams } from 'react-router-dom';

const SportsTransection = () => {
  const { hasModuleAccess } = usePermissions();
  const canDownload = hasModuleAccess('Users', 'download');
  const [currentPage, setCurrentPage] = useState(1);
  const [status, setStatus] = useState('All');
  const [search, setSearch] = useState('');
  const [pageSize, setPageSize] = useState(10);
  const [selectedRange, setSelectedRange] = useState<DateRange | undefined>({
    from: undefined,
    to: undefined,
  });
  const { memberid } = useParams();
  // const debounceSearch = useDebounce(search);
  const resetPage = () => setCurrentPage(1);
  const [appliedRange, setAppliedRange] = useState<DateRange | undefined>(undefined);
  const debounceSearch = useDebounce(search, 500);
  const [exportAccountStatement] = useExportAccountStatementMutation();
  const queryParms = () => ({
    userId: Number(memberid),
    fromDate: appliedRange?.from?.toISOString(),
    toDate: appliedRange?.to?.toISOString(),
    recordType: status === 'All' ? 'Gaming' : status,
    search: debounceSearch,
  });
  const {
    data: userData,
    isLoading: isLoadingUser,
    isFetching,
    refetch,
  } = useGetAccountStatementQuery(
    {
      page: currentPage,
      limit: pageSize,
      ...queryParms(),
    }
    // { skip: isBanker || !id }
  );
  const sportsTransection = userData?.data;
  const totalItems = userData?.pagination?.totalItems;
  const images: string[] = ['Excel', 'Pdf', 'Csv', 'refresh'];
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

  const handleExport = async (format: string) => {
    if (userData?.data?.length === 0) {
      return showToastMessage('error', 'No Data To Export');
    }
    try {
      const userTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const result = await exportAccountStatement({
        ...queryParms(),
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
  const columns: ColumnDef<Transaction>[] = [
    {
      accessorKey: 'sno',
      header: 'S. NO.',
      meta: {
        align: 'center',
      },
      cell: ({ row }) => {
        return <div className="text-center">{(currentPage - 1) * pageSize + row.index + 1}</div>;
      },
    },
    {
      accessorKey: 'timestamp',
      header: 'Date/Time',
      cell: ({ row }) => (
        <span className="">{moment(row.original.timestamp).format('DD MMM YYYY h:mm A')}</span>
      ),
    },
    {
      accessorKey: 'type',
      header: 'Type',
    },
    {
      accessorKey: 'narration',
      header: 'Remark',
    },
    {
      accessorKey: 'credit',
      header: 'Credit',
      meta: {
        align: 'center',
      },
      cell: ({ row }) => {
        const { type, amount } = row.original;
        const displayAmount = type == 'Credit' ? amount : '0';
        return (
          <div className={` ${type == 'Credit' ? 'text-green2' : 'text-black'} text-center  `}>
            {formatNumberWithCommas(displayAmount)}
          </div>
        );
      },
    },
    {
      accessorKey: 'debit',
      header: 'Debit',
      meta: {
        align: 'center',
      },
      cell: ({ row }) => {
        const { type, amount } = row.original;
        const displayAmount = type == 'Debit' ? amount : '0';
        return (
          <div className={`${type == 'Debit' ? 'text-red-700' : 'text-black'}  text-center `}>
            {formatNumberWithCommas(displayAmount)}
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
        <div className="text-center ">{formatNumberWithCommas(row.original.availableBalance)}</div>
      ),
    },
    // {
    //   accessorKey: 'fromTo',
    //   header: 'From/To',
    //   cell: ({ row }) => (
    //     <span className="text-sm flex items-center gap-2">
    //       {row?.original?.meta?.fromAccount} <MoveRight size={14} />{' '}
    //       {row?.original?.meta?.toaAccount}
    //     </span>
    //   ),
    // },
  ];

  return (
    <>
      <div className="mb-6 flex-between">
        <div className="relative w-40 sm:w-60">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            placeholder={`Search ...`}
            className="bg-transparent pl-9 text-textcolor border-green focus-visible:ring-green"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              resetPage();
            }}
          />
        </div>
        <DateRangePicker
          value={selectedRange}
          onChange={(newRange) => setSelectedRange(newRange)}
          onApply={() => {
            setAppliedRange(selectedRange);
            resetPage();
          }}
          className="w-fit"
        />
      </div>
      <div className=" mb-6 flex-between">
        <div className="flex-start gap-3">
          {images.map((imgName) => {
            const IconComponent = iconMap[imgName];

            if (!IconComponent) return null;
            return (
              <div
                key={imgName}
                className="border-textcolor border text-textcolor p-1 rounded-sm"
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

        <Dropdown
          filterOptions={['All', 'Sports' /* , 'Casino' */]}
          onFilterChange={(filter) => {
            setStatus(filter);
            resetPage();
          }}
          title="Type"
        />
      </div>
      <div className="table-text">
        <ResponsiveDataTable
          data={sportsTransection ?? []}
          columns={columns}
          pinnedKeys={['balance', 'type', 'debit', 'credit']}
          variant="default"
          total={false}
          isLoading={isLoadingUser}
        />
      </div>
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
    </>
  );
};

export default SportsTransection;
