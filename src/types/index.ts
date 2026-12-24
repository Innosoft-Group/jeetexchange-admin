import Pagination from '@/components/common/Pagination';

export type UserRole = 'OWNER' | 'ADMIN' | 'MASTER' | 'USER';

export type FieldName = 'email' | 'mobile' | 'firstname';
export interface Field {
  label: string;
  type: string;
  name: string;
  placeholder: string;
  disable?: boolean;
  options?: { id?: number; label: string; value: string | number }[];
}

export interface User {
  id: string;
  email: string;
  userName: string;
  firstName?: string;
  lastName?: string;
  limit?: number;
  balance?: number;
  exposure?: number;
  availableBalance?: number;
  totalBalance?: number;
  playerBalance?: number;
  role?: UserRole;
  avatar?: string;
  createdAt: string;
  updatedAt: string;
  isActive?: boolean;
  status?: string;
  points?: number;
  phoneNo?: number;
  passwordChanged?: boolean;
}
export interface Pagination {
  currentPage: number;
  limit: number;
  totalPage: number | null;
  totalItems: number | null;
  total?: number | null;
}

export interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface PaginationResponse {
  pagination: Pagination;
}

export interface Theme {
  id: string;
  name: string;
  colors: {
    background: string;
    foreground: string;
    primary: string;
    secondary: string;
    accent: string;
    muted: string;
    border: string;
    destructive: string;
  };
}

export type ThemeMode = 'light' | 'dark' | 'system';

export interface FeatureFlags {
  betaFeatures: boolean;
  advancedAnalytics: boolean;
  experimentalUI: boolean;
}

export interface ActivityLogsResponce {
  message: string;
  pagination: Pagination;
  data: LoginActivity[];
}
export interface LoginActivity {
  id: number;
  remark: string;
  loginStatus: 'Success' | 'Failed' | string;
  ipAddress: string;
  isp: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  device: 'Desktop' | 'Mobile' | 'Tablet' | string;
  loginAt: string;
}

export type Sport = {
  id: number;
  name: string;
  active: boolean;
};

export type StatusType = 'Active' | 'Inactive' | 'Suspended' | 'BetLock';

export interface StatusItem {
  label: string;
  value: StatusType;
  color: string;
}

export interface BankerWallet {
  id: string;
  type: string; // Bonus / Main
  amount: number;
}

export interface BankerApiResponseItem {
  id: string;
  firstname: string;
  lastname: string;
  username: string;
  mobile: number;
  createdAt: string;
  wallets: BankerWallet[];
  status: string;
  totalPointIssueAmount: number;
  paymentConfig: MinMaxConfig;
}

export interface BankerApiResponse {
  message: string;
  bankers: BankerApiResponseItem[];
  pagination: Pagination;
}

// sidebar
export interface NavItem {
  id: number;
  name: string;
  href?: string;
  img?: string;
  icon?: React.ComponentType<{ className?: string }>;
  adminOnly?: boolean;
  badge?: string;
  children?: NavItem[];
  onlyBanker?: boolean;
  bankerOrOwner?: boolean;
  onlyOwner?: boolean;
  role?: string;
  permissionKey?: string;
}

export interface NavItemComponentProps {
  item: NavItem;
  isOpen: boolean;
  level?: number;
  activeMenu: string | null;
  setActiveMenu: (val: string | null) => void;
  onToggle?: () => void;
}
export interface UserApiResponse {
  id: string;
  username: string;
  firstname: string;
  lastname: string;
}

export interface cryptoResponse {
  chain: string;
  createdAt: string;
  id: number;
  status: string;
  updatedAt: string;
  userId: string;
  walletAddress: string;
}

export interface BankerDetail {
  firstname?: string;
  id?: string;
  lastname?: string;
  username?: string;
}
export interface BankResponse {
  id: string;
  userId: string;
  paymentMode: string;
  accountType: string;
  number: string;
  accountNumber: string | null;
  bankName: string | null;
  accountHolder: string | null;
  branchName: string | null;
  ifsc: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
}
export interface UpiResponse {
  adminId: string;
  createdAt: string;
  deletedAt: null;
  id: string;
  maxAmount: string;
  minAmount: string;
  name: string;
  number: string;
  qrCode: string;
  status: string;
  type: string;
  updatedAt: string;
  upiId: string;
  userId: string | null;
}
export interface BankerRequestItem {
  id: string;
  sno: number;
  user: UserApiResponse;
  type: 'Credit' | 'Debit';
  transactionCode: string;
  amount: number;
  bank?: BankResponse;
  upi?: UpiResponse;
  image: string | null;
  status: 'Approved' | 'Rejected' | 'Pending';
  createdAt: string;
  updatedAt: string;
  bankerUser?: BankerDetail;
  conversionRate?: string;
  remark?: string;
  adminRemark?: string;
  crypto?: cryptoResponse;
}

export interface BankerRequestResponse {
  data: BankerRequestItem[];
  pagination: {
    totalItems: number;
    pageSize: number;
    currentPage: number;
  };
}
export interface ApproveRejectModalData {
  remark: string;
  transectionCode: string;
}
export interface ModalErrors {
  remark?: string;
  transectionCode?: string;
}

