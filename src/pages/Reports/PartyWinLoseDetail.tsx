import { DateRange } from '@/components/common/DateRangePicker';
import Pagination from '@/components/common/Pagination';
import ResponsiveDataTable from '@/components/mobileCards/ResponsiveDataTable';
import { Input } from '@/components/ui/input';
import { usePartyWinLoseByUser } from '@/hooks/Reporthooks/usePartyWinLose';
import { PartyWinLoseItem } from '@/types';
import { RefreshCw, Search } from 'lucide-react';

type PartyWinLoseDetailProps = {
  user: PartyWinLoseItem;
  appliedRange: DateRange | undefined;
};

const PartyWinLoseDetail = ({ user, appliedRange }: PartyWinLoseDetailProps) => {
  const {
    userStack,
    currentPage,
    pageSize,
    search,
    rotating,
    setSearch,
    setCurrentPage,
    setPageSize,
    resetPage,
    goToLevel,
    handleRefresh,
    list,
    totalItems,
    totals,
    columns,
    isLoading,
    isFetching,
  } = usePartyWinLoseByUser(user, appliedRange);

  return (
    <div className="text-textcolor">
      <div className="flex-between flex-wrap gap-2 pb-4">
        {/* breadcrumb of drilled-down users */}
        <div className="flex-start flex-wrap gap-1 text-sm">
          {userStack.map((item, index) => {
            const isLast = index === userStack.length - 1;
            return (
              <span key={item.userId} className="flex-start gap-1">
                <span
                  className={isLast ? 'font-semibold' : 'cursor-pointer text-blue underline'}
                  onClick={isLast ? undefined : () => goToLevel(index)}
                >
                  {item.username}
                </span>
                {!isLast && <span>/</span>}
              </span>
            );
          })}
        </div>

        <div className="flex-start gap-2">
          <div className="relative w-44 sm:w-60">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search..."
              className="bg-transparent pl-9 text-textcolor border-green focus-visible:ring-green"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                resetPage();
              }}
            />
          </div>
          <RefreshCw
            className={`h-4 w-4 cursor-pointer ${rotating ? 'animate-spin' : ''}`}
            onClick={handleRefresh}
          />
        </div>
      </div>

      <ResponsiveDataTable
        data={list}
        columns={columns}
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
    </div>
  );
};

export default PartyWinLoseDetail;
