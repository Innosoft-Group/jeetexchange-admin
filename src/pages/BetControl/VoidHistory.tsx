import { useEffect, useMemo, useState } from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { subDays } from 'date-fns';
import { RotateCcw, Search } from 'lucide-react';

import Pagination from '@/components/common/Pagination';
import { DateRange, DateRangePicker } from '@/components/common/DateRangePicker';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { getErrorMessage, showToastMessage } from '@/utils';
import { useGetBetVoidHistoryQuery } from './api/betControlApi';
import FilterField from './components/FilterField';
import SelectField from './components/SelectField';
import { SORT_ORDER_OPTIONS, VOID_HISTORY_AUTO_REFRESH_STORAGE_KEY } from './constants';
import { BetVoidHistoryItem, BetVoidHistoryRequest, SortOrder } from './types';
import { formatAmount, formatDateTime, toOptionalNumber, toOptionalString } from './utils';
import ResponsiveDataTable from '@/components/mobileCards/ResponsiveDataTable';

interface HistoryFormState {
  search: string;
  eventId: string;
  marketId: string;
  userId: string;
  adminId: string;
  bulkVoidOperationId: string;
  betType: string;
  dateRange: DateRange;
  sortOrder: SortOrder;
}

const getDefaultDateRange = (): DateRange => {
  const today = new Date();
  return { from: subDays(today, 6), to: today };
};

const getDefaultForm = (): HistoryFormState => ({
  search: '',
  eventId: '',
  marketId: '',
  userId: '',
  adminId: '',
  bulkVoidOperationId: '',
  betType: 'ALL',
  dateRange: getDefaultDateRange(),
  sortOrder: 'desc',
});

const AUTO_REFRESH_INTERVAL = 30;

const getDefaultQuery = (): BetVoidHistoryRequest => {
  const dateRange = getDefaultDateRange();
  return {
    page: 1,
    limit: 10,
    sortOrder: 'desc',
    fromDate: dateRange.from ? dateRange.from.toISOString() : undefined,
    toDate: dateRange.to ? dateRange.to.toISOString() : undefined,
  };
};

