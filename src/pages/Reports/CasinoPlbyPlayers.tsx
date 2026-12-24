import { DateRangePicker } from '@/components/common/DateRangePicker';
import Header from '@/components/common/Header';
import Pagination from '@/components/common/Pagination';
import ResponsiveDataTable from '@/components/mobileCards/ResponsiveDataTable';
import { Input } from '@/components/ui/input';
import { Tabs } from '@/components/ui/tab';
import { usePermissions } from '@/context/PermissionContext';
import { useCasinoPlByPlayer } from '@/hooks/Reporthooks/useCasinoPlbyPlayer';
import { RootState } from '@/store';
import { CasinoPlayerProfitLossItem } from '@/types';
import { formatNumberWithCommas, getProfitLossClass, getRoleBadge } from '@/utils';
import { BetListTab } from '@/utils/constent';
import { ColumnDef } from '@tanstack/react-table';
import { Search } from 'lucide-react';
import { useMemo } from 'react';
import { useSelector } from 'react-redux';

const CasinoPlByPlayer = () => {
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
    activeTab,
    handleTabChange,
    casinoPlByPlayer,
    totalItems,
    totals,
    isLoading,
    isFetching,
    handleExport,
  } = useCasinoPlByPlayer();
  const { hasModuleAccess } = usePermissions();
  const canDownloadReports = hasModuleAccess('MyReport', 'download');
  const loggedInRole = useSelector((state: RootState) => state.user.data?.role.name);
  const plByPlayerColumns = useMemo<ColumnDef<CasinoPlayerProfitLossItem>[]>(
    () => [
      {
        accessorKey: 'sno',
        header: 'S.No',
        cell: ({ row }) => <span className="">{(currentPage - 1) * pageSize + row.index + 1}</span>,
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
              accessorKey: 'parent',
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
            } as ColumnDef<CasinoPlayerProfitLossItem>,
          ]
        : []),
      {
        accessorKey: activeTab === 'Direct' ? 'status' : 'pl',
        header: 'User P/L',
        meta: { align: 'center' },
        cell: ({ row }) => {
          const { totalProfitLoss } = row.original;
          return (
            <span className={`flex-center text-xs ${getProfitLossClass(Number(totalProfitLoss))}`}>
              {formatNumberWithCommas(totalProfitLoss)}
            </span>
          );
        },
      },
    ],
    [activeTab, currentPage, pageSize]
  );

  return (
    <div className="padding">
      <Header
        title="Profit/Loss by Casino Players"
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
            className="bg-transparent pl-9 border-green focus-visible:ring-green"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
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
      {loggedInRole !== 'MASTER' && (
        <Tabs
          tabs={BetListTab}
          className="flex gap-2.5 bg-green/25 rounded-xl p-1 w-fit my-3"
          ActivetabClassName="bg-light-green rounded-lg"
          activeTab={activeTab}
          onTabChange={handleTabChange}
        />
      )}
      <ResponsiveDataTable
        data={casinoPlByPlayer}
        pinnedKeys={['username', 'parent', 'status', 'pl']}
        columns={plByPlayerColumns}
        variant="default"
        isLoading={isLoading || isFetching}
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

export default CasinoPlByPlayer;
