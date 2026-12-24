import { DateRangePicker } from '@/components/common/DateRangePicker';
import Header from '@/components/common/Header';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import DownlineTree from './DownlineTree';
import Pagination from '@/components/common/Pagination';
import { usePlDownline } from '@/hooks/Reporthooks/usePlDownline';
import React, { useCallback } from 'react';
import ResponsiveDataTable from '@/components/mobileCards/ResponsiveDataTable';
import { usePermissions } from '@/context/PermissionContext';

type SubPlDownlineProps = {
  userId: string;
};

const SubPlDownline = React.memo(({ userId }: SubPlDownlineProps) => {
  return <DownlineTree userId={userId} />;
});

SubPlDownline.displayName = 'SubPlDownline';

const PlDownline = () => {
  const {
    currentPage,
    pageSize,
    search,
    selectedRange,
    rotating,
    setSearch,
    setCurrentPage,
    setPageSize,
    setSelectedRange,
    setAppliedRange,
    plDownline,
    totalItems,
    totals,
    plDownlineColumns,
    userRole,
    isLoading,
    isFetching,
    resetPage,
    handleRefresh,
    handleExport,
  } = usePlDownline();
  const { hasModuleAccess } = usePermissions();
  const canDownloadReports = hasModuleAccess('MyReport', 'download');

  const renderSubRow = useCallback(
    (rowData: { id: string }) => (
      <div className="bg-white">
        <div className="flex-between px-4 py-1 text-xs font-medium ">
          <div className="flex items-center gap-2">
            <span>Username</span>
          </div>

          <div className="w-[40dvw] grid grid-cols-3">
            <span className="flex-center">
              <span className="sm:hidden">P P/L</span>
              <span className="hidden sm:inline">Player P/L</span>
            </span>

            <span className="flex-center">
              <span className="sm:hidden">D P/L</span>
              <span className="hidden sm:inline">Downline P/L</span>
            </span>

            <span className="flex-center">
              <span className="sm:hidden">U P/L</span>
              <span className="hidden sm:inline">Upline P/L</span>
            </span>
          </div>
        </div>

        <SubPlDownline userId={rowData.id} />
      </div>
    ),
    []
  );

  return (
    <div className="padding">
      <Header
        title="Profit & Loss Report By Downline"
        showExport={true}
        onRefresh={handleRefresh}
        isRefreshing={rotating}
        handleExport={handleExport}
        canDownloadReports={canDownloadReports}
      />

      <div className="flex-between py-4">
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

      {/* <DataTable
        data={plDownline ?? []}
        columns={plDownlineColumns}
        enableAccordion={userRole?.role?.name === 'MASTER' ? false : true}
        enableSelection={false}
        renderSubRow={renderSubRow}
        accordionPosition={0}
        variant="secondary"
        isLoading={isLoading || isFetching}
        total={true}
        totals={totals}
      /> */}
      <ResponsiveDataTable
        data={plDownline ?? []}
        columns={plDownlineColumns}
        pinnedKeys={['username', 'downlinePl', 'uplinePl', 'status']}
        actionKeys={['actions']}
        isLoading={isLoading}
        pageSize={pageSize}
        enableAccordion={userRole?.role?.name === 'MASTER' ? false : true}
        enableSelection={false}
        renderSubRow={renderSubRow}
        accordionPosition={0}
        total={true}
        totals={totals}
      />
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
  );
};

export default PlDownline;
