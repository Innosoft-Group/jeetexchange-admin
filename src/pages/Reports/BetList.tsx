import { DateRange, DateRangePicker } from '@/components/common/DateRangePicker';
import Dropdown from '@/components/common/Dropdown';
import Header from '@/components/common/Header';
import Pagination from '@/components/common/Pagination';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { SelectedMarketProps } from './PlByEvent';
import { Tabs } from '@/components/ui/tab';
import { BetListTab, Sports } from '@/utils/constent';
import { useBetList } from '@/hooks/Reporthooks/useBetlist';

import { RootState } from '@/store';
import { useSelector } from 'react-redux';
import ResponsiveDataTable from '@/components/mobileCards/ResponsiveDataTable';
import { usePermissions } from '@/context/PermissionContext';

const BetList = ({
  selectedMarket,
  initialRange,
}: {
  selectedMarket?: SelectedMarketProps | null;
  initialRange?: DateRange;
}) => {
  const {
    currentPage,
    pageSize,
    search,
    selectedRange,
    setSearch,
    setCurrentPage,
    setPageSize,
    setSelectedRange,
    setAppliedRange,
    setSport,
    setCompetitionId,
    setEventId,
    setMarket,
    setStatus,
    betList,
    totalItems,
    betListColumn,
    compitition,
    events,
    isLoading,
    isFetching,
    rotating,
    handleRefresh,
    handleTabChange,
    activeTab,
    resetPage,
    sport,
    competitionId,
    eventId,
    sportOptions,
    competitionOptions,
    eventOptions,
    handleExport,
  } = useBetList({ selectedMarket, initialRange });
  const loggedInRole = useSelector((state: RootState) => state.user.data?.role.name);
  const { hasModuleAccess } = usePermissions();
  const canDownloadReports = hasModuleAccess('MyReport', 'download');
  return (
    <div className="padding">
      {!selectedMarket && (
        <Header
          title="Bet List"
          showExport={true}
          onRefresh={handleRefresh}
          isRefreshing={rotating}
          handleExport={handleExport}
          canDownloadReports={canDownloadReports}
        />
      )}
      <div
        className={
          selectedMarket ? 'mt-2 flex flex-col gap-2 sm:gap-4' : 'flex flex-col gap-2 mt-2 sm:gap-4'
        }
      >
        {/* Top Section */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Search */}
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 -translate-x-0 text-muted-foreground" />

            <Input
              type="text"
              placeholder="Search by username..."
              className="w-full border-green bg-transparent pl-9 focus-visible:ring-green"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                resetPage();
              }}
            />
          </div>

          {/* Status + Date */}
          <div className="flex items-center justify-between gap-2">
            <Dropdown
              filterOptions={['All', 'Pending', 'Won', 'Lost', 'Rollback', 'Cancelled']}
              onFilterChange={(filter) => {
                setStatus(filter);
                resetPage();
              }}
              title="Status"
              width="w-full sm:w-[150px]"
            />

            <DateRangePicker
              value={selectedRange}
              onChange={(newRange) => setSelectedRange(newRange)}
              onApply={() => {
                setAppliedRange(selectedRange);
                resetPage();
              }}
              className="w-[300px] max-sm:w-fit"
            />
          </div>
        </div>

        {/* Bottom Section */}
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          {/* Filters */}
          {!selectedMarket && (
            <div className="flex flex-wrap gap-3">
              <Dropdown
                filterOptions={sportOptions}
                onFilterChange={(filter) => {
                  const selected = Sports?.find((s) => s.label === filter);
                  setSport(String(selected?.id ?? ''));
                  resetPage();
                }}
                title="Sports"
                width="w-full sm:w-[180px]"
              />

              {sport !== 'All' && (
                <Dropdown
                  filterOptions={competitionOptions}
                  onFilterChange={(filter) => {
                    const selectedCompetition = compitition?.find((c) => c.name === filter);

                    setCompetitionId(filter === 'All' ? undefined : selectedCompetition?.id);

                    resetPage();
                  }}
                  title="Tournament"
                  width="w-full sm:min-w-[250px]"
                />
              )}

              {competitionId && sport !== 'All' && (
                <Dropdown
                  filterOptions={eventOptions}
                  onFilterChange={(filter) => {
                    const selectedEvents = events?.find((c) => c.name === filter);

                    setEventId(filter === 'All' ? undefined : selectedEvents?.id);
                  }}
                  title="Match"
                  width="w-full sm:min-w-[250px]"
                />
              )}

              {eventId && sport !== 'All' && (
                <Dropdown
                  filterOptions={['All', 'NORMAL', 'FANCY', 'PREMIUM', 'BOOKMAKER']}
                  onFilterChange={(filter) => {
                    setMarket(filter);
                  }}
                  title="Market"
                  width="w-full sm:min-w-[250px]"
                />
              )}
            </div>
          )}

          {/* Tabs */}
          {loggedInRole !== 'MASTER' && (
            <div className="overflow-x-auto">
              <Tabs
                tabs={BetListTab}
                className="flex w-max gap-2.5 rounded-xl bg-green/25 p-1"
                ActivetabClassName="bg-light-green rounded-lg"
                activeTab={activeTab}
                onTabChange={handleTabChange}
              />
            </div>
          )}
        </div>
      </div>

      <div className="py-2">
        {/* <DataTable
          data={betList ?? []}
          columns={betListColumn}
          isLoading={isLoading || isFetching}
          variant="secondary"
        /> */}
        <ResponsiveDataTable
          data={betList ?? []}
          columns={betListColumn}
          pinnedKeys={['username', 'stake', 'market', 'plAmount', 'status']}
          actionKeys={['actions']}
          isLoading={isFetching}
          pageSize={pageSize}
          total
          // totals={totals}
        />
      </div>

      <div className="py-4">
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
    </div>
  );
};

export default BetList;
