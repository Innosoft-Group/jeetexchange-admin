import { DateRange, DateRangePicker } from '@/components/common/DateRangePicker';
import Pagination from '@/components/common/Pagination';
import { Input } from '@/components/ui/input';
import { useDebounce } from '@/hooks/debounce';
import { useGetUserCasinoBetListQuery } from '@/store/api/DownlineDetailsApi';
import { CasinoBetItem } from '@/types';
import {
  formatNumberWithCommas,
  formatTimestamp,
  getProfitLossClass,
  showToastMessage,
} from '@/utils';
import { ColumnDef } from '@tanstack/react-table';
import { Search } from 'lucide-react';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { SelectedMarketProps } from '../BettingPlDetails/SportsPL';
import { useExportCasinoBetListMutation } from '@/store/api/ExportApi';
import { reactIcons } from '@/utils/icons';
import ResponsiveDataTable from '@/components/mobileCards/ResponsiveDataTable';
import { usePermissions } from '@/context/PermissionContext';

const UserCasinoBets = ({ selectedMarket }: { selectedMarket?: SelectedMarketProps | null }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const { memberid, userType } = useParams();
  const { hasModuleAccess } = usePermissions();
  const canDownload = hasModuleAccess('Users', 'download');
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search);
  const [appliedRange, setAppliedRange] = useState<DateRange | undefined>(undefined);
  const [selectedRange, setSelectedRange] = useState<DateRange | undefined>({
    from: undefined,
    to: undefined,
  });
  const images: string[] = ['Excel', 'Pdf', 'Csv', 'refresh'];
  const iconMap: { [key: string]: React.ElementType } = {
    Excel: reactIcons.excel,
    Pdf: reactIcons.pdf,
    Csv: reactIcons.csv,
    refresh: reactIcons.refresh,
  };
  const resetPage = () => setCurrentPage(1);
  const [exportCasinoBetList] = useExportCasinoBetListMutation();
  const queryParms = () => ({
    searchByUserName: debouncedSearch,
    fromDate: appliedRange?.from?.toISOString(),
    toDate: appliedRange?.to?.toISOString(),
    reportType: userType === 'd' ? 'DIRECT' : 'HIERARCHY',
    searchByUserId: Number(memberid),
    gameId: selectedMarket?.id,
  });
  const { data, isLoading, isFetching, refetch } = useGetUserCasinoBetListQuery({
    page: currentPage,
    limit: pageSize,
    ...queryParms(),
  });
  const casinoBetList = data?.casinoBets;
  const totalItems = data?.pagination?.totalItems;

  const handleExportClick = (imgName: string) => {
    if (imgName === 'refresh') {
      refetch();
    } else {
      handleExport?.(imgName);
    }
  };

  const handleExport = async (type: string) => {
    if (casinoBetList?.length === 0) {
      return showToastMessage('error', 'No Data To Export');
    }
    try {
      const userTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

      const result = await exportCasinoBetList({
        ...queryParms(),
        exportFormat: type,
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
  const commonColumns: ColumnDef<CasinoBetItem>[] = [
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
  ];
  const hierarchyColumns: ColumnDef<CasinoBetItem>[] = [
    {
      accessorKey: 'ad',
      header: 'AD',
      cell: ({ row }) => (
        <span className="text-[13px]">{row.original.uplineDetails?.ADMIN ?? '-'}</span>
      ),
    },
    // {
    //   accessorKey: 'sa',
    //   header: 'SA',
    //   cell: ({ row }) => (
    //     <span className="text-[13px]">{row.original.uplineDetails?.['SUB ADMIN'] ?? '-'}</span>
    //   ),
    // },
    // {
    //   accessorKey: 'sm',
    //   header: 'SM',
    //   cell: ({ row }) => (
    //     <span className="text-[13px]">{row.original.uplineDetails?.['SUPER MASTER'] ?? '-'}</span>
    //   ),
    // },
    // {
    //   accessorKey: 'ssm',
    //   header: 'SSM',
    //   cell: ({ row }) => (
    //     <span className="text-[13px]">
    //       {row.original.uplineDetails?.['SUB SUPER MASTER'] ?? '-'}
    //     </span>
    //   ),
    // },
    {
      accessorKey: 'ma',
      header: 'MA',
      cell: ({ row }) => (
        <span className="text-[13px]">{row.original.uplineDetails?.MASTER ?? '-'}</span>
      ),
    },
    {
      accessorKey: 'username',
      header: 'User ',
      cell: ({ row }) => <span className="text-[13px]">{row.original.username}</span>,
    },
  ];
  const remainingColumns: ColumnDef<CasinoBetItem>[] = [
    {
      accessorKey: 'betid',
      header: 'Bet ID',
      meta: {
        align: 'center',
      },
      cell: ({ row }) => {
        const { id } = row.original;
        return <div className="text-center text-[13px]">{formatNumberWithCommas(id)}</div>;
      },
    },
    {
      accessorKey: 'actions',
      header: 'Date & Time',
      cell: ({ row }) => {
        const { createdAt } = row.original;
        return <span className="">{formatTimestamp(createdAt)}</span>;
      },
    },

    {
      accessorKey: 'gamename',
      header: 'Game Name',
      cell: ({ row }) => {
        const { gameName } = row.original;
        return <span className="text-xs">{gameName}</span>;
      },
    },
    {
      accessorKey: 'gameid',
      header: 'Game Id',
      meta: {
        align: 'center',
      },
      cell: ({ row }) => {
        const { gameId } = row.original;
        return <div className="text-center text-[13px]"> {formatNumberWithCommas(gameId)}</div>;
      },
    },
    {
      accessorKey: 'betAmount',
      header: 'Bet Amount',
      meta: {
        align: 'center',
      },
      cell: ({ row }) => {
        const { totalBets } = row.original;
        return <div className="text-center text-[13px] flex flex-col">{totalBets}</div>;
      },
    },

    {
      accessorKey: 'pl',
      header: 'P/L',
      meta: {
        align: 'center',
      },
      cell: ({ row }) => {
        const { totalWins, totalBets } = row.original;
        const pl = Number(totalWins) == 0 ? -Number(totalBets) : Number(totalWins);
        return (
          <div className={`text-[13px] text-center min-w-[120px] ${getProfitLossClass(pl)}`}>
            {formatNumberWithCommas(pl)}
          </div>
        );
      },
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const { totalWins, totalBets } = row.original;
        const pl = Number(totalWins) == 0 ? -Number(totalBets) : Number(totalWins);
        const label = pl > 0 ? 'Win' : pl < 0 ? 'Loss' : 'Rollback';
        const color = pl > 0 ? 'text-green2' : pl < 0 ? 'text-red-600' : 'text-gray-500';

        return <span className={`  font-medium ${color}`}>{label}</span>;
      },
    },
  ];
  const betListColumn: ColumnDef<CasinoBetItem>[] = [
    ...commonColumns,
    ...(userType === 'h' ? hierarchyColumns : []),
    ...remainingColumns,
  ];

  return (
    <>
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Search */}

        {/* Right Actions */}
        <div className="flex sm:flex-row sm:items-center gap-1 w-full lg:w-auto">
          <div className="relative w-36 sm:w-60">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

            <Input
              type="text"
              placeholder="Search ..."
              className="w-full bg-transparent pl-9 text-textcolor border-green focus-visible:ring-green"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                resetPage();
              }}
            />
          </div>
          {/* Icons */}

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
        <div className="flex flex-wrap items-center gap-2">
          {images.map((imgName) => {
            const IconComponent = iconMap[imgName];

            if (!IconComponent) return null;

            return (
              <div
                key={imgName}
                className="border-textcolor border text-textcolor p-1.5 rounded-sm shrink-0"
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
      <div className="table-text">
        <ResponsiveDataTable
          data={casinoBetList ?? []}
          pinnedKeys={['gamename', 'market', 'plAmount', 'status']}
          columns={betListColumn}
          isLoading={isLoading}
          variant="default"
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

export default UserCasinoBets;
