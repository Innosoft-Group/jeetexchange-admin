import { Modal } from '@/components/common/Modal';
import Pagination from '@/components/common/Pagination';
import Toggle from '@/components/ui/toggle';
import {
  useGameStatusChangeMutation,
  useGameTrendingMutation,
  useGetAllCategoryQuery,
  useGetAllGamesQuery,
  useGetProvidersQuery,
} from '@/store/api/casinoApi';
import { CasinoGameItem } from '@/types';
import { showToastMessage } from '@/utils';
import { ColumnDef } from '@tanstack/react-table';
import { Pencil, Search, X } from 'lucide-react';
import { useState } from 'react';
import EditGame from './Modal/EditGame';
import { Input } from '@/components/ui/input';
import Dropdown from '@/components/common/Dropdown';
import { useDebounce } from '@/hooks/debounce';
import { ResponsiveDataTable } from '@/components/mobileCards/ResponsiveDataTable';
import { usePermissions } from '@/context/PermissionContext';

const GameControl = () => {
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [selectedGame, setSelectedGame] = useState<CasinoGameItem | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [providerFilter, setProviderFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const { hasModuleAccess } = usePermissions();
  const canSeeDetailedView = hasModuleAccess('CasinoControl', 'detailedView');
  const canUpdateCasino = hasModuleAccess('CasinoControl', 'update');

  const debouncedSearch = useDebounce(search);
  const { data, isLoading, refetch } = useGetAllGamesQuery({
    page: currentPage,
    limit: pageSize,
    search: debouncedSearch.trim(),
    category: categoryFilter !== 'All' ? categoryFilter : '',
    provider: providerFilter !== 'All' ? providerFilter : '',
    status: statusFilter !== 'All' ? statusFilter.toUpperCase() : '',
  });
  const [gameStatusChange] = useGameStatusChangeMutation();
  const [gameTrending] = useGameTrendingMutation();
  const closeModal = () => setActiveModal(null);
  const games = data?.games;
  const totalItems = Number(data?.pagination?.total);
  const { data: categoryData, isLoading: isUpdating } = useGetAllCategoryQuery();
  const { data: providerData, isLoading: isProviderLoading } = useGetProvidersQuery();

  const AllCategories = categoryData?.games;
  const AllProviders = providerData?.providers?.map((p) => p.provider) ?? [];

  const handleStatusChange = async (id: number | string, status: boolean) => {
    try {
      await gameStatusChange({
        id,
        status: status ? 'ACTIVE' : 'INACTIVE',
      }).unwrap();
      showToastMessage('success', 'Successfully Changed!');
    } catch (error) {
      console.error('Failed to update status:', error);
    }
  };
  const handleTranding = async (id: number | string, status: boolean) => {
    try {
      await gameTrending({
        id,
        status: status ? 'ACTIVE' : 'INACTIVE',
      }).unwrap();
      showToastMessage('success', 'Successfully Changed!');
      refetch();
    } catch (error) {
      console.error('Failed to update status:', error);
    }
  };

  const gamesColumn: ColumnDef<CasinoGameItem>[] = [
    {
      accessorKey: 'sno',
      header: 'S. No.',
      meta: { align: 'center' },
      cell: ({ row }) => (
        <span className="flex-center">{(currentPage - 1) * pageSize + row.index + 1}</span>
      ),
    },
    {
      accessorKey: 'gameid',
      header: 'Game Id',
      meta: { align: 'center' },
      cell: ({ row }) => {
        const games = row.original;
        return (
          <div className="flex-center gap-2">
            <span className="underline text-dark-gray2 cursor-pointer">{games.id}</span>
          </div>
        );
      },
    },

    {
      accessorKey: 'gameCode',
      header: 'Game Code',
      cell: ({ row }) => <span className=" text-dark-gray2">{row.original.code}</span>,
    },

    {
      accessorKey: 'userName',
      header: 'Game Name',
      cell: ({ row }) => (
        <div className="flex items-center gap-1 text-dark-gray2">{row.original.name}</div>
      ),
    },

    {
      accessorKey: 'status',
      header: 'Category',
      cell: ({ row }) => (
        <span className="text-xs bg-green/10 px-2 rounded-full border-green">
          {row.original.category}
        </span>
      ),
    },

    {
      accessorKey: 'provider',
      header: 'Provider',
      cell: ({ row }) => (
        <span className="text-xs sm:text-sm text-dark-gray2">{row.original.gameProviderName}</span>
      ),
    },
    {
      accessorKey: 'actions',
      header: 'Status',
      cell: ({ row }) => {
        const id = row.original.id;
        const status = row.original.status === 'Active';

        return (
          <Toggle
            disabled={!canUpdateCasino}
            value={status}
            onChange={(newVal) => canUpdateCasino && handleStatusChange(id, newVal)}
          />
        );
      },
    },
    {
      accessorKey: 'actions',
      header: 'Actions',
      meta: { align: 'center' },
      cell: ({ row }) => {
        return (
          <button
            disabled={!canUpdateCasino}
            onClick={() => {
              setActiveModal('editGame');
              setSelectedGame(row.original);
            }}
            className="border rounded-full p-1 w-fit mx-auto cursor-pointer disabled:cursor-not-allowed "
          >
            <Pencil className="w-4 h-4 text-dark-gray2" />
          </button>
        );
      },
    },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 sm:gap-3 py-3">
        <div className="relative w-full sm:w-auto">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search Game..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8 w-full sm:max-w-sm border-green"
          />
        </div>

        <Dropdown
          filterOptions={['All', ...(AllCategories ?? [])]}
          onFilterChange={(filter) => setCategoryFilter(filter)}
          title="Category"
          style="py-2.5 rounded-xl"
          width="w-52"
        />

        <Dropdown
          filterOptions={['All', 'Active', 'InActive']}
          onFilterChange={(filter) => setStatusFilter(filter)}
          title="Status"
          style="py-2.5 rounded-xl"
          width="w-36"
        />

        <Dropdown
          filterOptions={['All', ...(AllProviders ?? [])]}
          onFilterChange={(filter) => setProviderFilter(filter)}
          title="Provider"
          style="py-2.5 rounded-xl"
          width="w-fit"
        />
      </div>

      {/* <DataTable
        data={games ?? []}
        columns={gamesColumn}
        variant="secondary"
        isLoading={isLoading}
      /> */}
      <ResponsiveDataTable
        data={games ?? []}
        columns={gamesColumn}
        pinnedKeys={['userName', 'status']}
        actionKeys={['actions']}
        isLoading={isLoading}
        pageSize={pageSize}
        total
        // totals={totals}
      />

      <div className="py-3">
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

      <Modal open={!!activeModal} onOpenChange={closeModal} title={'Edit Game'} closeBtn={<X />}>
        <EditGame onCancel={closeModal} data={selectedGame} />
      </Modal>
    </div>
  );
};

export default GameControl;
