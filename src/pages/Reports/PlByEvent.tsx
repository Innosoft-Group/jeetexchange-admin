import { DataTable } from '@/components/common/DataTable';
import { DateRangePicker } from '@/components/common/DateRangePicker';
import Dropdown from '@/components/common/Dropdown';
import Header from '@/components/common/Header';
import { Modal } from '@/components/common/Modal';
import Pagination from '@/components/common/Pagination';
import ResponsiveDataTable from '@/components/mobileCards/ResponsiveDataTable';
import { BetList, CasinoBetList } from '@/components/routes';
import { Input } from '@/components/ui/input';
import { Tabs } from '@/components/ui/tab';
import { usePermissions } from '@/context/PermissionContext';
import { useEventMarket } from '@/hooks/Reporthooks/useEventMarket';
import { usePlByEvent } from '@/hooks/Reporthooks/usePlbyEvent';
import { IEventProfitLossItem } from '@/types';
import { formatNumberWithCommas, getProfitLossClass } from '@/utils';
import { EventTabs, Sports } from '@/utils/constent';
import { ColumnDef } from '@tanstack/react-table';
import { MoveRight, Search, X } from 'lucide-react';
import { useMemo } from 'react';

export interface SelectedMarketProps {
  id?: string | number;
  sport?: string;
  eventname?: string;
  eventId?: string;
}

const EventMarket = ({
  id,
  setActiveModal,
  setSelectedMarket,
}: {
  id: string;
  setActiveModal: (modal: string | null) => void;
  setSelectedMarket: (market: SelectedMarketProps) => void;
}) => {
  const { list, columns, observerRef, hasMore, isLoading, isFetching, page } = useEventMarket(
    id,
    setActiveModal,
    setSelectedMarket
  );

  return (
    <div className="relative">
      <ResponsiveDataTable
        data={list}
        columns={columns}
        pinnedKeys={['market']}
        variant="default"
        headerClassName="h-6 font-normal text-[13px]"
        isLoading={(isLoading || isFetching) && page === 1}
      />

      {hasMore && (
        <div ref={observerRef} className="h-6 flex justify-center">
          {isFetching && <span className="text-xs text-muted-foreground">Loading more…</span>}
        </div>
      )}
    </div>
  );
};

