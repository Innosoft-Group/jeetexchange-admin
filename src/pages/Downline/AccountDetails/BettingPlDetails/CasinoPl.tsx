import { DateRange, DateRangePicker } from '@/components/common/DateRangePicker';
import Pagination from '@/components/common/Pagination';
import { Input } from '@/components/ui/input';
import { useGetUserPlbyEventQuery } from '@/store/api/DownlineApi';
import { IEventProfitLossItem } from '@/types';
import { formatNumberWithCommas, getProfitLossClass, showToastMessage } from '@/utils';
import { ColumnDef } from '@tanstack/react-table';
import { MoveRight, Search, X } from 'lucide-react';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { SelectedMarketProps } from './SportsPL';
import { UserCasinoBets } from '@/components/routes';
import { Modal } from '@/components/common/Modal';
import { useDebounce } from '@/hooks';
import { useExportPlbyEventMutation } from '@/store/api/ExportApi';
import { reactIcons } from '@/utils/icons';
import ResponsiveDataTable from '@/components/mobileCards/ResponsiveDataTable';
import { usePermissions } from '@/context/PermissionContext';
const CasinoPl = () => {
  const [appliedRange, setAppliedRange] = useState<DateRange | undefined>(undefined);
  const [search, setSearch] = useState('');
  const [selectedRange, setSelectedRange] = useState<DateRange | undefined>({
    from: undefined,
    to: undefined,
  });
  const { hasModuleAccess } = usePermissions();
  const canDownload = hasModuleAccess('Users', 'download');
  const images: string[] = ['Excel', 'Pdf', 'Csv', 'refresh'];
  const iconMap: { [key: string]: React.ElementType } = {
    Excel: reactIcons.excel,
    Pdf: reactIcons.pdf,
    Csv: reactIcons.csv,
    refresh: reactIcons.refresh,
  };
  const { memberid } = useParams();
  const [selectedMarket, setSelectedMarket] = useState<SelectedMarketProps | null>(null);
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const closeModal = () => setActiveModal(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const resetPage = () => setCurrentPage(1);
  const debounceSearch = useDebounce(search, 500);
  const [exportPlCasinoByPlayer] = useExportPlbyEventMutation();
  const queryParms = () => ({
    searchByEvent: debounceSearch,
    gameType: 'CASINO',

    fromDate: appliedRange?.from?.toISOString(),
    toDate: appliedRange?.to?.toISOString(),
    userId: Number(memberid),
  });
  const { data, isFetching, isLoading, refetch } = useGetUserPlbyEventQuery(
    {
      page: currentPage,
      limit: pageSize,
      ...queryParms(),
    },
    { skip: !memberid }
  );
  const plByEvent = data?.eventProfitLoss;
  const totalItems = data?.pagination?.totalItems;

  const plByEventColumns: ColumnDef<IEventProfitLossItem>[] = [
    {
      accessorKey: 'sno',
      header: 'S.No',
      meta: {
        align: 'center',
      },
      cell: ({ row }) => (
        <div className="text-center text-sm">{(currentPage - 1) * pageSize + row.index + 1}</div>
      ),
    },
    {
      accessorKey: 'gameName',
      header: 'Event Name',
      cell: ({ row }) => {
        const { gameName, gameId, gameProviderName } = row.original;
        return (
          <div className=" flex-start gap-3">
            <span className="font-medium">{gameProviderName}</span>
            <MoveRight size={10} />
            <span
              onClick={() => {
                setActiveModal('casino-bet-list');
                setSelectedMarket({
                  id: gameId,
                  eventname: gameName,
                });
              }}
              className="text-purple cursor-pointer underline"
            >
              {gameName}
            </span>
          </div>
        );
      },
    },
    {
      accessorKey: 'totalStake',
      header: 'Stake',
      meta: {
        align: 'center',
      },
      cell: ({ row }) => {
        const { totalStake } = row.original;
        return <div className="text-center ">{formatNumberWithCommas(totalStake)}</div>;
      },
    },
    {
      accessorKey: 'playerpl',
      header: 'Player P/L',
      meta: {
        align: 'center',
      },
      cell: ({ row }) => {
        const { totalProfitLoss } = row.original;
        return (
          <div className={` text-center ${getProfitLossClass(Number(totalProfitLoss))}`}>
            {formatNumberWithCommas(totalProfitLoss)}
          </div>
        );
      },
    },
  ];
  const handleExportClick = (imgName: string) => {
    if (imgName === 'refresh') {
      refetch();
    } else {
      canDownload && handleExport?.(imgName);
    }
  };
  const handleExport = async (format: string) => {
    if (data?.eventProfitLoss?.length === 0) {
      return showToastMessage('error', 'No Data To Export');
    }
    try {
      const userTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const result = await exportPlCasinoByPlayer({
        exportFormat: format,
        timezone: userTimezone,
        ...queryParms(),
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
    <>
      <div className="mb-6 flex-between flex-wrap gap-2">
        <div className=" relative max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            placeholder={`Search by game name ...`}
            className="bg-transparent pl-9 text-textcolor border-green focus-visible:ring-green"
            onChange={(e) => {
              setSearch(e.target.value);
              resetPage();
            }}
          />
        </div>

        <div className="flex items-center gap-3">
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
          data={plByEvent || []}
          columns={plByEventColumns}
          pinnedKeys={['gameName', 'market', 'market', 'playerPl']}
          actionKeys={[]}
          variant="default"
          isLoading={isLoading || isFetching}
        />
      </div>
      <Pagination
        currentPage={currentPage}
        totalItems={totalItems || 0}
        pageSize={pageSize}
        onPageChange={setCurrentPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setCurrentPage(1); // reset to first page when size changes
        }}
        pageSizeOptions={[10, 25, 50, 100]}
      />
      <Modal
        open={!!activeModal}
        onOpenChange={closeModal}
        title={`${selectedMarket?.eventname}`}
        closeBtn={<X />}
        style="max-w-[95dvw]"
      >
        {activeModal === 'casino-bet-list' && <UserCasinoBets selectedMarket={selectedMarket} />}
      </Modal>
    </>
  );
};

export default CasinoPl;
