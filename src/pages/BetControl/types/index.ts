import { Pagination } from '@/types';

export type BetVoidSortField = 'stake' | 'odds' | 'createdAt';
export type SortOrder = 'asc' | 'desc';
export type BetSide = 'BACK' | 'LAY' | 'Back' | 'Lay' | string;

export interface BetVoidSport {
  sportId: number | null;
  sportName: string;
}

export interface BetVoidEvent {
  eventId: string;
  eventName: string;
}

export interface BetVoidMarket {
  marketId: string;
  marketName: string;
}

export interface BetVoidSelection {
  selectionId: string;
  selectionName: string;
}

export interface BetVoidSearchRequest {
  page?: number;
  limit?: number;
  sportId?: number;
  eventId?: string;
  marketId?: string;
  selectionId?: string;
  sortBy?: BetVoidSortField;
  sortOrder?: SortOrder;
}

export interface OpenBet {
  betId: number;
  userId: number;
  username: string | null;
  eventName: string;
  marketName: string | null;
  selectionName: string | null;
  stake: number;
  odds: number;
  side: BetSide;
  status: string;
  remark: string[] | null;
  result: string | number | null;
  createdAt: string;
}

export interface BetVoidSearchResponse {
  totalRecords: number;
  totalStake: number;
  bets: OpenBet[];
  pagination: Pagination;
}

export interface VoidPreviewBet {
  id: number;
  userId: number;
  eventId: number;
  marketId: string;
  marketName: string | null;
  marketType: string;
  selectionId: string;
  selection: string | null;
  betOn: BetSide;
  odds: number;
  stake: number;
  status: string;
}
export interface BetVoidExposure {
  selectionId: number;
  selectionName: string;
  currentExposure: number;
  exposureAfterVoid: number;
  difference: number;
}

export interface VoidPreviewResponse {
  bet: VoidPreviewBet;
  data: BetVoidExposure[];
}

export interface VoidBetRequest {
  betId: number;
  reason: string;
}

export interface VoidBetResponse {
  success: true;
  betId: number;
  status: string;
}

export interface BulkVoidFiltersRequest {
  betIds: number[];
}

export interface BulkVoidPreviewBet {
  id: number;
  userId: number;
  username: string;
  eventId: number;
  marketId: string;
  marketName: string;
  selectionId: string;
  selection: string;
  betOn: 'Back' | 'Lay';
  odds: number;
  stake: number;
  status: string;
  voidable: boolean;
  placedAt: string;
}

export interface BulkVoidPreviewResponse {
  selectedBetIds: number[];
  totalSelected: number;
  totalVoidable: number;
  totalUsersAffected: number;
  totalStake: number;
  notFoundBetIds: number[];
  bets: BulkVoidPreviewBet[];
}

export interface BulkVoidRequest extends BulkVoidFiltersRequest {
  reason: string;
}

export interface BulkVoidResponse {
  success: true;
  operationId: number;
  totalBetsAffected: number;
  totalUsersAffected: number;
}

export interface BetVoidHistoryRequest {
  page?: number;
  limit?: number;
  fromDate?: string;
  toDate?: string;
  eventId?: number;
  marketId?: string;
  userId?: number;
  adminId?: number;
  bulkVoidOperationId?: number;
  betType?: BetSide;
  search?: string;
  sortOrder?: SortOrder;
}

export interface BetVoidHistoryItem {
  id: number;
  betId: number;
  userId: number;
  username: string | null;
  eventId: string;
  eventName: string | null;
  marketId: string;
  market: string | null;
  odds: number;
  stake: number;
  betType: BetSide;
  previousStatus: string;
  newStatus: string;
  reason: string;
  adminId: number;
  adminName: string | null;
  bulkVoidOperationId: number | null;
  isBulk: boolean;
  createdAt: string;
}

export interface BetVoidHistoryResponse {
  history: BetVoidHistoryItem[];
  pagination: Pagination;
}

export interface BulkVoidHistoryRequest {
  page?: number;
  limit?: number;
  fromDate?: string;
  toDate?: string;
  adminId?: number;
  sortOrder?: SortOrder;
}

export interface BulkVoidOperation {
  id: number;
  adminId: number;
  adminName: string | null;
  totalBetsAffected: number;
  totalUsersAffected: number;
  reason: string;
  filters: Record<string, unknown> | null;
  createdAt: string;
}

export interface BulkVoidHistoryResponse {
  operations: BulkVoidOperation[];
  pagination: Pagination;
}

export interface BulkVoidOperationDetailRequest extends BetVoidHistoryRequest {
  operationId: number;
}

export interface BulkVoidOperationDetailResponse {
  operation: Omit<BulkVoidOperation, 'adminName'>;
  bets: BetVoidHistoryItem[];
  pagination: Pagination;
}

export interface RemarkResultsRequest {
  page?: number;
  limit?: number;
  fromDate?: string;
  toDate?: string;
  search?: string;
}

export interface RemarkResultOutcome {
  market: string;
  remark: string[];
  result: string | number;
  eventId: string;
  marketId: string;
  marketName: string;
  runnerName?: string;
  selectionId: string;
}

export interface RemarkResultEvent {
  id: string;
  competitionId: number;
  providerId: number | null;
  externalId: string;
  name: string;
  sport: string;
  startTime: string;
  status: string;
  statusUpdatedBy: string;
  isFancy: boolean;
  isBookmaker: boolean;
  isPremiumFancy: boolean;
  isPopular: boolean;
  inplay: boolean;
  isBetSuspended: boolean;
  isSubscribed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface RemarkResultItem {
  id: string;
  eventId: string;
  marketId: string | null;
  marketExternalId: string;
  selectionId: string;
  marketName: string;
  result: string | number;
  isRollbacked: boolean;
  status: string;
  outcome: RemarkResultOutcome;
  providedBy: string;
  rollbackedBy: string | null;
  count: string;
  remark: string[];
  settledAt: string | null;
  createdAt: string;
  event: RemarkResultEvent | null;
}

export interface RemarkResultsResponse {
  data: RemarkResultItem[];
  pagination: Pagination;
}
