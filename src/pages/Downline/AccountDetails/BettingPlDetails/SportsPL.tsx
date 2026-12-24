import DataTable from '@/components/common/DataTable';
import { DateRange, DateRangePicker } from '@/components/common/DateRangePicker';
import { Modal } from '@/components/common/Modal';
import Pagination from '@/components/common/Pagination';
import ResponsiveDataTable from '@/components/mobileCards/ResponsiveDataTable';
import { UserSportsBets } from '@/components/routes';
import { Input } from '@/components/ui/input';
import { useDebounce } from '@/hooks';
import { useGetUserPlbyEventQuery } from '@/store/api/DownlineApi';
import { useExportPlbyEventMutation } from '@/store/api/ExportApi';
import { useGetPlbyMarketUsersQuery } from '@/store/api/reportsApi';
import { IEventProfitLossItem, MarketProfitLossItem } from '@/types';
import { formatNumberWithCommas, getProfitLossClass, showToastMessage } from '@/utils';
import { reactIcons } from '@/utils/icons';
import { ColumnDef } from '@tanstack/react-table';
import { MoveRight, Search, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import ParticularSportBets from './ParticularSportBets';
import { usePermissions } from '@/context/PermissionContext';
const EventMarket = ({
  memberid,
  id,
  setActiveModal,
  setSelectedMarket,
}: {
  memberid: string;
  id: string;
  setActiveModal: (modal: string | null) => void;
  setSelectedMarket: (market: SelectedMarketProps) => void;
}) => {
  const [page, setPage] = useState(1);
  const [list, setList] = useState<MarketProfitLossItem[]>([]);
  const [hasMore, setHasMore] = useState(true);

  const observerRef = useRef<HTMLDivElement | null>(null);

  const { data, isLoading, isFetching, isError } = useGetPlbyMarketUsersQuery(
    { id, memberid, page, limit: 20 },
    { skip: !id }
  );

  /* Reset when event id changes */
  useEffect(() => {
    setPage(1);
    setList([]);
    setHasMore(true);
  }, [id]);

  /* Append data */
  useEffect(() => {
    if (!data?.marketProfitLoss) return;

    setList((prev) => (page === 1 ? data.marketProfitLoss : [...prev, ...data.marketProfitLoss]));

    if (data.marketProfitLoss.length < 20) {
      setHasMore(false);
    }
  }, [data, page]);

  /* Infinite scroll observer */
  useEffect(() => {
    if (!hasMore || isFetching || isError) return;

    const node = observerRef.current;
    if (!node) return;
    const observer = new IntersectionObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;

      if (entry.isIntersecting) {
        setPage((prev) => prev + 1);
      }
    });

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, isFetching]);
  const plByMarketColumns: ColumnDef<MarketProfitLossItem>[] = [
    {
      accessorKey: 'sno',
      header: 'S.No',
      meta: {
        align: 'center',
      },
      cell: ({ row }) => {
        return <div className="text-center">{row.index + 1}</div>;
      },
    },
    {
      accessorKey: 'market',
      header: 'Market Name',
      cell: ({ row }) => {
        const { marketName, marketId, sport } = row.original;
        return (
          <div
            onClick={() => {
              setActiveModal('bet-list');
              setSelectedMarket({
                id: marketId,
                sport: sport,
                eventname: sport,
                eventId: id,
              });
            }}
            className="flex-start gap-3 text-blue underline cursor-pointer"
          >
            {marketName}
          </div>
        );
      },
    },
    {
      accessorKey: 'stake',
      header: 'Stake',
      meta: {
        align: 'center',
      },
      cell: ({ row }) => {
        const { totalStake } = row.original;
        return <div className=" text-center ">{formatNumberWithCommas(totalStake)}</div>;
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
          <div
            className={`text-center ${Number(totalProfitLoss) > 0 ? 'text-green-600' : 'text-red-700'}`}
          >
            {formatNumberWithCommas(totalProfitLoss)}
          </div>
        );
      },
    },
    // {
    //   accessorKey: 'downlinepl',
    //   header: 'Downline P/L',
    //   cell: ({ row }) => {
    //     const { totalprofitloss } = row.original;
    //     return (
    //       <span
    //         className={`text-sm ${Number(totalprofitloss) > 0 ? 'text-green' : 'text-red-700'}`}
    //       >
    //         {totalprofitloss}
    //       </span>
    //     );
    //   },
    // },
    // {
    //   accessorKey: '',
    //   header: 'Upline P/L',
    //   cell: ({ row }) => {
    //     const { totalprofitloss } = row.original;
    //     const formatted =
    //       Number(totalprofitloss) > 0
    //         ? `-${totalprofitloss}`
    //         : `${Math.abs(Number(totalprofitloss))}`;
    //     return (
    //       <span className={`text-sm ${Number(formatted) > 0 ? 'text-green' : 'text-red-700'}`}>
    //         {formatted}
    //       </span>
    //     );
    //   },
    // },
  ];
  return (
    <div className="relative">
      <DataTable
        data={list}
        columns={plByMarketColumns}
        variant="default"
        headerClassName="h-6 font-normal text-[13px]"
        isLoading={isLoading && page === 1}
      />

      {hasMore && (
        <div ref={observerRef} className="h-6 flex justify-center">
          {isFetching && <span className="text-xs text-muted-foreground">Loading more…</span>}
        </div>
      )}
    </div>
  );
};
export interface SelectedMarketProps {
  id?: string | number;
  sport?: string;
  eventname?: string;
  eventId?: string;
}
const SportsPL = () => {
  const [appliedRange, setAppliedRange] = useState<DateRange | undefined>(undefined);
  const [search, setSearch] = useState('');
  const [selectedRange, setSelectedRange] = useState<DateRange | undefined>({
    from: undefined,
    to: undefined,
  });
  const { memberid } = useParams();
  const [selectedMarket, setSelectedMarket] = useState<SelectedMarketProps | null>(null);
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const closeModal = () => setActiveModal(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const resetPage = () => setCurrentPage(1);
  const debounceSearch = useDebounce(search, 500);
  const images: string[] = ['Excel', 'Pdf', 'Csv', 'refresh'];
  const { hasModuleAccess } = usePermissions();
  const canDownload = hasModuleAccess('Users', 'download');
  const iconMap: { [key: string]: React.ElementType } = {
    Excel: reactIcons.excel,
    Pdf: reactIcons.pdf,
    Csv: reactIcons.csv,
    refresh: reactIcons.refresh,
  };
  const [exportPlbyEvent] = useExportPlbyEventMutation();
  const { data, isFetching, isLoading, refetch } = useGetUserPlbyEventQuery(
    {
      searchByEvent: debounceSearch,
      gameType: 'SPORTS',
      page: currentPage,
      limit: pageSize,
      fromDate: appliedRange?.from?.toISOString(),
      toDate: appliedRange?.to?.toISOString(),
      userId: Number(memberid),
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
      cell: ({ row }) => {
        return <div className="text-center">{(currentPage - 1) * pageSize + row.index + 1}</div>;
      },
    },
    {
      accessorKey: 'eventName',
      header: 'Event Name',
      cell: ({ row }) => {
        const { eventName, sport } = row.original;
        return (
          <div className="flex-start gap-3">
            <span className="font-medium">{sport}</span>
            <MoveRight size={10} />
            <span className="text-purple">{eventName}</span>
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
      const result = await exportPlbyEvent({
        exportFormat: format,
        timezone: userTimezone,
        searchByEvent: debounceSearch,
        gameType: 'SPORTS',
        fromDate: appliedRange?.from?.toISOString(),
        toDate: appliedRange?.to?.toISOString(),
        userId: Number(memberid),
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
      <div className="mb-6 flex-between flex-wrap gap-2 ">
        <div className=" relative max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            placeholder={`Search by event name...`}
            className="bg-transparent pl-9 text-textcolor border-green focus-visible:ring-green"
            value={search}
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
                  className="border border-textcolor text-textcolor p-1 rounded-sm"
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
          pinnedKeys={['eventName', 'market', 'market', 'playerPl']}
          actionKeys={[]}
          variant="default"
          isLoading={isLoading || isFetching}
          enableAccordion={true}
          enableSelection={false}
          renderSubRow={(rowData) =>
            memberid && rowData?.eventId ? (
              <EventMarket
                memberid={memberid}
                id={rowData.eventId}
                setActiveModal={setActiveModal}
                setSelectedMarket={setSelectedMarket}
              />
            ) : null
          }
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
        title={`${selectedMarket?.sport}`}
        closeBtn={<X />}
        style="max-w-[95dvw] w-full"
      >
        {activeModal === 'bet-list' && <ParticularSportBets selectedMarket={selectedMarket} />}
      </Modal>
    </>
  );
};

export default SportsPL;
