import { MARKET_TYPES } from './constants';

export type MarketType = (typeof MARKET_TYPES)[number];

// Dynamic bet config (/betconfig/dynamic)
export interface DynamicBetConfig {
  scope: 'SPORT' | 'EVENT';
  eventId: string | null;
  sport: string;
  marketType: string;
  overallExposure: string | null;
  betTiming: number | null;
  maxProfit: string | null;
  maxProfitPerBet: string | null;
  minOdd: string | null;
  maxOdd: string | null;
  stakeOverride: boolean;
  stakeSource: 'Admin' | 'Inherited' | 'API';
  offPlayMinStake: string | null;
  offPlayMaxStake: string | null;
  inPlayMinStake: string | null;
  inPlayMaxStake: string | null;
}

export interface DynamicBetConfigResponse {
  success: boolean;
  message: string;
  // null when nothing has been saved for this sport + market type yet
  data: DynamicBetConfig | null;
}

export interface BetConfigScope {
  sport: string;
  marketType: string;
  /** Omit for sport-wise (default) config */
  eventId?: number;
}

export interface DynamicBetConfigBody extends BetConfigScope {
  overallExposure: number;
  betTiming: number;
  maxProfit: number;
  maxProfitPerBet: number;
  minOdd: number;
  maxOdd: number;
  stakeOverride: boolean;
  offPlayMinStake: number;
  offPlayMaxStake: number;
  inPlayMinStake: number;
  inPlayMaxStake: number;
}