const VoidHistory = () => {
  const [form, setForm] = useState<HistoryFormState>(getDefaultForm);
  const [query, setQuery] = useState<BetVoidHistoryRequest>(getDefaultQuery);
  const [autoRefresh, setAutoRefresh] = useLocalStorage<boolean>(
    VOID_HISTORY_AUTO_REFRESH_STORAGE_KEY,
    true
  );
  const [secondsUntilRefresh, setSecondsUntilRefresh] = useState(AUTO_REFRESH_INTERVAL);

  const { data, isLoading, isFetching, isError, error, refetch } = useGetBetVoidHistoryQuery(
    query,
    {
      pollingInterval: autoRefresh ? AUTO_REFRESH_INTERVAL * 1000 : 0,
    }
  );

  const setField = (field: keyof HistoryFormState, value: string) => {
    setForm((previous) => ({ ...previous, [field]: value }));
  };

  const buildQuery = (): BetVoidHistoryRequest => ({
    page: 1,
    limit: query.limit ?? 10,
    search: toOptionalString(form.search),
    eventId: toOptionalNumber(form.eventId),
    marketId: toOptionalString(form.marketId),
    userId: toOptionalNumber(form.userId),
    adminId: toOptionalNumber(form.adminId),
    bulkVoidOperationId: toOptionalNumber(form.bulkVoidOperationId),
    betType: form.betType === 'ALL' ? undefined : form.betType,
    fromDate: form.dateRange.from ? form.dateRange.from.toISOString() : undefined,
    toDate: form.dateRange.to ? form.dateRange.to.toISOString() : undefined,
    sortOrder: form.sortOrder,
  });

  const applyFilters = () => {
    if (
      form.dateRange.from &&
      form.dateRange.to &&
      form.dateRange.from.getTime() > form.dateRange.to.getTime()
    ) {
      showToastMessage('error', 'From date must be before to date.');
      return;
    }
    setQuery(buildQuery());
  };

  const resetFilters = () => {
    setForm(getDefaultForm());
    setQuery(getDefaultQuery());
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

  const currentPage = query.page ?? 1;
  const pageSize = query.limit ?? 10;

  const columns = useMemo<ColumnDef<BetVoidHistoryItem>[]>(
    () => [
      {
        accessorKey: 'sno',
        header: 'S. No.',
        meta: { align: 'center' },
        cell: ({ row }) => (
          <div className="text-center">{(currentPage - 1) * pageSize + row.index + 1}</div>
        ),
      },
      {
        accessorKey: 'username',
        header: 'User',
        cell: ({ row }) => row.original.username || row.original.userId,
      },
      {
        accessorKey: 'eventName',
        header: 'Event',
        cell: ({ row }) => row.original.eventName || row.original.eventId,
      },
      {
        accessorKey: 'market',
        header: 'Market Name',
        cell: ({ row }) => row.original.market || '-',
      },
      {
        accessorKey: 'status',
        header: 'Type',
        cell: ({ row }) => (
          <span
            className={`inline-block w-[60px] rounded-full px-2 py-0.5 md:py-1 text-center text-xs font-semibold text-white ${
              String(row.original.betType).toLowerCase() === 'back'
                ? 'bg-odd-blue-500'
                : 'bg-odd-pink-500'
            }`}
          >
            {String(row.original.betType).toUpperCase()}
          </span>
        ),
      },
      {
        accessorKey: 'odds',
        header: 'Odds',
        meta: { align: 'right' },
        cell: ({ row }) => formatAmount(row.original.odds),
      },
      {
        accessorKey: 'stake',
        header: 'Stake',
        meta: { align: 'right' },
        cell: ({ row }) => formatAmount(row.original.stake),
      },
      {
        accessorKey: 'reason',
        header: 'Reason',
        cell: ({ row }) => (
          <span className="block max-w-[220px] truncate">{row.original.reason}</span>
        ),
      },

      {
        accessorKey: 'bulkVoidOperationId',
        header: 'Operation',
        cell: ({ row }) =>
          row.original.isBulk ? (
            <span className="rounded-full bg-danger/10 px-2 py-1 text-xs font-medium text-danger">
              Bulk #{row.original.bulkVoidOperationId}
            </span>
          ) : (
            <span className="rounded-full bg-green/15 px-2 py-1 text-xs font-medium text-dark-gray">
              Single
            </span>
          ),
      },
      {
        accessorKey: 'actions',
        header: 'Voided Time',
        cell: ({ row }) => formatDateTime(row.original.createdAt),
      },
    ],
    [currentPage, pageSize]
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-end gap-4 flex-wrap">
        <div className="flex items-center gap-2">
          <Label
            htmlFor="void-history-auto-refresh"
            className="text-sm text-textcolor whitespace-nowrap"
          >
            Auto Refresh{autoRefresh ? ` (${secondsUntilRefresh}s)` : ''}
          </Label>
          <Switch
            id="void-history-auto-refresh"
            checked={autoRefresh}
            onCheckedChange={setAutoRefresh}
          />
        </div>
        <Button variant="outline" size="sm" onClick={() => refetch()}>
          <RotateCcw className="mr-2 h-4 w-4" />
          Refresh
        </Button>
      </div>

      <div className="rounded-lg bg-light/40 p-2 md:p-3 shadow-black-shadow2">
        <div className="grid gap-2 md:gap-3 grid-cols-2 xl:grid-cols-4">
          <FilterField label="Search" htmlFor="void-history-search">
            <Input
              id="void-history-search"
              value={form.search}
              onChange={(event) => setField('search', event.target.value)}
              placeholder="Username or event name"
              className="bg-white text-dark-gray border-purple focus-visible:ring-green"
            />
          </FilterField>
          {/* <FilterField label="Event ID" htmlFor="void-history-event-id">
            <Input
              id="void-history-event-id"
              type="number"
              value={form.eventId}
              onChange={(event) => setField('eventId', event.target.value)}
              placeholder="Internal event ID"
              className="bg-white text-dark-gray border-purple focus-visible:ring-green"
            />
          </FilterField> */}
          {/* <FilterField label="Market ID" htmlFor="void-history-market-id">
            <Input
              id="void-history-market-id"
              value={form.marketId}
              onChange={(event) => setField('marketId', event.target.value)}
              placeholder="External market ID"
              className="bg-white text-dark-gray border-purple focus-visible:ring-green"
            />
          </FilterField> */}
          {/* <FilterField label="User ID" htmlFor="void-history-user-id">
            <Input
              id="void-history-user-id"
              type="number"
              value={form.userId}
              onChange={(event) => setField('userId', event.target.value)}
              placeholder="Bet owner user ID"
              className="bg-white text-dark-gray border-purple focus-visible:ring-green"
            />
          </FilterField> */}
          {/* <FilterField label="Admin ID" htmlFor="void-history-admin-id">
            <Input
              id="void-history-admin-id"
              type="number"
              value={form.adminId}
              onChange={(event) => setField('adminId', event.target.value)}
              placeholder="Admin who voided"
              className="bg-white text-dark-gray border-purple focus-visible:ring-green"
            />
          </FilterField> */}
          {/* <FilterField label="Bulk Operation ID" htmlFor="void-history-operation-id">
            <Input
              id="void-history-operation-id"
              type="number"
              value={form.bulkVoidOperationId}
              onChange={(event) => setField('bulkVoidOperationId', event.target.value)}
              placeholder="Bulk operation ID"
              className="bg-white text-dark-gray border-purple focus-visible:ring-green"
            />
          </FilterField> */}
          <FilterField label="Bet Type">
            <SelectField
              value={form.betType}
              placeholder="Bet Type"
              onChange={(value) => setField('betType', value)}
              options={[
                { label: 'All Bet Types', value: 'ALL' },
                { label: 'Back', value: 'Back' },
                { label: 'Lay', value: 'Lay' },
              ]}
            />
          </FilterField>
          {/* <FilterField label="Sort Order">
            <SelectField
              value={form.sortOrder}
              placeholder="Sort Order"
              onChange={(value) => setField('sortOrder', value)}
              options={SORT_ORDER_OPTIONS}
            />
          </FilterField> */}
          <FilterField label="Date Range" className="max-md:col-span-2">
            <DateRangePicker
              value={form.dateRange}
              onChange={(range) => setForm((previous) => ({ ...previous, dateRange: range }))}
              className="w-full bg-white"
              textColor="text-dark-gray"
            />
          </FilterField>
          <div className="mt-4 flex items-center gap-2">
            <Button variant="outline" onClick={resetFilters}>
              <RotateCcw className="mr-2 h-4 w-4" />
              Reset
            </Button>
            <Button onClick={applyFilters}>
              <Search className="mr-2 h-4 w-4" />
              Search
            </Button>
          </div>
        </div>
      </div>

      {isError && (
        <div className="rounded-lg border border-danger/30 bg-danger/10 p-3 text-sm text-danger">
          {getErrorMessage(error)}
        </div>
      )}

      <div className="rounded-lg bg-light-green p-2 md:p-3 shadow-black-shadow2">
        <div className="flex items-center flex-wrap border-b border-green3 pb-2">
          <h3 className="text-sm font-semibold">
            Void Records ({data?.pagination?.totalItems ?? 0})
          </h3>
        </div>
        <ResponsiveDataTable
          data={data?.history ?? []}
          columns={columns}
          isLoading={isLoading || isFetching}
          rows={query.limit ?? 10}
          variant="default"
          pinnedKeys={['username', 'eventName', 'stake', 'status']}
        />
      </div>

      <Pagination
        currentPage={query.page ?? 1}
        totalItems={data?.pagination?.totalItems ?? 0}
        pageSize={query.limit ?? 10}
        onPageChange={(page) => setQuery((previous) => ({ ...previous, page }))}
        onPageSizeChange={(limit) => setQuery((previous) => ({ ...previous, page: 1, limit }))}
      />
    </div>
  );
};

export default VoidHistory;
