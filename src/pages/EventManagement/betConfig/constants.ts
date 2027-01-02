import type { BetConfigFormValues } from './validationSchema';
import type { MarketType } from './types';

// Mirrors the server's MarketConfig enum
export const MARKET_TYPES = [
  'NORMAL',
  'SESSION',
  'FANCY',
  'BOOKMAKER',
  'TIEDMATCH',
  'SET',
  'OVERUNDER',
  'PREMIUM',
] as const;

export const MARKET_TYPE_LABELS: Record<MarketType, string> = {
  NORMAL: 'Match Odds',
  SESSION: 'Session',
  FANCY: 'Fancy',
  BOOKMAKER: 'Bookmaker',
  TIEDMATCH: 'Tied',
  SET: 'Set',
  OVERUNDER: 'Over/Under',
  PREMIUM: 'Premium',
};

export const SPORT_MARKETS: Record<string, MarketType[]> = {
  Cricket: ['NORMAL', 'SESSION', 'FANCY', 'BOOKMAKER', 'TIEDMATCH'],
  Soccer: ['NORMAL', 'OVERUNDER', 'PREMIUM'],
  Tennis: ['NORMAL', 'SET', 'PREMIUM'],
  HorseRacing: ['NORMAL'],
  Greyhound: ['NORMAL'],
};

// The server rejects a longer delay (the bet lock has to outlive it)
export const MAX_BET_DELAY_SECONDS = 30;

type BetConfigField = keyof BetConfigFormValues;

export const STAKE_FIELDS: BetConfigField[] = [
  'inPlayMinStake',
  'inPlayMaxStake',
  'offPlayMinStake',
  'offPlayMaxStake',
];

// Min/max pairs validated against each other: editing one re-validates its partner
export const MIN_MAX_PAIRS: Partial<Record<BetConfigField, BetConfigField>> = {
  inPlayMinStake: 'inPlayMaxStake',
  inPlayMaxStake: 'inPlayMinStake',
  offPlayMinStake: 'offPlayMaxStake',
  offPlayMaxStake: 'offPlayMinStake',
  minOdd: 'maxOdd',
  maxOdd: 'minOdd',
  maxProfit: 'maxProfitPerBet',
  maxProfitPerBet: 'maxProfit',
};

export const BET_CONFIG_FIELD_LABELS: Record<BetConfigField, string> = {
  inPlayMinStake: 'In-play Min Stake',
  inPlayMaxStake: 'In-play Max Stake',
  offPlayMinStake: 'Off-play Min Stake',
  offPlayMaxStake: 'Off-play Max Stake',
  minOdd: 'Min Odds',
  maxOdd: 'Max Odds',
  maxProfitPerBet: 'Max Profit per Bet',
  maxProfit: 'Max Profit per Market',
  overallExposure: 'Exposure Limit per Market',
  betTiming: 'Bet Delay (Seconds)',
};
