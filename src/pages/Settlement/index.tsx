import Header from '@/components/common/Header';
import Pagination from '@/components/common/Pagination';
import useSettlementHook from './useSettlementHook';
import { imagekit } from '@/utils/constent';
import SettlementModal from './modal/SettlementModal';
import { ColumnDef } from '@tanstack/react-table';
import { formatNumberWithCommas, getRoleBadge } from '@/utils';
import { Button } from '@/components/ui/button';
import ResponsiveDataTable from '@/components/mobileCards/ResponsiveDataTable';
import { usePermissions } from '@/context/PermissionContext';

const Settlement = () => {
  const {
    totalSelectedAmount,
    handleClick,
    handleSelectAll,
    handleSelectRow,
    pageSize,
    pagination,
    setPageSize,
    setCurrentPage,
    search,
    setSearch,
    selectedIds,
    setBulkData,
    setOpen,
    currentPage,
    open,
    setBulkOpen,
    setSelectedIds,
    navigate,
    isFetching,
    tableData,
    bulkData,
    bulkOpen,
    userData,
  } = useSettlementHook();
  const { hasModuleAccess } = usePermissions();
  const canDownload = hasModuleAccess('Users', 'download');
  const canUpdate = hasModuleAccess('Users', 'update');
  const canSeeDetailedView = hasModuleAccess('Users', 'detailedView');

  const column: ColumnDef<any>[] = [
    {
      accessorKey: 'actions',
      id: 'select',
      header: () => {
        const selectableIds = tableData
          .filter((item) => Number(item.referance) !== 0)
          .map((item) => item.id);

        const allSelected =
          selectableIds.length > 0 && selectableIds.every((id) => selectedIds.includes(id));

        return (
          <input
            type="checkbox"
            disabled={!canUpdate}
            checked={allSelected}
            onChange={handleSelectAll}
            className="disabled:cursor-not-allowed disabled:opacity-50"
          />
        );
      },
      cell: ({ row }) => {
        const item = row.original;

        return (
          <input
            type="checkbox"
            disabled={!canUpdate || item?.referance == 0}
            checked={selectedIds.includes(item.id)}
            onChange={() => handleSelectRow(item.id)}
            className="disabled:cursor-not-allowed disabled:opacity-50"
          />
        );
      },
    },

    {
      accessorKey: 'sno',
      header: 'S. NO.',
      cell: ({ row }) => currentPage * pageSize - pageSize + row.index + 1,
    },

    {
      accessorKey: 'username',
      header: 'USERNAME',
      cell: ({ row }) => {
        const user = row.original;
        const { code, bg } = getRoleBadge(user.role);
        return (
          <div className="flex items-center space-x-3 max-w-52 min-w-0" title={user.username}>
            <div
              className={`flex h-7 w-7 p-0.5 items-center justify-center rounded-lg ${bg}  text-white font-medium`}
            >
              {code}
            </div>
            <div className=" text-blue   truncate">{user.username}</div>
          </div>
        );
      },
    },

    {
      accessorKey: 'creditAmount',
      header: 'Credit Reference',
      cell: ({ row }) => (
        <div className="text-center">{formatNumberWithCommas(row.original.creditAmount)}</div>
      ),
    },

    {
      accessorKey: 'referance',
      header: 'Total P/L',
      cell: ({ row }) => {
        const val = row.original?.referance;

        return (
          <div
            className={`text-center ${
              val == 0 ? 'text-black' : val > 0 ? 'text-green-600' : 'text-red-500'
            }`}
          >
            {formatNumberWithCommas(val)}
          </div>
        );
      },
    },

    {
      accessorKey: 'downlinePlInPercent',
      header: 'Upline P/L',
      cell: ({ row }) => {
        const val = row.original?.downlinePlInPercent;

        return (
          <div
            className={`text-center ${
              val == 0 ? 'text-black' : val > 0 ? 'text-green-600' : 'text-red-500'
            }`}
          >
            {formatNumberWithCommas(val)}
          </div>
        );
      },
    },

    {
      accessorKey: 'totalBalance',
      header: 'Total Balance',
      cell: ({ row }) => (
        <div className="text-center">{formatNumberWithCommas(row.original.totalBalance)}</div>
      ),
    },

    {
      accessorKey: 'availableBalance',
      header: 'Balance',
      cell: ({ row }) => (
        <div className="text-center">{formatNumberWithCommas(row.original.availableBalance)}</div>
      ),
    },

    {
      header: 'Exposure',
      cell: ({ row }) => {
        const item = row.original;
        const exposure =
          item?.role === 'USER' ? Number(item.exposureAmount) : Number(item?.exposure);

        return (
          <div
            className={`text-center ${
              exposure < 0 ? 'text-red-500' : exposure > 0 ? 'text-green-500' : 'text-black'
            }`}
          >
            {item?.role === 'USER'
              ? formatNumberWithCommas(item.exposureAmount)
              : formatNumberWithCommas(item?.exposure)}
          </div>
        );
      },
    },

    {
      accessorKey: 'partnership',
      header: 'Partnership',
      cell: ({ row }) => (
        <div className="text-center">{formatNumberWithCommas(row.original.partnership)}</div>
      ),
    },

    {
      accessorKey: 'status',
      header: 'Transfer',
      cell: ({ row }) => {
        const item = row.original;

        return (
          <button
            disabled={!canUpdate}
            onClick={() => {
              if (item?.referance === 0) return;
              handleClick(item);
            }}
            className={`text-center text-xs disabled:cursor-not-allowed disabled:opacity-50  ${
              item?.referance !== 0
                ? 'text-green2 cursor-pointer underline'
                : 'text-dark-gray2 cursor-not-allowed'
            }`}
          >
            Transfer
          </button>
        );
      },
    },

    {
      accessorKey: 'actions',
      header: 'Profile Icon',
      cell: ({ row }) => {
        const item = row.original;

        return (
          <div className="flex justify-center">
            <img
              src={`${imagekit}/downline/profile.svg`}
              className={` ${canSeeDetailedView ? 'cursor-pointer' : 'cursor-not-allowed opacity-50'}`}
              alt="Profile"
              title="Profile"
              onClick={() =>
                canSeeDetailedView &&
                navigate(
                  `/members/${
                    item?.role == 'SUPERMASTER' ? '2' : item?.role == 'MASTER' ? '3' : '4'
                  }/sub/${item?.id}/${item?.isSelfRegistered && item?.createdBy === 'OWNER' ? 'd' : 'h'}/${item?.upline}/account-summary`
                )
              }
            />
          </div>
        );
      },
    },
  ];
  return (
    <div className="p-2 sm:p-6">
      <Header title="Settlement" />

      {/* Filters */}
      <div className="flex-between flex-wrap gap-3 py-4">
        <input
          type="text"
          placeholder="Search User"
          className="border px-3 py-2 rounded-md"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <Button
          variant="green"
          disabled={!canUpdate || !selectedIds.length}
          onClick={() => {
            const selectedEntries = tableData
              .filter((item) => selectedIds.includes(item.id))
              .map((item) => ({
                userId: item.id,
                amount: Number(item.referance || 0),
              }));
            setBulkData({
              entries: selectedEntries,
              totalAmount: totalSelectedAmount,
            });
            setBulkOpen(true);
          }}
          // className="px-4 py-2 bg-purple text-white rounded disabled:opacity-50"
        >
          Bulk Transfer
        </Button>
      </div>
      {/* ✅ MODALS */}
      <SettlementModal data={userData} isOpen={open} onClose={() => setOpen(false)} />

      <SettlementModal
        isBulk
        bulkEntries={bulkData?.entries ?? []}
        bulkAmount={bulkData?.totalAmount ?? 0}
        isOpen={bulkOpen}
        onClose={() => {
          setBulkOpen(false);
          setSelectedIds([]);
        }}
        data={null}
      />
      {/* <DataTable
        data={tableData || []}
        columns={column}
        pageSize={10}
        variant="secondary"
        isLoading={isFetching}
      /> */}
      {/* Table */}
      <ResponsiveDataTable
        data={tableData ?? []}
        columns={column}
        pinnedKeys={['username', 'creditAmount', 'referance', 'totalpl', 'status']}
        actionKeys={['actions', 'select']}
        isLoading={isFetching}
        pageSize={pageSize}
        total
        // totals={totals}
      />
      {/* Pagination */}
      <div className="py-3">
        <Pagination
          currentPage={currentPage}
          totalItems={pagination?.totalItems ?? 0}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={setPageSize}
          pageSizeOptions={[10, 25, 50]}
        />
      </div>
    </div>
  );
};

export default Settlement;
