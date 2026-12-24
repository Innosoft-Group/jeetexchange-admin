import { DateRange, DateRangePicker } from '@/components/common/DateRangePicker';
import Header from '@/components/common/Header';
import Pagination from '@/components/common/Pagination';
import { Input } from '@/components/ui/input';
import { Tabs } from '@/components/ui/tab';
import { BetListTab } from '@/utils/constent';
import { Search } from 'lucide-react';
import { SelectedMarketProps } from './PlByEvent';
import Dropdown from '@/components/common/Dropdown';
import { useCasinoBetList } from '@/hooks/Reporthooks/useCasinoBetlist';
import { RootState } from '@/store';
import { useSelector } from 'react-redux';
import ResponsiveDataTable from '@/components/mobileCards/ResponsiveDataTable';
import { usePermissions } from '@/context/PermissionContext';

const CasinoBetList = ({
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
    setStatus,
    casinoBetList,
    totalItems,
    betListColumn,
    isLoading,
    isFetching,
    rotating,
    handleRefresh,
    handleTabChange,
    activeTab,
    resetPage,
    handleExport,
  } = useCasinoBetList({ selectedMarket, initialRange });
  const loggedInRole = useSelector((state: RootState) => state.user.data?.role.name);
  const { hasModuleAccess } = usePermissions();
  const canDownloadReports = hasModuleAccess('MyReport', 'download');
  return (
    <div className="padding">
      {!selectedMarket && (
        <Header
          title="Casino Bet List"
          showExport={true}
          onRefresh={handleRefresh}
          isRefreshing={rotating}
          handleExport={handleExport}
          canDownloadReports={canDownloadReports}
        />
      )}
      <div className="flex flex-col gap-2 mt-2 sm:gap-4">
        {/* Top Section */}
        <div className="flex flex-col gap-3">
          {/* Search + Date */}
          <div className="flex items-center justify-between gap-3">
            {/* Search */}
            <div className="relative w-44 sm:w-60">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

              <Input
                type="text"
                placeholder="Search..."
                className="w-full border-green bg-transparent pl-9 focus-visible:ring-green"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  resetPage();
                }}
              />
            </div>

            {/* Date Picker */}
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

          {/* Tabs + Status */}
          <div className="flex flex-wrap flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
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

            {/* Status Dropdown */}
            <Dropdown
              filterOptions={['All', 'Won', 'Lost', 'Rollback']}
              onFilterChange={(filter) => {
                setStatus(filter);
                resetPage();
              }}
              title="Status"
              width="w-full sm:min-w-[150px]"
            />
          </div>
        </div>
      </div>
      <div className="py-2">
        {/* <DataTable
          data={casinoBetList ?? []}
          columns={betListColumn}
          isLoading={isLoading || isFetching}
          variant="secondary"
        /> */}

        <ResponsiveDataTable
          data={casinoBetList ?? []}
          columns={betListColumn}
          pinnedKeys={['username', 'pl', 'betAmount', 'gamename', 'status']}
          actionKeys={['actions']}
          isLoading={isFetching || isLoading}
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

export default CasinoBetList;