export type RequestParams = {
  search: string;
  status: string;
  fromDate?: string;
  toDate?: string;
  type: string;
  page: number;
  limit: number;
  isCrypto?: boolean;
  isUpi?: boolean;
  isBank?: boolean;
  paymentMode?: string | null;
  isAdmin?: boolean;
  bankerId?: string | undefined;
};

export interface UpdateRequestPayload {
  id: string;
  status: string;
  remark: string;
  // transactionCode: string;
}

export interface SelectedRequest {
  id: string;
  amount: number;
  username: string;
  remark?: string;
}

export interface WalletAddPayload {
  paymentMode: string;
  number: string;
  name: string;
  // accountType: string;
  minAmount: number;
  maxAmount: number;
}

export interface AddBankPayload {
  accountNumber: string;
  bankName: string;
  accountHolder: string;
  ifsc: string;
  accountType: string;
  selectType: string;
  minAmount: number;
  maxAmount: number;
}

export interface CryptoAddPayload {
  walletAddress: string;
  qrImage: string;
  networkId: number;
  minAmount: number;
  maxAmount: number;
}

export interface PaymentAccount {
  id: string;
  userId: string;
  paymentMode: string;
  accountType: string;
  number: string | null;
  accountNumber: string | null;
  bankName: string | null;
  accountHolder: string | null;
  branchName: string | null;
  districtName: string | null;
  status: 'Active' | 'Inactive';
  createdAt: string;
  updatedAt: string;
  iban?: string;
  minDepositAmount?: string;
  maxDepositAmount?: string;
  minAmount?: string;
  maxAmount?: string;
  selectType?: string;
  distict: string;
  name?: string;
}

export type paymentYype = {
  id: number;
  name: string;
  displayName: string;
  usdRate: string;
};

export type Network = {
  id: number;
  name: string;
  nativeCoinSymbol: string;
  paymentOptions: paymentYype[];
};

export interface CryptoAccount {
  id: string;
  userId: string;
  walletAddress: string;
  chain: string; // e.g., "USDT"
  status: 'Active' | 'Inactive';
  createdAt: string;
  updatedAt: string;
  qrImage: string;
  minDepositAmount?: string;
  network: Network;
  maxDepositAmount?: string;
}

export interface CryptoAccountsResponse {
  status: boolean;
  message: string;
  wallets: CryptoAccount[];
  pagination: Pagination;
}

export type Role = {
  id: number;
  name: string;
};
export type ContentManagementTab = {
  id: number;
  label: string;
  btn: string;
  path: string;
  img: string;
};
export interface SelectOption {
  id: number;
  label: string;
  value: string;
}
export type FieldType = 'text' | 'select';
export interface BaseField {
  label: string;
  name: string;
  placeholder?: string;
  type: FieldType;
}
export interface TextField extends BaseField {
  type: 'text';
}
export interface SelectField extends BaseField {
  type: 'select';
  options: SelectOption[];
}
export type FormField = SelectField | TextField;

export type notificationResponce = {
  id: number;
  title: string;
  body: string;
  type: string;
  data: Record<string, any>;
  isActive: boolean;
  createdAt: string;
  options: [];
  updatedAt: string;
};

export interface getNotificatinRes {
  message: string;
  data: notificationResponce[];
  pagination: Pagination;
}

export interface Member {
  id: string;
  username: string;
  role: 'SUPER MASTER' | string;
  status: 'active' | 'inactive' | string;
  firstname: string | null;
  lastname: string | null;
  email: string | null;
  mobile: string | null;
  createdAt: string;
  isSelfRegistered: boolean;
  partnership: number;
  casinoPartnership: number;
  referance: number;
  upline: string;
  totalBalance: number;
  availableBalance: string;
  creditAmount: string;
  lockedAmount?: string;
  lockedbonus?: string;
  exposure: number;
  exposureAmount: string;
  isselfregistered: boolean;
  playerBalance: number;
  lifetimePl: number;
  downlinePl: number;
  withdrawalBalance: number;
  downlinePlInPercent: number;
  downlineBalance: number;
  totalDepositAmount: string;
  totalWithdrawAmount: string;
  isVerified: boolean;
}
export interface Summary {
  availableBalance: number;
  downlineBalance: number;
  totalBalance: number;
  playerBalance: number;
  exposure: number;
}

export interface MembersResponse {
  success: boolean;
  message: string;
  downlineUsers: Member[];
  pagination: Pagination;
  summary: Summary;
}
export type BannersResponce = {
  id: number;
  name: string;
  heading: string;
  description: string;
  size: string;
  image: string;
  type: string;
  platform: string;
  isPubliced: boolean;
  createdAt: string;
  updatedAt: string;
};
export interface getBannerRes {
  message: string;
  data: BannersResponce[];
  pagination: Pagination;
}
export type ContactInfo = {
  id: number;
  label: string | null;
  type: string | null;
  number: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  contactUrl: string;
};

export interface supportRespone {
  data: ContactInfo[];
  pagination: Pagination;
}

export interface SocialCard {
  title: string;
  icon: string;
  borderColor: string;
  buttonColor: string;
  type: string;
}

interface AmountLimit {
  minAmount: string;
  maxAmount: string;
}

interface PaymentMethods {
  EWallet: AmountLimit;
  Bank: AmountLimit;
  Crypto: AmountLimit;
}

