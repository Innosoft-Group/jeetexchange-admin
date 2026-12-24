import { BetVoidSortField, SortOrder } from '../types';

export const BET_CONTROL_TABS = [
  { id: 'void-management', label: 'Bet Void Management' },
  { id: 'void-history', label: 'Void History' },
];

export const BET_VOID_REASONS = [
  'Incorrect Odds',
  'Bad Feed',
  'Market Error',
  'Event Cancelled',
  'Selection Error',
  'Technical Issue',
  'Manual Admin Review',
];

export const BET_VOID_SORT_OPTIONS: { label: string; value: BetVoidSortField }[] = [
  { label: 'Created Time', value: 'createdAt' },
  { label: 'Stake', value: 'stake' },
  { label: 'Odds', value: 'odds' },
];

export const SORT_ORDER_OPTIONS: { label: string; value: SortOrder }[] = [
  { label: 'Descending', value: 'desc' },
  { label: 'Ascending', value: 'asc' },
];

export const RECENT_MINUTE_OPTIONS = [
  { label: 'Last 1 Minute', value: 1 },
  { label: 'Last 2 Minutes', value: 2 },
  { label: 'Last 5 Minutes', value: 5 },
  { label: 'Last 10 Minutes', value: 10 },
  { label: 'Last 30 Minutes', value: 30 },
];

export const BET_VOID_AUTO_REFRESH_STORAGE_KEY = 'betVoidAutoRefresh';
export const VOID_HISTORY_AUTO_REFRESH_STORAGE_KEY = 'voidHistoryAutoRefresh';
