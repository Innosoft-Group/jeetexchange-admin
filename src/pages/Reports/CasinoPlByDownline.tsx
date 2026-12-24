import React, { useCallback, useMemo } from 'react';
import Header from '@/components/common/Header';
import Pagination from '@/components/common/Pagination';
import { DateRangePicker } from '@/components/common/DateRangePicker';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { ColumnDef } from '@tanstack/react-table';
import { CasinoDownlineProfitLossItem } from '@/types';
import DownlineTree from './DownlineTree';
import { formatNumberWithCommas, getProfitLossClass, getRoleBadge } from '@/utils';
import { useCasinoPlByDownline } from '@/hooks/Reporthooks/useCasinoPlDownline';
import ResponsiveDataTable from '@/components/mobileCards/ResponsiveDataTable';
import { usePermissions } from '@/context/PermissionContext';

type SubPlDownlineProps = {
  userId: string;
};

const SubPlDownline = React.memo(({ userId }: SubPlDownlineProps) => {
  return <DownlineTree userId={userId} mode="casino" />;
});

SubPlDownline.displayName = 'SubPlDownline';

const CasinoPlByDownline = () => {
  const {
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    search,
    setSearch,
    rotating,
    userRole,
    setAppliedRange,
    selectedRange,
    setSelectedRange,
    tableData,
    totalItems,
    totals,
    isLoading,
    isFetching,
    handleRefresh,
    handleExport,
  } = useCasinoPlByDownline();
  const { hasModuleAccess } = usePermissions();
  const canDownloadReports = hasModuleAccess('MyReport', 'download');

  const columns: ColumnDef<CasinoDownlineProfitLossItem>[] = useMemo(
    () => [
      {
        accessorKey: 'sno',
        header: 'S.No',
        meta: { align: 'center' },
        cell: ({ row }) => (
          <span className="flex-center">{(currentPage - 1) * pageSize + row.index + 1}</span>
        ),
      },
      {
        accessorKey: 'username',
        header: 'Username',
        cell: ({ row }) => {
          const { username, role } = row.original;
          const { code, bg } = getRoleBadge(role);
          return (
            <div className="text-xs flex-start gap-1">
              <span className={`${bg} text-white rounded w-5 h-5 flex-center `}>{code}</span>
              {username}
            </div>
          );
        },
      },
      {
        accessorKey: 'status',
        header: 'Player P/L',
        meta: { align: 'center' },
        cell: ({ row }) => {
          const { profitLoss } = row.original;
          return (
            <span className={`flex-center text-xs ${getProfitLossClass(Number(profitLoss))}`}>
              {formatNumberWithCommas(profitLoss)}
            </span>
          );
        },
      },
      {
        accessorKey: 'downline',
        header: 'Downline P/L',
        meta: { align: 'center' },
        cell: ({ row }) => {
          const { downlinePl } = row.original;
          // const formatted = profitLoss > 0 ? `-${profitLoss}` : `${Math.abs(profitLoss)}`;
          return (
            <span className={` flex-center ${getProfitLossClass(Number(downlinePl))}`}>
              {formatNumberWithCommas(downlinePl)}
            </span>
          );
        },
      },
      {
        accessorKey: 'upline',
        header: 'Upline P/L',
        meta: { align: 'center' },
        cell: ({ row }) => {
          const { uplinePl } = row.original;
          // const formatted = profitLoss > 0 ? `-${profitLoss}` : `${Math.abs(profitLoss)}`;
          return (
            <span className={` flex-center ${getProfitLossClass(Number(uplinePl))}`}>
              {formatNumberWithCommas(uplinePl)}
            </span>
          );
        },
      },
    ],
    [currentPage, pageSize]
  );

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
        title="Profit/Loss by Casino Downline"
        showExport={true}
        onRefresh={handleRefresh}
        isRefreshing={rotating}
        handleExport={handleExport}
        canDownloadReports={canDownloadReports}
      />

      {/* Filters */}
      <div className="flex-between py-4">
        <div className="relative w-44 sm:w-60">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search..."
            className="pl-9"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>

        <DateRangePicker
          value={selectedRange}
          onChange={setSelectedRange}
          onApply={() => {
            setAppliedRange(selectedRange);
            setCurrentPage(1);
          }}
          className="w-fit"
        />
      </div>

      {/* Table */}

      {/* <DataTable
        data={tableData ?? []}
        columns={columns}
        enableAccordion={userRole?.role?.name === 'MASTER' ? false : true}
        enableSelection={false}
        renderSubRow={renderSubRow}
        variant="secondary"
        accordionPosition={0}
        isLoading={isLoading || isFetching}
        total={true}
        totals={totals}
      /> */}
      <ResponsiveDataTable
        data={tableData ?? []}
        columns={columns}
        enableAccordion={userRole?.role?.name === 'MASTER' ? false : true}
        enableSelection={false}
        pinnedKeys={['username', 'downline', 'upline', 'status']}
        renderSubRow={renderSubRow}
        variant="default"
        accordionPosition={0}
        isLoading={isLoading || isFetching}
        total={true}
        totals={totals}
      />
      {/* Pagination */}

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

export default CasinoPlByDownline;