export interface MinMaxConfig {
  Debit: PaymentMethods;
  Credit: PaymentMethods;
}

export interface SelectedUser {
  id: string;
  username: string;
  amount?: number;
  walletId?: string;
  status?: string;
  name?: string;
  paymentConfig?: MinMaxConfig;
  withdrawalBalance?: number;
  isVerified?: boolean;
  role?: string;
}

export interface CasinoCategoryResponse {
  games: string[];
  total: number;
}

export interface ProviderItem {
  provider: string;
  aggregator: string;
  status: string;
}

export interface CasinoProviderResponse {
  success: boolean;
  message: string;
  providers: ProviderItem[];
  pagination: Pagination;
}

export interface CasinoGameItem {
  id: number;
  casinoProviderId: number;
  externalId: string;
  name: string;
  code: string;
  gameProviderName: string;
  category: string;
  isTrending: boolean;
  priority: number;
  gameImage: string;
  status: string;
  createdAt: string;
  isFavorite: boolean;
}

export interface GameResponse {
  success: boolean;
  message: string;
  game: CasinoGameItem;
}

export interface CasinoGamesResponse {
  success: boolean;
  message: string;
  games: CasinoGameItem[];
  pagination: Pagination;
}
export interface AccountSummary {
  availableBalance: number;
  downlineBalance: number;
  totalBalance: number;
  playerBalance: number;
  exposure: number;
}
export interface AccountSummaryResponse {
  success: boolean;
  message: string;
  accountSummary: AccountSummaryres;
}
export interface AccountSummaryres {
  success: boolean;
  message: string;
  summary: AccountSummary;
}

export interface AccountSummaryres {
  id: string;
  firstname: string | null;
  lastname: string | null;
  username: string;
  email: string | null;
  dialCode: string | null;
  mobile: string | null;
  profileImage: string | null;
  isVerified: boolean;
  country: string | null;
  status: string;
  partnership: number;
  commision: number;
  parentCommision?: number;
  isSelfRegistered: boolean;
  isPartnershipEnabled: boolean;
  passwordChanged: boolean;
  roleId: number;
  referralCode: string;
  isBetLocked: boolean;
  createdAt: string;
  updatedAt: string;
  role: {
    id: number;
    name: string;
  };
  wallets: Wallet[];
  uplineMap: Record<string, string>;
  upline: {
    id: string;
    firstname: string | null;
    lastname: string | null;
    email: string;
    profileImage: string | null;
    status: string;
    roleId: number;
    createdAt: string;
    updatedAt: string;
    username: string | null;
    role: {
      id: number;
      name: string;
    };
  };
}

export interface Wallet {
  id: string;
  userId: string;
  type: 'Main' | 'Bonus';
  amount: string;
  nonWithdrawableAmount: string;
  lockedAmount: string;
  exposureAmount: string;
  creditAmount: string;
  version: number;
  currencyId: number;
  createdAt: string;
  updatedAt: string;
}

export interface BankerDashboardAmount {
  count: number;
  amount: string;
}

export interface BankerDashboardTotals {
  PendingCredit: BankerDashboardAmount;
  PendingDebit: BankerDashboardAmount;
  ApprovedCredit: BankerDashboardAmount;
  ApprovedDebit: BankerDashboardAmount;
  RejectedCredit: BankerDashboardAmount;
  RejectedDebit: BankerDashboardAmount;
}

export interface BankerDashboardCurrentBalance {
  id: string;
  userId: string;
  type: string;
  amount: string;
  nonWithdrawableAmount: string;
  lockedAmount: string;
  exposureAmount: string;
  creditAmount: string;
  version: number;
  currencyId: number;
  createdAt: string;
  updatedAt: string;
}

export interface BankerDashboardTotalAmount {
  userId: string;
  totalPointIssueAmount: number;
}

export interface BankerDashboardResponse {
  totals: BankerDashboardTotals;
  currentBalance: BankerDashboardCurrentBalance;
  totalRequests: number;
  totalAmount: BankerDashboardTotalAmount;
}

export interface FieldConfig {
  label: string;
  name: string;
  type: string;
  placeholder?: string;
  readOnly?: boolean;
  value?: string | number;
  disabled?: boolean;
}

export interface AccountStatementResponse {
  data: Transaction[];
  pagination: Pagination;
}

export interface Transaction {
  id: string;
  walletId: string;
  amount: string;
  availableBalance: string;
  type: 'Credit' | 'Debit';
  entityId: string | null;
  context: 'PointIssue' | 'PointRemove' | 'DepositApproval' | 'SystemWithdrawal' | string; // fallback
  nonce: number;
  status: 'Confirmed' | 'Pending' | 'Rejected' | string;
  timestamp: string;
  meta: {
    narration: string;
    reference: string;
    toAccount: string;
    fromAccount?: string | null;
    [key: string]: any;
  } | null;
  isCommissionSettled: boolean;
  currencyId: number;
  fromAccount: string | null;
  toAccount: string | null;
  wallet: {
    user: User;
  };
  narration: string;
  reference: string;
}

export interface CasinoGame {
  gameId: number;
  gameName: string;
  gameCode: string;
  gameCategory: string;
  profitLoss: number;
  totalStake: number;
}

export interface CasinoProvider {
  providerName: string;
  totalProfit: number;
  games: CasinoGame[];
  totalStake: number;
}

