import { useEffect, useMemo, useState } from 'react';
import { skipToken } from '@reduxjs/toolkit/query';
import { ColumnDef } from '@tanstack/react-table';
import { RotateCcw, Search } from 'lucide-react';
import Pagination from '@/components/common/Pagination';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { getErrorMessage, showToastMessage } from '@/utils';
import {
  useBulkVoidMutation,
  useBulkVoidPreviewMutation,
  useGetBetVoidEventsQuery,
  useGetBetVoidMarketsQuery,
  useGetBetVoidSelectionsQuery,
  useGetBetVoidSportsQuery,
  useGetVoidPreviewQuery,
  useSearchOpenBetsQuery,
  useVoidBetMutation,
} from './api/betControlApi';
import {
  BET_VOID_AUTO_REFRESH_STORAGE_KEY,
  BET_VOID_SORT_OPTIONS,
  SORT_ORDER_OPTIONS,
} from './constants';
import FilterField from './components/FilterField';
import SelectField from './components/SelectField';
import VoidConfirmationModal from './components/VoidConfirmationModal';
import VoidPreviewModal from './components/VoidPreviewModal';
import {
  BetVoidSearchRequest,
  BetVoidSortField,
  BulkVoidPreviewResponse,
  OpenBet,
  SortOrder,
} from './types';
import { formatAmount, formatDateTime } from './utils';
import BulkVoidPreviewModal from './components/BulkVoidPreviewModal';
import ResponsiveDataTable from '@/components/mobileCards/ResponsiveDataTable';
import { usePermissions } from '@/context/PermissionContext';

const DEFAULT_FILTERS: BetVoidSearchRequest = {
  page: 1,
  limit: 10,
  sortBy: 'createdAt',
  sortOrder: 'desc',
};

const AUTO_REFRESH_INTERVAL = 30;

