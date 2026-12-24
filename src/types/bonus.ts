export type FormBonusCategory = 'joining' | 'deposit' | 'referral';
export type FormBonusStatus = 'active' | 'inactive';
export type FormApprovalType = 'auto' | 'manual';
export type FormFrequency = 'every' | 'daily' | 'weekly' | 'monthly';
export type FormReleaseType = 'fixed' | 'percentage';
export type FormTurnoverFormula = 'bonus_multiplier' | 'deposit_multiplier';
export type FormBetType = 'all' | 'back' | 'lay';
export type FormBonusEligibleRole = 'both' | 'referrer' | 'referee';
export type FormReferralType = 'signup' | 'first_deposit';

//API Types
export type BonusCategory = 'JoiningBonus' | 'DepositBonus' | 'ReferralBonus';
export type BonusStatus = 'Active' | 'Inactive';
export type ApprovalType = 'AUTO' | 'MANUAL';
export type Frequency = 'EVERY' | 'DAILY' | 'WEEKLY' | 'MONTHLY';
export type ReleaseType = 'FIXED' | 'PERCENTAGE';
export type TurnoverFormula = 'BONUS_MULTIPLIER' | 'DEPOSIT_PLUS_BONUS_MULTIPLIER';
export type BetType = 'All' | 'Back' | 'Lay';
export type BonusEligibleRole = 'BOTH' | 'REFERRER' | 'REFEREE';
export type ReferralType = 'FTD' | 'SIGNUP';

export interface UpsertBonusRequest {
  id?: number;
  category: BonusCategory;
  name: string;
  description: string;
  status: BonusStatus;
  vip?: string;
  startDate: string;
  endDate: string;
  approvalType: ApprovalType;
  frequency?: Frequency;
  maxApplicants?: number;
  maxPerUser?: number;

  minDepositAmount?: number;
  maxBonusAmount?: number;
  releaseType?: ReleaseType;
  percentage?: number;

  turnoverFormula: TurnoverFormula;
  multiplier: number;
  minOdd?: number;
  maxOdd?: number;
  betType: BetType;

  bonusEligibleRole?: BonusEligibleRole;
  referralType?: ReferralType;

  referrerMinBonusAmount?: number;
  referrerReleaseType?: ReleaseType;
  referrerPercentage?: number;

  refereeMinBonusAmount?: number; // not present in api
  refereeReleaseType?: ReleaseType; //not present in api
  refereePercentage?: number; //not present in api

  installments?: number;
  expireInDays?: number;
  claimDays?: number[];
  claimMonths?: number[];
  claimFrom?: string;
  claimTo?: string;
  categories?: number[];
}

export interface BonusGameCategory {
  bonusId: number;
  categoryId: number;
  category: {
    id: number;
    name: string;
    type: string;
  };
}

export interface BonusResponse extends UpsertBonusRequest {
  bonusGameCategories: BonusGameCategory[];
  createdAt: string;
  updatedAt: string;
}

export interface GetBonusListQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  category?: BonusCategory;
  fromDate?: string;
  toDate?: string;
}
export interface BonusListResponse {
  bonuses: BonusResponse[];
  pagination: {
    totalPage: number;
    currentPage: number;
    limit: number;
    totalItems: number;
  };
}

export interface CasinoGameMetadata {
  gameCode: string;
  provider: string;
  subProvider: string;
  casinoGameExternalId: string;
}

export interface GameCategoriesResponse {
  id: number;
  name: string;
  type: string;
  metadata: CasinoGameMetadata | null;
  parentId: number | null;
  externalId: string | null;
  createdAt: string;
  updatedAt: string;
}

//aplicants
export interface BonusApplicantItem {
  id: number;
  userId: string;
  bonusId: number;
  triggerEvent: string;
  awardedAmount: number;
  turnoverRequired: number;
  turnoverCompleted: number;
  awardedAt: string;
  expireAt: string | null;
  status: string;
  timesClaimed: number;
  timesRejected: number;
  createdAt: string;

  user: {
    id: string;
    username: string | null;
  };

  bonus: {
    id: number;
    name: string;
    category: string;
    releaseType: string;
    installments: number | null;
  };

  installments: {
    id: number;
    installmentNo: number;
    amount: number;
    releaseDate: string | null;
    status: string;
    rejectReason: string | null;
  }[];
}

export interface Pagination {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  limit: number;
}

export interface BonusApplicantsResponse {
  bonusApplicants: BonusApplicantItem[];
  pagination: Pagination;
}

export type BonusApplicantStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'REJECTED'
  | 'ACTIVE'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'EXPIRED'
  | 'CLAIMED';

export interface GetBonusApplicantsQuery {
  page?: number;
  limit?: number;
  fromDate?: string;
  toDate?: string;
  username?: string;
  status?: BonusApplicantStatus;
  approvalType?: ApprovalType;
  category?: BonusCategory;
  releaseType?: ReleaseType;
  userId?: number;
  search?: string; // bonus name
}
