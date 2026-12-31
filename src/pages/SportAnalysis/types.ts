import { Pagination, RoleMap } from '@/types';

export interface SportAnalysisSelection {
  selectionId: string;
  selectionName: string;
  exposure: number;
  uplinePl: number;
}

export interface SportAnalysisEvent {
  eventId: number;
  eventName: string;
  marketExternalId: string;
  marketId: string | null;
  marketName: string;
  marketType: 'PREMIUM' | 'STANDARD' | string;
  selections: SportAnalysisSelection[];
}

export type SportKey = 'Cricket' | 'Soccer' | 'Tennis';

export interface EventExposureSummary {
  eventId: number;
  eventName: string;
  totalBets: number;
  totalBetAmount: number;
  exposure: number;
  maxProfit: number;
}

export interface CompetitionExposure {
  competitionId: number;
  competitionName: string;
  events: EventExposureSummary[];
}

export interface SelectionExposureDetail {
  marketId: string | null;
  marketExternalId: string;
  selectionId: string;
  selectionName: string;
  sortPriority: number;
  exposure: number;
  uplinePl: number;
  profit: number;
  loss: number;
}

export interface MarketExposureDetail {
  marketName: string;
  bets: number;
  amount: number;
  exposure: number;
  maxProfit: number;
  maxLoss: number;
  selections: SelectionExposureDetail[];
}

export interface EventExposureDetail {
  eventId: number;
  eventName: string;
  totalBets: number;
  totalAmount: number;
  exposure: number;
  maxProfit: number;
  maxLoss: number;
  markets: MarketExposureDetail[];
}

export interface SportTabConfig {
  id: SportKey;
  label: string;
}

export interface SportAnalysisSummary {
  totalEvents: number;
  totalExposure: number;
  totalMaxProfit: number;
}

// ---------------------------------------------------------------------------
// Market / exposure / scorecard / bet types (copied from @/types so Sport
// Analysis stays self-contained if Risk Management is removed).
// ---------------------------------------------------------------------------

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

// P/L of an odd/even market for each possible result
export interface OddEvenExposure {
  odd?: number;
  even?: number;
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
  exposure?: number;
  oddEvenExposure?: OddEvenExposure;
  betCount?: number;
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

export interface RiskManagerSelectionExposure {
  marketId: number | null;
  marketExternalId: string;
  selectionId: string;
  selectionName: string;
  sortPriority: number | string;
  exposure: number;
  betCount: number;
  uplinePl: number;
}

export interface RiskManagerMarketExposure {
  marketId: number | null;
  marketExternalId: string;
  marketType: string;
  marketName: string;
  exposure: number;
  betCount: number;
  selections: RiskManagerSelectionExposure[];
}

export interface RiskManagerEventExposure {
  eventId: number;
  eventName: string;
  eventStartTime: string;
  markets: RiskManagerMarketExposure[];
}

export interface RiskManagerExposureResponse {
  success: boolean;
  message: string;
  events: RiskManagerEventExposure[];
}

export interface ScorecardResponse {
  liveTvUrl: string;
  scorecardUrl: string;
}

export interface LiveScorecardBatsman {
  player_id: number;
  name: string;
  img: string;
  strike_status: number;
  run: number;
  ball: number;
  fours: number;
  sixes: number;
  strike_rate: string;
}

export interface LiveScorecardBowler {
  player_id: number;
  name: string;
  img: string;
  run: number;
  maiden: number;
  over: string;
  wicket: number;
  economy: string;
}

export interface LiveScorecardInnings {
  score: string | number;
  wicket: string | number;
  ball: number;
  over: string;
  declare: number;
}

export interface LiveScorecardTeamScores {
  team_id: number;
  [inning: string]: LiveScorecardInnings | number;
}

export interface LiveScorecardOverSummary {
  over: number;
  balls: string[];
  runs: number;
}

export interface LiveScorecardData {
  match_id: number;
  series_id: number;
  match_type: string;
  toss: string;
  result: string;
  first_circle?: string;
  second_circle?: string;
  team_a_id: number;
  team_a: string;
  team_a_short: string;
  team_a_img: string;
  team_b_id: number;
  team_b: string;
  team_b_short: string;
  team_b_img: string;
  current_inning: string;
  batsman: LiveScorecardBatsman[];
  bolwer: LiveScorecardBowler;
  last_bolwer: LiveScorecardBowler;
  balling_team: string;
  batting_team: string;
  team_a_score: LiveScorecardTeamScores;
  team_a_scores: string;
  team_a_over: string;
  team_b_score: LiveScorecardTeamScores;
  team_b_scores: string;
  team_b_over: string;
  trail_lead: string;
  c_team_score: number;
  curr_rate: string;
  target: number;
  need_run_ball: string;
  rr_rate: string;
  last4overs: LiveScorecardOverSummary[];
  last36ball: string[];
}

export interface LiveScorecardResponse {
  success: boolean;
  message: string;
  scorecard: {
    status: boolean;
    msg: string;
    data: LiveScorecardData;
  };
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
export interface DownlineBetStatusUser {
  userId: string;
  username: string;
  isLocked: boolean;
  marketName: string | null;
  level: number;
}
export interface DownlineBetStatusResponse {
  users: DownlineBetStatusUser[];
  pagination: Pagination;
  totals: {
    totalUsers: number;
    totalLocked: number;
    totalUnlocked: number;
  };
}
