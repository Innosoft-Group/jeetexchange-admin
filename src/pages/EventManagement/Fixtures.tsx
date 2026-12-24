import { X } from 'lucide-react';
import Dropdown from '@/components/common/Dropdown';
import Header from '@/components/common/Header';
import { Modal } from '@/components/common/Modal';
import Pagination from '@/components/common/Pagination';
import ResponsiveDataTable from '@/components/mobileCards/ResponsiveDataTable';
import FixtureCloseModal from './components/FixtureCloseModal';
import { getFixtureColumns } from './components/fixtureColumns';
import { FIXTURE_SPORT_OPTIONS, FIXTURE_STATUS_OPTIONS, PAGE_SIZE_OPTIONS } from './constants';
import { useFixtures } from './hooks/useFixtures';

const Fixtures = () => {
  const {
    canUpdateFixture,
    fixtures,
    totalItems,
    isLoading,
    search,
    setSearch,
    currentPage,
    setCurrentPage,
    pageSize,
    resetPage,
    rotating,
    pendingIds,
    isUpdating,
    selectedIds,
    selectAll,
    closeTargets,
    handleToggle,
    handleBulkInactive,
    handleBulkClose,
    openClose,
    cancelClose,
    confirmClose,
    handleSelectAll,
    handleRowSelect,
    handleRefresh,
    handleSportChange,
    handleStatusChange,
    handlePageSizeChange,
  } = useFixtures();

  const columns = getFixtureColumns({
    canUpdateFixture,
    serialOffset: (currentPage - 1) * pageSize,
    selectAll,
    selectedIds,
    pendingIds,
    onSelectAll: handleSelectAll,
    onRowSelect: handleRowSelect,
    onToggle: handleToggle,
    onClose: openClose,
  });

  return (
    <div className="padding">
      <Header
        title="Fixtures"
        input={true}
        onRefresh={handleRefresh}
        isRefreshing={rotating}
        setSearch={setSearch}
        search={search}
        resetPage={resetPage}
      />

      <div className="flex-between flex-wrap py-5 gap-3">
        <div className="flex-center gap-3 min-h-10 text-textcolor">
          {selectedIds.length > 0 && (
            <>
              <span className="text-sm font-semibold">{selectedIds.length} selected</span>
              <button
                type="button"
                disabled={isUpdating}
                onClick={handleBulkInactive}
                className="px-4 py-2 rounded-xl border-green text-green3 text-sm font-medium hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Inactive
              </button>
              <button
                type="button"
                disabled={isUpdating}
                onClick={handleBulkClose}
                className="px-4 py-2 rounded-xl bg-destructive text-white text-sm font-medium hover:bg-destructive/90 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Close
              </button>
            </>
          )}
        </div>

        <div className="flex-center gap-4">
          <Dropdown
            filterOptions={FIXTURE_STATUS_OPTIONS}
            onFilterChange={handleStatusChange}
            title="Status"
            style="py-2.5 rounded-xl"
            width="w-36 sm:w-48"
          />
          <Dropdown
            filterOptions={FIXTURE_SPORT_OPTIONS}
            onFilterChange={handleSportChange}
            title="Game"
            style="py-2.5 rounded-xl"
            width="w-36 sm:w-60"
          />
        </div>
      </div>

      <ResponsiveDataTable
        data={fixtures}
        columns={columns}
        pinnedKeys={['name', 'status', 'onOff']}
        actionKeys={['actions']}
        enableSelection={false}
        variant="default"
        isLoading={isLoading}
      />

      <div className="py-8">
        <Pagination
          currentPage={currentPage}
          totalItems={totalItems}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={handlePageSizeChange}
          pageSizeOptions={PAGE_SIZE_OPTIONS}
        />
      </div>

      <Modal
        open={closeTargets.length > 0}
        onOpenChange={() => !isUpdating && cancelClose()}
        title="Close Fixture"
        closeBtn={<X />}
      >
        {closeTargets.length > 0 && (
          <FixtureCloseModal
            fixtures={closeTargets}
            isLoading={isUpdating}
            onConfirm={confirmClose}
            onCancel={cancelClose}
          />
        )}
      </Modal>
    </div>
  );
};

export default Fixtures;
