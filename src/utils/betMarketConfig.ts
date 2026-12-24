import { MarketType } from '@/utils/validation';

export const SPORT_MARKETS: Record<string, { key: MarketType; label: string }[]> = {
  Cricket: [
    { key: 'NORMAL', label: 'Match Odds' },
    { key: 'SESSION', label: 'Session' },
    { key: 'FANCY', label: 'Fancy' },
    { key: 'BOOKMAKER', label: 'Bookmaker' },
  ],
  Soccer: [
    { key: 'NORMAL', label: 'Match Odds' },
    { key: 'OVERUNDER', label: 'Over/Under' },
  ],
  Tennis: [
    { key: 'NORMAL', label: 'Match Odds' },
    { key: 'SET', label: 'Set' },
  ],
};

export const MARKET_RESPONSE_PREFIX: Record<MarketType, string> = {
  NORMAL: '',
  SESSION: 'session',
  FANCY: 'fancy',
  BOOKMAKER: 'bookmaker',
  SET: 'set',
  OVERUNDER: 'overunder',
};

export const RESPONSE_FIELD_SUFFIX = {
  minRate: 'MinRate',
  maxRate: 'MaxRate',
  inPlayMinStake: 'InPlayMinBetAmount',
  inPlayMaxStake: 'InPlayMaxBetAmount',
  offPlayMinStake: 'OffPlayMinBetAmount',
  offPlayMaxStake: 'OffPlayMaxBetAmount',
  maxProfit: 'PotentialProfit',
} as const;

export const MARKET_FIELDS: { name: keyof typeof RESPONSE_FIELD_SUFFIX; label: string }[] = [
  { name: 'minRate', label: 'Min Rate' },
  { name: 'maxRate', label: 'Max Rate' },
  { name: 'inPlayMinStake', label: 'Inplay Min Stake' },
  { name: 'inPlayMaxStake', label: 'Inplay Max Stake' },
  { name: 'offPlayMinStake', label: 'OffPlay Min Stake' },
  { name: 'offPlayMaxStake', label: 'OffPlay Max Stake' },
  { name: 'maxProfit', label: 'Max Profit' },
];

export const getResponseKey = (prefix: string, suffix: string) =>
  prefix ? `${prefix}${suffix}` : `${suffix.charAt(0).toLowerCase()}${suffix.slice(1)}`;

export const num = (v: number | string | undefined) => Number(v) || 0;
