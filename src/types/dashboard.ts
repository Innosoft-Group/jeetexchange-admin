export interface DateFilter {
  fromDate?: string;
  toDate?: string;
}

export interface BalanceSummaryStats {
  totalBalance: number;
  totalDownlineBalance: number;
  availableBalance: number;
  playerBalance: number;
  playerExposure: number;
}

export interface BalanceSummaryResponse {
  success: boolean;
  message: string;
  balanceSummary: BalanceSummaryStats;
}

export interface UserManagementStats {
  user: number;
  superAdmin: number;
  admin: number;
  superMaster: number;
  master: number;
  newUser: number;
  activeUser: number;
  idleUser: number;
  subSuperMaster: number;
}

export interface UserManagementResponse {
  success: boolean;
  message: string;
  userManagement: UserManagementStats;
}

// game-analytics
export interface GameAnalyticsQuery extends DateFilter {
  sport?: string;
}

export interface GameAnalyticsStats {
  betCount: number;
  stake: number;
  unsettleBet: number;
  settleBet: number;
  profitLoss: number;
  platformProfitLoss: number;
}

export interface GameAnalyticsResponse {
  success: boolean;
  message: string;
  gameAnalytics: GameAnalyticsStats;
}

//casino-analytics
export interface CasinoAnalyticsStats {
  betCount: number;
  stake: number;
  profitLoss: number;
  rollbackAmount: number;
  platformProfitLoss: number;
  remainingCredit: number;
  assignedCredit: number;
}

export interface CasinoAnalyticsResponse {
  success: boolean;
  message: string;
  gameAnalytics: CasinoAnalyticsStats;
}

//business-analytics
export interface BusinessAnalyticsStats {
  totalDeposits: number;
  totalWithdraws: number;
  totalWithdrawsUsers: number;
  firstDepositAmount: number;
  firstDepositsUsers: number;
  refillDepositAmount: number;
  refillDepositsUsers: number;
}

export interface BusinessAnalyticsResponse {
  success: boolean;
  message: string;
  businessAnalytics: BusinessAnalyticsStats;
}

// top-user
export interface TopUsersQueryParams extends DateFilter {
  category?: string;
}

export interface TopUser {
  userId: string;
  username: string;
  totalBets: string;
  profitLoss: string;
}

export interface TopUsersResponse {
  success: boolean;
  message: string;
  topUsers: TopUser[];
}

//top-catgories
export interface TopCategory {
  category: string;
  matchCount: string | null;
  totalBets: string;
  profitLoss: string;
}

export interface TopCategoriesResponse {
  success: boolean;
  message: string;
  topCategories: TopCategory[];
}

//device-breakdown
export interface DeviceBreakdownItem {
  device: 'desktop' | 'mobile' | 'tablet' | string;
  count: string;
}

export interface DeviceBreakdownResponse {
  success: boolean;
  message: string;
  deviceBreakdown: DeviceBreakdownItem[];
}

//bonus-analytics
export interface BonusAnalyticsStats {
  totalBonusAmount: number;
  uniqueApplicants: number;
  activeBonusCount: number;
}

export interface BonusAnalyticsResponse {
  success: boolean;
  message: string;
  bonusAnalytics: BonusAnalyticsStats;
}

//login-summary-stats
export interface LoginSummaryStats {
  whitelabel: number;
  admin: number;
  subAdmin: number;
  superMaster: number;
  superAdmin: number;
  subSuperMaster: number;
  master: number;
  user: number;
  affiliate: number;
}

export interface LoginSummaryResponse {
  success: boolean;
  message: string;
  loginSummary: LoginSummaryStats;
}

//liveGames
export interface PriceSize {
  price: number;
  size: number;
}

export interface Runner {
  handicap: number;
  selectionId: string | number;
  sortPriority: number;
  runnerName: string;
  status: string;
  back?: PriceSize[];
  lay?: PriceSize[];
  backPrice1?: number;
  backPrice2?: number;
  backPrice3?: number;
  layPrice1?: number;
  layPrice2?: number;
  layPrice3?: number;
  backSize1?: number;
  backSize2?: number;
  backSize3?: number;
  laySize1?: number;
  laySize2?: number;
  laySize3?: number;
}

export interface Competition {
  id: number;
  name: string;
  externalId: string;
}

export interface Exposure {
  totalExposure: string;
  selectionId: string;
}

export interface LiveGameEvent {
  id: number;
  competitionId: number;
  providerId: number | null;
  externalId: string;
  name: string;
  sport: 'Cricket' | 'Soccer' | 'Tennis' | string;
  startTime: string;
  status: string;
  inplay: boolean;
  isFancy: boolean;
  isBookmaker: boolean;
  isPremiumFancy: boolean;
  isPopular: boolean;
  competition: Competition;
  marketId: string;
  marketExternalId: string;
  runners: Runner[];
  exposures: Exposure[];
}

export interface LiveGamesResponse {
  success: boolean;
  message: string;
  events: LiveGameEvent[];
}
