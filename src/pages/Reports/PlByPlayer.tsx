import { DateRangePicker } from '@/components/common/DateRangePicker';
import Header from '@/components/common/Header';
import Pagination from '@/components/common/Pagination';
import ResponsiveDataTable from '@/components/mobileCards/ResponsiveDataTable';
import { Input } from '@/components/ui/input';
import { Tabs } from '@/components/ui/tab';
import { usePermissions } from '@/context/PermissionContext';
import { usePlByPlayer } from '@/hooks/Reporthooks/usePlbyPlayer';
import { RootState } from '@/store';
import { PlayerProfitLossItem } from '@/types';
import { formatNumberWithCommas, getProfitLossClass, getRoleBadge } from '@/utils';
import { BetListTab } from '@/utils/constent';
import { ColumnDef } from '@tanstack/react-table';
import { Search } from 'lucide-react';
import { useMemo } from 'react';
import { useSelector } from 'react-redux';

const PlByPlayer = () => {
  const {
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    search,
    setSearch,
    setAppliedRange,
    selectedRange,
    setSelectedRange,
    rotating,
    handleRefresh,
    resetPage,
    activeTab,
    handleTabChange,
    plByPlayer,
    totals,
    totalItems,
    isLoading,
    isFetching,
    handleExport,
  } = usePlByPlayer();
  const { hasModuleAccess } = usePermissions();
  const canDownloadReports = hasModuleAccess('MyReport', 'download');
  const loggedInRole = useSelector((state: RootState) => state.user.data?.role.name);
  const plByPlayerColumns: ColumnDef<PlayerProfitLossItem>[] = useMemo(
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
        accessorKey: 'username',
        header: 'Username',
        cell: ({ row }) => {
          const { username } = row.original;
          return <span className=" text-purple">{username}</span>;
        },
      },
      ...(activeTab === 'Hierarchy'
        ? [
            {
              accessorKey: 'actions',
              header: 'Parent',
              cell: ({ row }) => {
                const { uplineDetails } = row.original;
                const { code, bg } = getRoleBadge(uplineDetails?.role || '');
                return (
                  <div className="flex items-center gap-1">
                    <div
                      className={`flex h-6 w-6 p-0.5 items-center justify-center rounded-lg ${bg}  text-white text-xs font-medium`}
                    >
                      {code}
                    </div>
                    <span className=" text-dark-gray2">{uplineDetails?.name}</span>
                  </div>
                );
              },
            } as ColumnDef<PlayerProfitLossItem>,
          ]
        : []),
      {
        accessorKey: 'status',
        header: 'User P/L',
        meta: {
          align: 'center',
        },
        cell: ({ row }) => {
          const { profitLoss } = row.original;
          return (
            <span className={`flex-center text-xs  ${getProfitLossClass(Number(profitLoss))}`}>
              {formatNumberWithCommas(profitLoss)}
            </span>
          );
        },
      },
    ],
    [currentPage, pageSize, activeTab]
  );

  return (
    <div className="padding">
      <Header
        title="Profit/Loss by Player"
        showExport={true}
        onRefresh={handleRefresh}
        isRefreshing={rotating}
        handleExport={handleExport}
        canDownloadReports={canDownloadReports}
      />
      <div className="flex-between py-2">
        <div className="relative w-44 sm:w-60">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            placeholder={`Search...`}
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
        />
      </div>
      {loggedInRole !== 'MASTER' && (
        <Tabs
          tabs={BetListTab}
          className="flex gap-2.5 bg-green/25 rounded-xl p-1 w-fit my-3"
          ActivetabClassName="bg-light-green rounded-lg"
          activeTab={activeTab}
          onTabChange={handleTabChange}
        />
      )}

      {/* <DataTable
        data={plByPlayer ?? []}
        columns={plByPlayerColumns}
        variant="secondary"
        isLoading={isLoading || isFetching}
        total={true}
        totals={totals}
      /> */}
      <ResponsiveDataTable
        data={plByPlayer ?? []}
        columns={plByPlayerColumns}
        pinnedKeys={['username', 'status']}
        actionKeys={['actions']}
        isLoading={isLoading || isFetching}
        pageSize={pageSize}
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

export default PlByPlayer;
