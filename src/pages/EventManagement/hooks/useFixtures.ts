import { useMemo, useState } from 'react';
import { useDebounce } from '@/hooks/debounce';
import { usePermissions } from '@/context/PermissionContext';
import { getErrorMessage, showToastMessage, useRefresh } from '@/utils';
import { getSportValue } from '@/utils/constent';
import { useGetFixturesQuery, useUpdateFixtureStatusMutation } from '@/store/api/eventApi';
import { FIXTURE_ALL_STATUSES, FIXTURE_SPORT_OPTIONS } from '../constants';
import { FixtureItem, FixtureStatus } from '../types';

export function useFixtures() {
  const { hasModuleAccess } = usePermissions();
  const canUpdateFixture = hasModuleAccess('EventManagement', 'update');

  const [sport, setSport] = useState(FIXTURE_SPORT_OPTIONS[0] ?? 'Cricket');
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [pendingIds, setPendingIds] = useState<string[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  // Fixtures waiting for the "Close" confirmation
  const [closeTargets, setCloseTargets] = useState<FixtureItem[]>([]);

  const debounceSearch = useDebounce(search);
  const { data, isLoading, isFetching, refetch } = useGetFixturesQuery({
    sport: getSportValue(sport),
    // Without `status` the API only lists Active/Live/Open/Upcoming, so "All" sends every status
    status: statusFilter === 'All' ? FIXTURE_ALL_STATUSES.join(',') : statusFilter,
    search: debounceSearch || undefined,
  });
  const [updateFixtureStatus] = useUpdateFixtureStatusMutation();
  const { rotating, handleRefresh: refresh } = useRefresh(refetch);

  // API returns the full list, so paginate client-side
  const allFixtures = useMemo(() => data?.fixture ?? [], [data]);
  const fixtures = useMemo(
    () => allFixtures.slice((currentPage - 1) * pageSize, currentPage * pageSize),
    [allFixtures, currentPage, pageSize]
  );
  const selectedFixtures = useMemo(
    () => allFixtures.filter((f) => selectedIds.includes(f.id)),
    [allFixtures, selectedIds]
  );
  const selectableIds = fixtures
    .filter((f) => f.status?.toUpperCase() !== 'CLOSED')
    .map((f) => f.id);
  const selectAll =
    selectableIds.length > 0 && selectableIds.every((id) => selectedIds.includes(id));

  const resetPage = () => setCurrentPage(1);
  const clearSelection = () => setSelectedIds([]);

  const changeStatus = async (items: FixtureItem[], status: FixtureStatus) => {
    if (!items.length) return;
    const ids = items.map((f) => f.id);
    setPendingIds(ids);
    try {
      await updateFixtureStatus({ eventIds: ids.map(Number), status }).unwrap();
      showToastMessage(
        'success',
        `${items.length > 1 ? `${items.length} fixtures` : 'Fixture'} marked ${status.toLowerCase()} successfully`
      );
      clearSelection();
      return true;
    } catch (error) {
      showToastMessage('error', getErrorMessage(error));
      return false;
    } finally {
      setPendingIds([]);
    }
  };

  const handleToggle = (fixture: FixtureItem, turnOn: boolean) =>
    changeStatus([fixture], turnOn ? 'Active' : 'Inactive');

  const handleBulkInactive = () => changeStatus(selectedFixtures, 'Inactive');

  const openClose = (items: FixtureItem[]) => items.length && setCloseTargets(items);
  const handleBulkClose = () => openClose(selectedFixtures);
  const cancelClose = () => setCloseTargets([]);
  const confirmClose = async () => {
    const ok = await changeStatus(closeTargets, 'Closed');
    if (ok) setCloseTargets([]);
  };

  const handleSelectAll = (checked: boolean) =>
    setSelectedIds((prev) =>
      checked
        ? Array.from(new Set([...prev, ...selectableIds]))
        : prev.filter((id) => !selectableIds.includes(id))
    );

  const handleRowSelect = (id: string, checked: boolean) =>
    setSelectedIds((prev) => (checked ? [...prev, id] : prev.filter((x) => x !== id)));

  const handleRefresh = () => {
    clearSelection();
    refresh();
  };

  const handleSportChange = (value: string) => {
    setSport(value);
    clearSelection();
    resetPage();
  };

  const handleStatusChange = (value: string) => {
    setStatusFilter(value);
    clearSelection();
    resetPage();
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    resetPage();
  };

  return {
    canUpdateFixture,
    fixtures,
    totalItems: allFixtures.length,
    isLoading: isLoading || isFetching,
    search,
    setSearch,
    currentPage,
    setCurrentPage,
    pageSize,
    resetPage,
    rotating,
    pendingIds,
    isUpdating: pendingIds.length > 0,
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
  };
}
