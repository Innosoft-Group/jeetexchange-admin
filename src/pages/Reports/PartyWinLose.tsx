import { DateRangePicker } from '@/components/common/DateRangePicker';
import Header from '@/components/common/Header';
import { Modal } from '@/components/common/Modal';
import Pagination from '@/components/common/Pagination';
import ResponsiveDataTable from '@/components/mobileCards/ResponsiveDataTable';
import { Input } from '@/components/ui/input';
import { usePartyWinLose } from '@/hooks/Reporthooks/usePartyWinLose';
import { Search, X } from 'lucide-react';
import PartyWinLoseDetail from './PartyWinLoseDetail';

type PartyWinLoseProps = {
  userId?: number | string;
  path?: string;
};

const PartyWinLose = ({ userId, path }: PartyWinLoseProps) => {
  const {
    currentPage,
    pageSize,
    search,
    selectedRange,
    appliedRange,
    rotating,
    setSearch,
    setCurrentPage,
    setPageSize,
    setSelectedRange,
    setAppliedRange,
    partyWinLose,
    totalItems,
    totals,
    partyWinLoseColumns,
    selectedUser,
    closeModal,
    isLoading,
    isFetching,
    resetPage,
    handleRefresh,
  } = usePartyWinLose(userId, path);

  return (
    <div className={userId ? '' : 'padding'}>
      <Header title="Party Win Loss" onRefresh={handleRefresh} isRefreshing={rotating} />

      <div className="flex-between flex-wrap gap-2 py-4">
        <div className="relative w-44 sm:w-60">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            placeholder={`Search...`}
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
            setCurrentPage(1);
          }}
          className="w-fit"
        />
      </div>

      <ResponsiveDataTable
        data={partyWinLose}
        columns={partyWinLoseColumns}
        pinnedKeys={['username', 'profitLoss', 'uplinePl']}
        isLoading={isLoading || isFetching}
        pageSize={pageSize}
        enableSelection={false}
        total={true}
        totals={totals}
      />
      <Pagination
        currentPage={currentPage}
        totalItems={totalItems}
        pageSize={pageSize}
        onPageChange={setCurrentPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setCurrentPage(1);
        }}
        pageSizeOptions={[10, 25, 50, 100]}
      />

      <Modal
        open={!!selectedUser}
        onOpenChange={closeModal}
        title="Party Win Loss"
        closeBtn={<X />}
        style="max-w-[95dvw] w-full"
      >
        {selectedUser && (
          <PartyWinLoseDetail
            key={selectedUser.userId}
            user={selectedUser}
            appliedRange={appliedRange}
          />
        )}
      </Modal>
    </div>
  );
};

export default PartyWinLose;