const BetVoidManagement = () => {
  const { hasModuleAccess } = usePermissions();
  const canUpdate = hasModuleAccess('BetControl', 'update');
  const [filters, setFilters] = useState<BetVoidSearchRequest>(DEFAULT_FILTERS);
  const [draft, setDraft] = useState<BetVoidSearchRequest>(DEFAULT_FILTERS);
  const [selectedBetId, setSelectedBetId] = useState<number | null>(null);
  const [confirmBetId, setConfirmBetId] = useState<number | null>(null);
  const [selectedBets, setSelectedBets] = useState<OpenBet[]>([]);
  const [isBulkVoiding, setIsBulkVoiding] = useState(false);
  const [bulkPreviewData, setBulkPreviewData] = useState<BulkVoidPreviewResponse | null>(null);
  const [showBulkPreview, setShowBulkPreview] = useState(false);
  const [autoRefresh, setAutoRefresh] = useLocalStorage<boolean>(
    BET_VOID_AUTO_REFRESH_STORAGE_KEY,
    true
  );
  const [secondsUntilRefresh, setSecondsUntilRefresh] = useState(AUTO_REFRESH_INTERVAL);

  const { data: sports = [], isLoading: isSportsLoading } = useGetBetVoidSportsQuery();
  const { data: events = [], isFetching: isEventsFetching } = useGetBetVoidEventsQuery(
    draft.sportId ? { sportId: draft.sportId } : undefined
  );
  const { data: markets = [], isFetching: isMarketsFetching } = useGetBetVoidMarketsQuery(
    draft.eventId ? { eventId: draft.eventId } : skipToken
  );
  const { data: selections = [], isFetching: isSelectionsFetching } = useGetBetVoidSelectionsQuery(
    draft.eventId && draft.marketId
      ? { eventId: draft.eventId, marketId: draft.marketId }
      : skipToken
  );
  const { data, isLoading, isFetching, isError, error, refetch } = useSearchOpenBetsQuery(filters, {
    pollingInterval: autoRefresh ? AUTO_REFRESH_INTERVAL * 1000 : 0,
  });
  const { data: preview, isFetching: isPreviewFetching } = useGetVoidPreviewQuery(
    selectedBetId ?? skipToken
  );
  const [voidBet, { isLoading: isVoiding }] = useVoidBetMutation();

  const [bulkPreview, { isLoading: isBulkPreviewLoading }] = useBulkVoidPreviewMutation();
  const [bulkVoid, { isLoading: isBulkVoidLoading }] = useBulkVoidMutation();

  const setDraftFilter = (next: Partial<BetVoidSearchRequest>) => {
    setDraft((prev) => ({ ...prev, ...next }));
  };

  const applyFilters = () => {
    setFilters({ ...draft, page: 1 });
  };

  const resetFilters = () => {
    setDraft(DEFAULT_FILTERS);
    setFilters(DEFAULT_FILTERS);
  };

  useEffect(() => {
    if (!autoRefresh) {
      setSecondsUntilRefresh(AUTO_REFRESH_INTERVAL);
      return;
    }
    const interval = setInterval(() => {
      setSecondsUntilRefresh((prev) => (prev <= 1 ? AUTO_REFRESH_INTERVAL : prev - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [autoRefresh]);

  useEffect(() => {
    if (autoRefresh && !isFetching) {
      setSecondsUntilRefresh(AUTO_REFRESH_INTERVAL);
    }
  }, [isFetching, autoRefresh]);

  const handleVoid = async (reason: string) => {
    if (!confirmBetId) return;
    try {
      const response = await voidBet({ betId: confirmBetId, reason }).unwrap();
      showToastMessage('success', `Bet ${response.betId} voided successfully.`);
      setConfirmBetId(null);
      setSelectedBetId(null);
      refetch();
    } catch (error) {
      showToastMessage('error', getErrorMessage(error));
    }
  };

  const handleRowSelect = (checked: boolean, bet: OpenBet) => {
    setSelectedBets((prev) =>
      checked ? [...prev, bet] : prev.filter((item) => item.betId !== bet.betId)
    );
  };

  const selectAll =
    (data?.bets?.length ?? 0) > 0 &&
    data?.bets?.every((bet) => selectedBets.some((s) => s.betId === bet.betId)) === true;

  const handleBulkVoidPreview = async () => {
    if (!selectedBets.length) {
      showToastMessage('error', 'Please select at least one bet');
      return;
    }

    try {
      const response = await bulkPreview({
        betIds: selectedBets.map((bet) => bet.betId),
      }).unwrap();

      setBulkPreviewData(response);
      setShowBulkPreview(true);
    } catch (error) {
      showToastMessage('error', getErrorMessage(error));
    }
  };

  const handleBulkVoid = async (reason: string) => {
    if (!selectedBets.length) {
      showToastMessage('error', 'Please select at least one bet');
      return;
    }

    try {
      const betIds = selectedBets.map((bet) => bet.betId);

      await bulkVoid({
        betIds,
        reason,
      }).unwrap();

      showToastMessage('success', `${betIds.length} bets voided successfully`);

      setSelectedBets([]);
      setIsBulkVoiding(false);

      refetch();
    } catch (error) {
      showToastMessage('error', getErrorMessage(error));
    }
  };

  const columns = useMemo<ColumnDef<OpenBet>[]>(
    () => [
      {
        accessorKey: 'actions',
        header: () => (
          <input
            type="checkbox"
            checked={selectAll}
            disabled={!canUpdate}
            onChange={(e) => {
              if (e.target.checked) {
                setSelectedBets((prev) => {
                  const newBets = (data?.bets ?? []).filter(
                    (bet) => !prev.some((s) => s.betId === bet.betId)
                  );
                  return [...prev, ...newBets];
                });
              } else {
                const pageIds = new Set((data?.bets ?? []).map((b) => b.betId));
                setSelectedBets((prev) => prev.filter((s) => !pageIds.has(s.betId)));
              }
            }}
            className="w-5 h-5 disabled:cursor-not-allowed disabled:opacity-50"
          />
        ),
        cell: ({ row }) => {
          const bet = row.original;
          return (
            <input
              type="checkbox"
              checked={selectedBets.some((item) => item.betId === bet.betId)}
              disabled={!canUpdate}
              onChange={(e) => handleRowSelect(e.target.checked, bet)}
              className="w-5 h-5 appearance-none border border-black/50 rounded cursor-pointer checked:bg-purple checked:border-purple focus:ring-2 focus:ring-green focus:outline-none transition-all relative
        checked:after:content-['✓'] checked:after:text-white checked:after:text-sm checked:after:absolute checked:after:left-1/2 checked:after:top-1/2 checked:after:-translate-x-1/2 checked:after:-translate-y-1/2 checked:after:font-bold disabled:cursor-not-allowed disabled:opacity-50"
            />
          );
        },
      },
      {
        accessorKey: 'sno',
        header: 'S.No',
        cell: ({ row }) => ((filters.page ?? 1) - 1) * (filters.limit ?? 10) + row.index + 1,
      },
      {
        accessorKey: 'username',
        header: 'User',
        cell: ({ row }) => row.original.username || row.original.userId,
      },
      {
        accessorKey: 'eventName',
        header: 'Event',
        cell: ({ row }) => (
          <span className="block max-w-[220px] truncate">{row.original.eventName}</span>
        ),
      },
      {
        id: 'action',
        header: 'Action',
        cell: ({ row }) => {
          const hasRemark = (row.original.remark?.length ?? 0) > 0;
          return (
            <button
              type="button"
              disabled={!canUpdate}
              className={`whitespace-nowrap rounded-md px-2 py-1 text-xs font-medium text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
                hasRemark ? 'bg-green-500 hover:bg-green-600' : 'bg-yellow-500 hover:bg-yellow-600'
              }`}
              onClick={() => setSelectedBetId(row.original.betId)}
            >
              Action
            </button>
          );
        },
      },
      {
        accessorKey: 'marketName',
        header: 'Market',
        cell: ({ row }) => row.original.marketName || '-',
      },
      {
        accessorKey: 'selectionName',
        header: 'Selection',
        cell: ({ row }) => row.original.selectionName || '-',
      },
      {
        accessorKey: 'status',
        header: 'Type',
        cell: ({ row }) => (
          <span
            className={`rounded-full px-2 py-1 text-xs font-semibold text-white inline-block text-center !w-[60px] ${row.original.side.toLowerCase() === 'back' ? 'bg-odd-blue-500' : 'bg-odd-pink-500'}`}
          >
            {String(row.original.side).toUpperCase()}
          </span>
        ),
      },
      {
        accessorKey: 'odds',
        header: 'Odds',
        cell: ({ row }) => formatAmount(row.original.odds),
      },
      {
        accessorKey: 'stake',
        header: 'Stake',
        cell: ({ row }) => formatAmount(row.original.stake),
      },
      {
        accessorKey: 'createdAt',
        header: 'Placed Time',
        cell: ({ row }) => formatDateTime(row.original.createdAt),
      },
    ],
    [selectedBets, selectAll, data?.bets, filters.page, filters.limit, canUpdate]
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-end gap-4 flex-wrap">
        <div className="flex items-center gap-2">
          <Label htmlFor="auto-refresh" className="text-sm text-textcolor whitespace-nowrap">
            Auto Refresh{autoRefresh ? ` (${secondsUntilRefresh}s)` : ''}
          </Label>
          <Switch id="auto-refresh" checked={autoRefresh} onCheckedChange={setAutoRefresh} />
        </div>
        <Button variant="outline" size="sm" onClick={() => refetch()}>
          <RotateCcw className="mr-2 h-4 w-4" />
          Refresh
        </Button>
      </div>

      <div className="rounded-lg bg-light/40 p-2 md:p-3 shadow-black-shadow2">
        <div className="grid gap-3 grid-cols-2 xl:grid-cols-4">
          <FilterField label="Sport">
            <SelectField
              value={draft.sportId ? String(draft.sportId) : 'ALL'}
              placeholder="Sport"
              disabled={isSportsLoading}
              onChange={(value) =>
                setDraftFilter({
                  sportId: value === 'ALL' ? undefined : Number(value),
                  eventId: undefined,
                  marketId: undefined,
                  selectionId: undefined,
                })
              }
              options={[
                { label: 'All Sports', value: 'ALL' },
                ...sports
                  .filter((sport) => sport.sportId !== null)
                  .map((sport) => ({ label: sport.sportName, value: String(sport.sportId) })),
              ]}
            />
          </FilterField>
          <FilterField label="Event">
            <SelectField
              value={draft.eventId ?? 'ALL'}
              placeholder="Event"
              disabled={isEventsFetching}
              onChange={(value) =>
                setDraftFilter({
                  eventId: value === 'ALL' ? undefined : value,
                  marketId: undefined,
                  selectionId: undefined,
                })
              }
              options={[
                { label: 'All Events', value: 'ALL' },
                ...events.map((event) => ({ label: event.eventName, value: event.eventId })),
              ]}
            />
          </FilterField>
          <FilterField label="Market">
            <SelectField
              value={draft.marketId ?? 'ALL'}
              placeholder="Market"
              disabled={!draft.eventId || isMarketsFetching}
              onChange={(value) =>
                setDraftFilter({
                  marketId: value === 'ALL' ? undefined : value,
                  selectionId: undefined,
                })
              }
              options={[
                { label: 'All Markets', value: 'ALL' },
                ...markets.map((market) => ({ label: market.marketName, value: market.marketId })),
              ]}
            />
          </FilterField>
          <FilterField label="Selection">
            <SelectField
              value={draft.selectionId ?? 'ALL'}
              placeholder="Selection"
              disabled={!draft.marketId || isSelectionsFetching}
              onChange={(value) =>
                setDraftFilter({ selectionId: value === 'ALL' ? undefined : value })
              }
              options={[
                { label: 'All Selections', value: 'ALL' },
                ...selections.map((selection) => ({
                  label: selection.selectionName,
                  value: selection.selectionId,
                })),
              ]}
            />
          </FilterField>
        </div>

        <div className="mt-3 flex flex-col gap-2">
          <div className="flex justify-between flex-wrap gap-2 max-sm:justify-end">
            <div className="flex gap-2">
              <Button variant="outline" onClick={resetFilters}>
                <RotateCcw className="mr-2 h-4 w-4" />
                Reset
              </Button>
              <Button onClick={applyFilters}>
                <Search className="mr-2 h-4 w-4" />
                Search
              </Button>
            </div>

            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={handleBulkVoidPreview}
                className={'disabled:opacity-50 disabled:text-white text-black transition-all'}
                disabled={selectedBets?.length === 0 || !canUpdate}
              >
                Preview Impact{selectedBets?.length > 0 ? ` (${selectedBets.length})` : ''}
              </Button>
              <Button
                onClick={() => setIsBulkVoiding(true)}
                className={'disabled:opacity-50 transition-all'}
                disabled={selectedBets?.length === 0 || !canUpdate}
              >
                Bulk Void {selectedBets?.length > 0 ? ` (${selectedBets.length})` : ''}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {isError && (
        <div className="rounded-lg border border-danger/30 bg-danger/10 p-3 text-sm text-danger">
          {getErrorMessage(error)}
        </div>
      )}

      <div className="rounded-lg bg-light-green p-2 md:p-3 shadow-black-shadow2">
        <div className="flex items-center flex-wrap gap-4 border-b border-green3 pb-2">
          <h3 className="text-sm font-semibold">Open Bets ({data?.totalRecords ?? 0})</h3>
          <div className="text-sm bg-white rounded-md flex justify-center items-center gap-x-2 px-2 py-2">
            Total Stake:
            <span className="font-semibold text-dark-gray">{formatAmount(data?.totalStake)}</span>
          </div>
        </div>
        <ResponsiveDataTable
          data={data?.bets ?? []}
          columns={columns}
          isLoading={isLoading || isFetching}
          pinnedKeys={['username', 'status', 'eventName', 'selectionName']}
          variant="default"
        />
      </div>

      <Pagination
        currentPage={filters.page ?? 1}
        totalItems={data?.pagination?.totalItems ?? 0}
        pageSize={filters.limit ?? 10}
        onPageChange={(page) => setFilters((prev) => ({ ...prev, page }))}
        onPageSizeChange={(limit) => setFilters((prev) => ({ ...prev, page: 1, limit }))}
      />

      <BulkVoidPreviewModal
        open={showBulkPreview}
        preview={bulkPreviewData ?? undefined}
        isLoading={isBulkPreviewLoading}
        onClose={() => {
          setShowBulkPreview(false);
          setBulkPreviewData(null);
        }}
        onProceed={() => {
          setShowBulkPreview(false);
          setIsBulkVoiding(true);
        }}
      />

      <VoidPreviewModal
        open={selectedBetId !== null}
        bet={data?.bets?.find((bet) => bet.betId === selectedBetId) ?? null}
        preview={preview}
        isLoading={isPreviewFetching}
        onClose={() => setSelectedBetId(null)}
        onVoid={() => setConfirmBetId(selectedBetId)}
      />

      <VoidConfirmationModal
        open={confirmBetId !== null || isBulkVoiding}
        title="Confirm Bet Void"
        description="This will permanently void the selected pending bet, recalculate exposure, refresh wallet exposure, and write an audit log."
        confirmLabel="Confirm Void"
        isLoading={isBulkVoiding ? isBulkVoidLoading : isVoiding}
        onClose={() => {
          setConfirmBetId(null);
          setIsBulkVoiding(false);
        }}
        onConfirm={isBulkVoiding ? handleBulkVoid : handleVoid}
      />
    </div>
  );
};

export default BetVoidManagement;