export interface CasinoProfitLossResponse {
  success: boolean;
  message: string;
  casinoProfitLoss: CasinoProvider[];
}

export interface SportPermissionItem {
  name: string;
  allowed: boolean;
}

export interface UserSportPermission {
  id: number;
  userId: string;
  permission: SportPermissionItem[];
  createdAt: string;
  updatedAt: string;
}
export interface SportPermissionResponse {
  success: boolean;
  message: string;
  permission: UserSportPermission | null;
}

export interface UpdateSportPermissionBody {
  data: SportPermissionItem[];
  // transactionCode: string;
}

export interface Wallet {
  id: string;
  userId: string;
  type: 'Main' | 'Bonus';
  amount: string;
  nonWithdrawableAmount: string;
  lockedAmount: string;
  exposureAmount: string;
  creditAmount: string;
  version: number;
  currencyId: number;
  createdAt: string;
  updatedAt: string;
}

//event management

export interface Competition {
  id: number;
  name: string;
}

export interface EventItem {
  id: string;
  competitionId: number;
  providerId: number | null;
  externalId: string;
  name: string;
  sport: string;
  startTime: string;
  status: string;
  isFancy: boolean;
  isBookmaker: boolean;
  isPremiumFancy: boolean;
  isPopular: boolean;
  inplay: boolean;
  isBetSuspended: boolean;
  isSubscribed: boolean;
  createdAt: string;
  updatedAt: string;
  betfairMapping: any | null;
  sportsRadarMapping: any | null;
  competition: Competition;
  totalBets: number;
  userOnline: number;
}

export interface EventManagementResponse {
  events: EventItem[];
  message: string;
  success: boolean;
  pagination: Pagination;
}

export interface MarketRunner {
  handicap: number;
  runnerName: string;
  selectionId: string;
  sortPriority: string;
}

export interface MarketItem {
  id: string;
  eventId: string;
  externalId: string;
  name: string;
  runner: MarketRunner[];
  status: string;
  inPlayMaxBetAmount: number | null;
  inPlayMinBetAmount: number | null;
  offPlayMaxBetAmount: number | null;
  offPlayMinBetAmount: number | null;
  minRate: number | null;
  maxRate: number | null;
  potentialProfit: number | null;
  delay: number | null;
  exposureLimit: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface MarketResponse {
  markets: MarketItem[];
  message: string;
  success: boolean;
}

//Success Resposne
export interface ApiResposne {
  success: boolean;
  message: string;
}

//bet config

export interface BetConfigResponse {
  success: boolean;
  message: string;
  betConfig: BetConfig;
}

export interface BetConfig {
  id?: number;
  eventId: number | null;
  sport?: string;

  exposureLimit: string;
  inPlayMaxBetAmount: string;
  inPlayMinBetAmount: string;
  offPlayMaxBetAmount: string;
  offPlayMinBetAmount: string;
  potentialProfit: string;
  minRate: string;
  maxRate: string;

  sessionInPlayMaxBetAmount: string;
  sessionInPlayMinBetAmount: string;
  sessionOffPlayMaxBetAmount: string;
  sessionOffPlayMinBetAmount: string;
  sessionPotentialProfit: string;
  sessionMinRate: string;
  sessionMaxRate: string;

  fancyInPlayMaxBetAmount: string;
  fancyInPlayMinBetAmount: string;
  fancyOffPlayMaxBetAmount: string;
  fancyOffPlayMinBetAmount: string;
  fancyPotentialProfit: string;
  fancyMinRate: string;
  fancyMaxRate: string;

  bookmakerInPlayMaxBetAmount: string;
  bookmakerInPlayMinBetAmount: string;
  bookmakerOffPlayMaxBetAmount: string;
  bookmakerOffPlayMinBetAmount: string;
  bookmakerPotentialProfit: string;
  bookmakerMinRate: string;
  bookmakerMaxRate: string;

  setInPlayMaxBetAmount: string;
  setInPlayMinBetAmount: string;
  setOffPlayMaxBetAmount: string;
  setOffPlayMinBetAmount: string;
  setPotentialProfit: string;
  setMinRate: string;
  setMaxRate: string;

  overunderInPlayMaxBetAmount: string;
  overunderInPlayMinBetAmount: string;
  overunderOffPlayMaxBetAmount: string;
  overunderOffPlayMinBetAmount: string;
  overunderPotentialProfit: string;
  overunderMinRate: string;
  overunderMaxRate: string;

