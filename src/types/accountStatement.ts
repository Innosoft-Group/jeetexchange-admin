export interface Transaction {
  id: string;
  walletId: string | number;
  amount: number | string;
  availableBalance?: number | string;
  type?: string;
  entityId?: string | null;
  context?: string | null;
  meta?: any;
  nonce?: number;
  status?: string | null;
  remark?: string | null;
  timestamp?: string | null;
  isCommissionSettled?: boolean;
  currencyId?: number | string;
  narration?: string | null;
}

export interface Pagination {
  currentPage: number;
  totalPage: number;
  totalItems: number;
  limit: number;
}

export interface TransactionsResponse {
  data: Transaction[];
  pagination: Pagination;
}

export interface TransactionsParams {
  page?: number;
  limit?: number;
  search?: string;
  fromDate?: string;
  toDate?: string;
  context?: string;
  recordType?: string;
  type?: string;
  walletType?: string;
  exportFormat?: string;
  timezone?: string;
  userId?: number;
}

// game-transactions
export interface GameTransaction {
  id: string;
  context: string;
  type: string;
  amount: string;
  narration: string | null;
  availableBalance: string;
  timestamp: string;
  entityId: string | null;
  meta: any;
  status: 'confirmed';
  fromAccount: string | null;
  toAccount: string | null;
  userId: string;
  walletType: string;
  username: string;
}

export interface Pagination {
  currentPage: number;
  totalPage: number;
  totalItems: number;
  limit: number;
}

export interface GameTransactionsResponse {
  success: boolean;
  message: string;
  transactions: GameTransaction[];
  pagination: Pagination;
}

export interface GameTransactionsParams {
  page?: number;
  limit?: number;
  fromDate?: string;
  toDate?: string;
  search?: string;
  context?: string;
  type?: string;
  walletType?: string;
}