const PlByEvent = () => {
  const {
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    resetPage,
    search,
    setSearch,
    sport,
    setSport,
    activeTab,
    handleTabChange,
    appliedRange,
    setAppliedRange,
    selectedRange,
    setSelectedRange,
    activeModal,
    setActiveModal,
    selectedMarket,
    setSelectedMarket,
    closeModal,
    plByEvent,
    totalItems,
    isLoading,
    isFetching,
    rotating,
    handleRefresh,
    handleExport,
  } = usePlByEvent();
  const { hasModuleAccess } = usePermissions();
  const canDownloadReports = hasModuleAccess('MyReport', 'download');

  const plByEventColumns = useMemo<ColumnDef<IEventProfitLossItem>[]>(
    () => [
      {
        accessorKey: 'sno',
        header: 'S.No',
        meta: {
          align: 'center',
        },
        cell: ({ row }) => (
          <span className="flex-center">{(currentPage - 1) * pageSize + row.index + 1}</span>
        ),
      },
      {
        accessorKey: 'name',
        header: `${activeTab === 'Sports' ? 'Event' : 'Game'} Name`,
        cell: ({ row }) => {
          const { eventName, sport, gameName, gameId, gameProviderName } = row.original;
          return (
            <>
              {activeTab === 'Casino' ? (
                <div className=" flex-start gap-3 max-w-[400px]">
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
              ) : (
                <div className=" flex-start gap-3 max-w-[400px]">
                  <span className="font-medium">{sport}</span>
                  <MoveRight size={10} />
                  <span className="text-purple">{eventName}</span>
                </div>
              )}
            </>
          );
        },
      },
      {
        accessorKey: 'totalStake',
        header: 'Stake',
        meta: { align: 'center' },
        cell: ({ row }) => {
          const { totalStake } = row.original;
          return <span className="flex-center ">{formatNumberWithCommas(totalStake)}</span>;
        },
      },
      {
        accessorKey: 'playerpl',
        header: 'Player P/L',
        meta: { align: 'center' },
        cell: ({ row }) => {
          const { totalProfitLoss } = row.original;
          return (
            <span className={`flex-center ${getProfitLossClass(Number(totalProfitLoss))}`}>
              {formatNumberWithCommas(totalProfitLoss)}
            </span>
          );
        },
      },
      {
        accessorKey: 'downlinepl',
        header: 'Downline P/L',
        meta: { align: 'center' },
        cell: ({ row }) => {
          const { downlineProfitLoss } = row.original;

          return (
            <span className={`flex-center ${getProfitLossClass(Number(downlineProfitLoss))}`}>
              {formatNumberWithCommas(downlineProfitLoss)}
            </span>
          );
        },
      },
      {
        accessorKey: 'status',
        header: 'Upline P/L',
        meta: { align: 'center' },
        cell: ({ row }) => {
          const { uplineProfitLoss } = row.original;
          // const formatted =
          //   Number(totalProfitLoss) > 0
          //     ? `-${totalProfitLoss}`
          //     : `${Math.abs(Number(totalProfitLoss))}`;
          return (
            <span className={`flex-center text-xs ${getProfitLossClass(Number(uplineProfitLoss))}`}>
              {formatNumberWithCommas(uplineProfitLoss)}
            </span>
          );
        },
      },
    ],
    [currentPage, pageSize, activeTab, setActiveModal, setSelectedMarket]
  );

  return (
    <div className="padding">
      <Header
        title="Profit/Loss Report by Event"
        showExport={true}
        onRefresh={handleRefresh}
        isRefreshing={rotating}
        handleExport={handleExport}
        canDownloadReports={canDownloadReports}
      />
      <div className="flex-between py-2">
        <div className="relative w-40 sm:w-60">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            placeholder={`Search by ${activeTab === 'Sports' ? 'Event' : 'Game'} name...`}
            className="bg-transparent pl-9 text-dark-gray border-green focus-visible:ring-green"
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
            setCurrentPage(1);
          }}
          className="w-fit"
        />
      </div>
      <div className="flex-between gap-2 mb-2">
        <div>
          {activeTab === 'Sports' && (
            <Dropdown
              filterOptions={Sports?.map((s) => s?.label)}
              onFilterChange={(filter) => {
                const selected = Sports?.find((s) => s.label === filter);
                setSport(String(selected?.id) ?? '');
                resetPage();
              }}
              width="w-44"
              title="Game"
            />
          )}
        </div>
        <Tabs
          tabs={EventTabs}
          className="flex gap-2.5 bg-green/25 rounded-xl p-1 w-fit"
          ActivetabClassName="bg-light-green rounded-lg"
          activeTab={activeTab}
          onTabChange={handleTabChange}
        />
      </div>

      <ResponsiveDataTable
        data={plByEvent ?? []}
        columns={plByEventColumns}
        pinnedKeys={['name', 'status']}
        actionKeys={['actions']}
        isLoading={isLoading || isFetching}
        pageSize={pageSize}
        enableAccordion={activeTab === 'Casino' ? false : true}
        enableSelection={false}
        renderSubRow={(rowData) => (
          <EventMarket
            id={rowData?.eventId}
            setActiveModal={setActiveModal}
            setSelectedMarket={setSelectedMarket}
          />
        )}
        // accordionPosition={0}
        // total={true}
        // totals={totals}
      />
      {/* <DataTable
        data={plByEvent ?? []}
        columns={plByEventColumns}
        variant="secondary"
        enableAccordion={activeTab === 'Casino' ? false : true}
        enableSelection={false}
        renderSubRow={(rowData) => (
          <EventMarket
            id={rowData?.eventId}
            setActiveModal={setActiveModal}
            setSelectedMarket={setSelectedMarket}
          />
        )}
        isLoading={isLoading || isFetching}
      /> */}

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

      {activeModal && (
        <Modal
          open={!!activeModal}
          onOpenChange={closeModal}
          title={`${activeModal === 'bet-list' ? selectedMarket?.sport : selectedMarket?.eventname}`}
          closeBtn={<X />}
          style="max-w-[95dvw]"
        >
          <div className="overflow-auto">
            {activeModal === 'bet-list' && <BetList selectedMarket={selectedMarket} initialRange={appliedRange} />}
            {activeModal === 'casino-bet-list' && <CasinoBetList selectedMarket={selectedMarket} initialRange={appliedRange} />}
          </div>
        </Modal>
      )}
    </div>
  );
};

export default PlByEvent;