  delay: number;
  isDefault: boolean;
  type?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface IMarketBetSetting {
  marketType: string;
  exposureLimit: number;
  betDelay: number;
  minRate: number;
  maxRate: number;
  inPlayMinBetAmount: number;
  inPlayMaxBetAmount: number;
  offPlayMinBetAmount: number;
  offPlayMaxBetAmount: number;
  potentialProfit: number;
  SportType: string;
}

export interface MarketProps {
  id: string;
  name?: string;
  inPlayMinBetAmount: number | null;
  inPlayMaxBetAmount: number | null;
  offPlayMaxBetAmount: number | null;
  offPlayMinBetAmount: number | null;
  potentialProfit: number | null;
  minRate: number | null;
  maxRate: number | null;
}
//transaction history

export interface TransactionHistory {
  id: string;
  walletId: string;
  amount: string;
  availableBalance: string;
  type: string;
  entityId: string | null;
  context: string;
  meta: any | null;
  nonce: number;
  status: string;
  remark: string | null;
  timestamp: string;
  isCommissionSettled: boolean;
  currencyId: number;
  fromAccount: string | null;
  toAccount: string | null;
}

export interface TransactionHistoryResponse {
  success: boolean;
  message: string;
  transactions: TransactionHistory[];
  pagination: Pagination;
}

export interface BetReportResponse {
  success: boolean;
  message: string;
  bets: BetsResponse[];
  pagination: Pagination;
}

export interface RoleMap {
  ADMIN?: string;
  // 'SUPER MASTER'?: string;
  // 'SUB SUPER MASTER'?: string;
  MASTER?: string;
  name?: string;
  role?: string;
}

export interface Upline {
  uplineDetails: RoleMap;
}

export interface BetsResponse {
  id: string;
  userId: string;
  eventId: string;
  sport: string;
  marketId: string;
  marketName: string;
  marketType: string;
  amount: string;
  odds: string;
  percentage: string | null;
  betOn: string;
  selection: string;
  selectionId: string;
  payout: string;
  status: string;
  isBookmaker: boolean;
  placedAt: string;
  eventName: string;
  username: string;
  settledAt: string | null;
  ip: string;
  upline: string;
  user: User;
  event: EventInfo;
  uplineDetails: RoleMap;
}

export interface EventInfo {
  id: string;
  externalId: string;
  name: string;
}

export interface PlDownlineItem {
  id: string;
  firstname: string;
  lastname: string;
  username: string;
  mobile: string;
  email: string | null;
  availableBalance: string;
  creditAmount: string;
  exposureAmount: string;
  isbetlocked: boolean;
  isselfregistered: boolean;
  lockedAmount: string;
  clientPl: number;
  role: string;
  status: 'active' | 'inactive';
  upline: string;
  createdAt: string;
  profitLoss: number;
  downlinePl: number;
  uplinePl: number;
}

export interface PlDownlineResponse {
  downlineUsers: PlDownlineItem[];
  message: string;
  success: boolean;
  pagination: Pagination;
  totals?: number;
  totalDownlinePl: number | null;
  totalPlayerPl: number | null;
  totalUplinePl: number | null;
  totalClientPl: number | null;
}

export interface PartyWinLoseParams {
  userId?: number | string;
  searchByUserId?: number | string;
  page?: number;
  limit?: number;
  fromDate?: string;
  toDate?: string;
  searchByUserName?: string;
  userType?: string;
  path?: string;
  level?: number;
  dateFilter?: 'createdAt' | 'lastLogin';
  timezone?: string;
}

export interface PartyWinLoseItem {
  userId: string;
  username: string;
  role: string;
  upline: string;
  partnership: number;
  casinoPartnership: number;
  casinoPts: number;
  sportPts: number;
  profitLoss: number;
  uplinePl: number;
}

export interface PartyWinLoseResponse {
  success: boolean;
  message: string;
  downlineUsers: PartyWinLoseItem[];
  pagination: Pagination;
}

export interface CompetitionItem {
  id: number;
  name: string;
  sport: string;
  status: string;
  externalId: string;
  providerId: string | null;
  startDate: string | null; // ISO date string or null
  endDate: string | null; // ISO date string or null
  createdAt: string; // ISO date string
  updatedAt: string; // ISO date string
}

export interface CompetitionsResponse {
  success: boolean;
  message: string;
  competitions: CompetitionItem[];
}

export interface PlayerProfitLossItem {
  userId: string;
  username: string;
  profitLoss: string;
  uplineDetails: RoleMap;
}

export interface PlayerProfitLossResponse {
  success: boolean;
  message: string;
  playerProfitLoss: PlayerProfitLossItem[];
  pagination: Pagination;
  totalProfitLoss?: number;
}

export interface IEventProfitLossItem {
  eventId: string;
  eventName: string;
  sport: string;
  totalBets: string;
  totalProfitLoss: string;
  totalStake: string;
  downlineProfitLoss: number;
  gameName: string;
  gameId: number;
  gameProviderName?: string;
  uplineProfitLoss: number;
}

export interface EventProfitLossResponse {
  success: boolean;
  message: string;
  eventProfitLoss: IEventProfitLossItem[];
  pagination: Pagination;
}

export interface MarketProfitLossItem {
  marketId: string;
  marketName: string;
  sport: string;
  totalBets: number;
  totalProfitLoss: number;
  totalStake: number;
  lastBetTime: string;
  downlineProfitLoss: number | null;
  uplineProfitLoss: number | null;
}

export interface MarketProfitLossResponse {
  success: boolean;
  message: string;
  marketProfitLoss: MarketProfitLossItem[];
  pagination: Pagination;
}

export interface CasinoBetItem {
  id: number;
  gameId: number;
  gameName: string;
  gameExternalId: string;
  gameCode: string;
  gameProviderName: string;
  category: string;
  roundId: string;
  txnId: string;
  totalBets: string;
  totalWins: string;
  totalLosses: string;
  userId: string;
  completed: boolean;
  createdAt: string;
  username: string;
  upline: string;
  uplineDetails: RoleMap;
}

export interface CasinoBetResponse {
  success: boolean;
  message: string;
  casinoBets: CasinoBetItem[];
  pagination: Pagination;
}

export interface CasinoDownlineProfitLossItem {
  id: string;
  username: string;
  role: string;
  status: string;
  profitLoss: number;
  isbetlocked: boolean;
  isselfregistered: boolean;
  upline: string;
  downlinePl: number;
  uplinePl: number;
  createdAt: string;
}

export interface CasinoDownlineProfitLossResponse {
  success: boolean;
  message: string;
  downlineUsers: CasinoDownlineProfitLossItem[];
  pagination: Pagination;
  totalProfitLoss?: number;
}

export interface CasinoDownlineProfitLossParams {
  page?: number;
  limit?: number;
  fromDate?: string;
  toDate?: string;
  searchByUserName?: string;
  transactionLimit?: number;
  userId?: string;
}

export interface CasinoPlayerProfitLossItem {
  userId: string;
  username: string;
  totalBets: string;
  totalProfitLoss: string;
  totalStake: string;
  uplineDetails: RoleMap;
}

export interface CasinoPlayerProfitLossResponse {
  success: boolean;
  message: string;
  casinoProfitLoss: CasinoPlayerProfitLossItem[];
  pagination: Pagination;
  totals?: {
    totalProfitLoss: number;
    totalStake: number;
  };
}

export type BonusType =
  | 'JoiningBonus'
  | 'ReferralBonus'
  | 'ReferralLossCommissionBonus'
  | 'LossBackBonus'
  | 'DepositBonus';

export interface BonusTypeItem {
  label: string;
  value: BonusType;
  icon: string;
}

export interface SystemSettingOption {
  id: number;
  text: string;
  value: string;
  settingId: number;
}

export interface SystemSettingItem {
  id: number;
  mappedTo: string;
  text: string;
  description: string;
  type: 'SingleSelect' | 'MultiSelect';
  context: 'System';
  default: number | string;
  isDefinedOptions: boolean;
  parentId: number | null;
  options: any[];
  selection: string | number | null;
}

export interface SystemSettingsResponse {
  active_user: SystemSettingItem;
  platform: SystemSettingItem;
  deposit: SystemSettingItem;
  withdrawal: SystemSettingItem;
}

export interface UpdateSystemSettingPayload {
  settingId: number;
  enable?: boolean;
  selection?: string | number;
  selections?: (string | number)[];
}

export interface GeneralSettingItem {
  id: number;
  mappedTo: string;
  text: string;
  description: string;
  type: 'Binary' | 'SingleSelect';
  context: 'System';
  default: boolean | string;
  isDefinedOptions: boolean;
  parentId: number | null;
  options: SystemSettingOption[];
  selection: SystemSettingOption | boolean | string | null;
}

export type GeneralSettingsResponse = GeneralSettingItem[];

export interface MatchOddsCommissionConfig {
  id: number;
  enabled: boolean;
  commissionPercent: string;
  effectiveFrom: string | null;
  updatedAt: string;
  updatedBy: string | number | null;
}

export interface MatchOddsCommissionConfigResponse {
  success: boolean;
  data: MatchOddsCommissionConfig;
}

export interface UpdateMatchOddsCommissionPayload {
  enabled: boolean;
  commissionPercent: number;
  effectiveFrom: string;
}

export interface MatchOddsCommissionReportUser {
  id: string;
  username: string;
  firstname: string | null;
  lastname: string | null;
}

export interface MatchOddsCommissionReportBet {
  id: string;
  marketName: string;
  marketType: string;
  settledAt: string;
  amount: number;
  payout: number;
}

export interface MatchOddsCommissionReportItem {
  id: string;
  betId: string;
  userId: string;
  agentId: string | null;
  grossWinning: number;
  commissionPercent: number;
  commissionAmount: number;
  status: string;
  processedAt: string;
  createdAt: string;
  updatedAt: string;
  user: MatchOddsCommissionReportUser;
  bet: MatchOddsCommissionReportBet;
}

export interface MatchOddsCommissionReportMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface MatchOddsCommissionReportSummary {
  totalCommissionCollected: number;
  totalGrossWinning: number;
  totalPaidCount: number;
}

export interface MatchOddsCommissionReportResponse {
  success: boolean;
  data: MatchOddsCommissionReportItem[];
  meta: MatchOddsCommissionReportMeta;
  summary: MatchOddsCommissionReportSummary;
}

export interface MatchOddsCommissionReprocessResponse {
  success: boolean;
  message?: string;
}

//bussiness report

//bussiness report

// {
//   "id": 101,
//   "category": "DepositBonus",
//   "name": "Deposit Refill Bonus",
//   "description": "Deposit Refill Bonus",
//   "startDate": "2025-12-27T06:38:37.175Z",
//   "endDate": "2025-12-27T06:38:37.175Z",
//   "minDepositAmount": 500,
//   "maxBonusAmount": 1000,
//   "percentage": 50,
//   "lossThreshold": 100,
//   "referrerMinPayoutAmount": 100,
//   "referrerMaxBonusAmount": 500,
//   "referrerPercentage": 30,
//   "turnoverMultiplier": 3,
//   "releaseCondition": "TURNOVER",
//   "enableMultiTierBonus": true,
//   "refillTiers": [
//     {
//       "minDeposit": 100,
//       "maxDeposit": 500,
//       "bonusPercentage": 25,

//     }
//   ]
// }

// export enum BonusCategory {
//   JOINING = 'joining_bonus',
//   REFERRAL = 'referral_bonus',
//   REFERRAL_LOSS = 'referral_loss_commission_bonus',
//   LOSS_BACK = 'loss_back_bonus',
//   DEPOSIT = 'deposit_bonus',
// }
export enum BonusCategory {
  JOINING = 'JoiningBonus',
  REFERRAL = 'ReferralBonus',
  REFERRAL_LOSS = 'ReferralLossCommissionBonus',
  LOSS_BACK = 'LossBackBonus',
  DEPOSIT = 'DepositBonus',
}
export interface LoginAndActiveReportItem {
  userId: string;
  username: string;
  role: 'USER' | 'ADMIN' | string;
  lastLoginTime?: string;
  lastTransactionTime?: string;
}

export interface DepositWithdrawReport {
  amount: string;
  username: string;
  subCategory: 'First Deposit' | 'Refilled Deposit' | string;
  category: 'DEPOSIT' | string;
  transactionDate: string;
  uplineDetails: RoleMap;
}

export interface DepositWithdrawReportsResponse {
  success: boolean;
  message: string;
  deposits?: DepositWithdrawReport[];
  withdraws?: DepositWithdrawReport[];
  pagination: Pagination;
}

export interface SignUpsReport {
  createdAt: string;
  id: string;
  mobile: string;
  role: string;
  username: string;
}

export interface SignUpsReportsResponse {
  success: boolean;
  message: string;
  signups: SignUpsReport[];
  pagination: Pagination;
}

export interface IdleUserReport {
  id: string;
  last_deposit_amount: string;
  last_deposit_date: string | null;
  mobile: string;
  totalDeposits: string;
  username: string;
  uplineDetails: RoleMap;
}

export interface IdleUserReportResponse {
  success: boolean;
  message: string;
  idleUsers: IdleUserReport[];
  pagination: Pagination;
}

export type Filters = {
  search: string;
  category?: string;
  status: string;
};

//risk management
export interface UserExposure {
  id: string;
  username: string;
  total_exposure: string;
}

interface Selection {
  selectionId: string;
  selectionName: string;
  exposure: number;
}

export interface PriceSize {
  price: number;
  size: number;
}

//risk management
export interface UserExposure {
  id: string;
  username: string;
  total_exposure: string;
}

export interface EventMarketExposure {
  eventId: number;
  eventName: string;
  market?: string;
  markets: MarketExposure[];
  selection?: DownlineSelection[];
}

interface MarketExposure {
  marketId: number | null;
  marketExternalId: string;
  marketType: string;
  marketName: string;
  selections: Selection[];
}

interface Selection {
  selectionId: string;
  selectionName: string;
  exposure: number;
}

export interface PriceSize {
  price: number;
  size: number;
}

//risk management
export interface UserExposure {
  id: string;
  username: string;
  total_exposure: string;
}

export interface MarketSelection {
  selectionId: string;
  selectionName: string;
  exposure: number;
  uplinePl: number;
}

export interface EventMarketExposure {
  eventId: number;
  eventName: string;
  marketExternalId: string;
  marketId: string | null;
  marketName: string;
  marketType: 'PREMIUM' | 'STANDARD' | string;
  selections: MarketSelection[];
}

export interface Market {
  eventId?: string;
  inplay?: boolean;
  marketId?: string;
  marketName?: string;
  marketType?: string;
  marketStartTime?: string;
  status?: string;
  runners?: Runner[];
  maxBetAmount?: string | number;
  minBetAmount?: string | number;
  sessionMaxBetAmount?: string | number;
  sessionMinBetAmount?: string | number;
  [key: string]: any;
}

// Each odds entry (for back or lay)
export interface Odds {
  price?: number;
  size?: number;
  [key: string]: any;
}

// Each runner inside a market
export interface Runner {
  selectionId?: string | number;
  runnerId?: string | number;
  sortPriority?: number;
  runnerName?: string;
  status?: string;
  backPrice1?: number;
  backPrice2?: number;
  backPrice3?: number;
  backSize1?: number;
  backSize2?: number;
  backSize3?: number;
  layPrice1?: number;
  layPrice2?: number;
  layPrice3?: number;
  laySize1?: number;
  laySize2?: number;
  laySize3?: number;
  back: Odds[];
  lay: Odds[];
}

export interface FancyMarketItem {
  marketId: string;
  marketName: string;
  gameType: string;
  sortPriority: number;
  runners: Runner[];
  [key: string]: any;
}

export interface IExposureMarket {
  marketId: number;
  marketExternalId: string;
  selections: IExposureSelection[];
  [key: string]: any;
}
export interface Bet {
  id: string;
  userId: string;
  eventId: string;
  sport: string;
  marketId: string;
  marketName: string;
  marketType: 'NORMAL' | 'FANCY' | string;
  stake: string;
  odds: string;
  betOn: 'back' | 'lay' | string;
  selection: string;
  selectionId: string;
  placedAt: string;
  username: string;
  upline: string;
  uplineDetails: RoleMap;
}
export interface GetBetsResponse {
  success: boolean;
  message: string;
  bets: Bet[];
  pagination: Pagination;
}
export type ExposureResponse = IExposureMarket[];

export interface IExposureSelection {
  selectionId: string;
  exposure: number;
  [key: string]: any;
}

export interface IExposureQuery {
  eventId: string | number;
  marketExtenralId: string;
  userpath?: number;
}

export interface ScorecardResponse {
  liveTvUrl: string;
  scorecardUrl: string;
}
export interface ProfitLossItem {
  position: number;
  profit_or_loss: number;
}

export type ProfitLossResponse = ProfitLossItem[];

export interface ProfitLossQuery {
  eventId: number;
  selectionId: string;
  marketId?: string;
}
export type PaymentOption = {
  id: number;
  displayName: string;
  networkId: number;
};

export type CryptoNetwork = {
  id: number;
  paymentOptions: PaymentOption[];
};

export interface ProviderStatusResponse {
  success: boolean;
  message: string;
  provider: {
    name: string;
    status: 'Active' | 'Inactive';
  };
}
export interface ApproveRejectModalData {
  remark: string;
  transectionCode: string;
}
export interface ExportsParams {
  page: number;
  limit: number;
  exportFormat: string;
  status: string;
  search: string;
  fromDate?: string;
  toDate?: string;
}

export interface BetReportItem {
  id: string;
  attachment: string | undefined;
  status: string;
  type: string;
  format: string;
  createdAt: string;
  name: string;
}

export interface BetReportsResponse {
  data: BetReportItem[];
  pagination: Pagination;
}

export interface ExportResponse {
  exportId: string;
  message: string;
  status: 'Pending' | 'Completed' | 'Failed';
  success: boolean;
}
export interface ConversionRateResponse {
  conversionrate: {
    id: number;
    mappedTo: string;
    text: string;
    description: string;
    type: string;
    context: string;
    default: number;
    selection: string;
  };
}
export interface CryptoPaymentOption {
  id: number;
  name: string;
  displayName: string;
  logo: string;
  symbol: string;
  ticker: string;
  decimals: number;
  cmcId: number;
  minTxnValue: string; // bigint string from backend
  estNetworkFee: string | null;
  usdRate: string;
  createdAt: string;
  updatedAt: string;
  networkId: number;
}
export type CryptoNetworkType = 'Bsc' | 'Tron' | 'Eth';

export interface CryptoNetworks {
  id: number;
  name: string;
  nativeCoinSymbol: string;
  nativeCoinDecimals: number;
  nativeCoinCmcId: number;
  nativeCoinUsdRate: string | null;
  coinType: number;
  type: CryptoNetworkType;
  syncedTillBlock: number | null;
  rpcUrl: string | null;
  createdAt: string;
  updatedAt: string;
  paymentOptions: CryptoPaymentOption[];
}
export type StateData = {
  eventId: number;
  marketExternalId?: string;
  market: string;
};
export type UserBetsModalProps = {
  stateData: StateData;
};
export interface UplineUser {
  id: string;
  path: string;
  username: string;
  role: 'OWNER' | 'ADMIN' | 'USER' | string;
}
export interface DownlineUser {
  directPath: string;
  username: string;
  role: string;
  selections: DownlineSelection[];
  userId: string;
}

export interface DownlineSelection {
  selectionId: string;
  selectionName: string;
  exposure: number;
  uplinePl: number;
  sortPriority?: string;
}

export interface UserwiseExposureResponse {
  success: boolean;
  message: string;
  downlines: DownlineUser[];
  uplines: UplineUser[];
  pagination: Pagination;
}
export interface Upi {
  id: string;
  userId: string | null;
  adminId: string;
  name: string | null;
  upiId: string;
  number: string | null;
  qrCode: string;
  status: 'Active' | 'Inactive';
  type: string;
  minAmount: string;
  maxAmount: string;
  deletedAt: string | null;
  createdAt: string; // ISO date string
  updatedAt: string; // ISO date string
}
export interface UpiAccountsResponse {
  status: boolean;
  message: string;
  upi: Upi[];
  pagination: Pagination;
}
export interface BankAccount {
  id: string;
  userId: string | null;
  adminId: string;
  accountNumber: string;
  ifsc: string;
  accountHolder: string;
  accountType: 'Savings' | 'Current';
  status: 'Active' | 'Inactive';
  bankName: string;
  selectType: string;
  minDepositAmount: string;
  maxDepositAmount: string;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
}
export interface BankAccountsResponse {
  status: boolean;
  message: string;
  banks: BankAccount[];
  pagination: Pagination;
}

export interface Upi {
  id: string;
  userId: string | null;
  adminId: string;
  name: string | null;
  upiId: string;
  number: string | null;
  qrCode: string;
  status: 'Active' | 'Inactive';
  type: string;
  minAmount: string;
  maxAmount: string;
  deletedAt: string | null;
  createdAt: string; // ISO date string
  updatedAt: string; // ISO date string
}

export interface UpiAddPayload {
  type: string;
  upiId: string;
  qrCode: string;
  minAmount: number;
  maxAmount: number;
}

export interface LoginAsTokenResponse {
  code: string;
}

export interface VerifyLoginTokenResponse {
  success: boolean;
  accessToken: string;
  type: string;
}
