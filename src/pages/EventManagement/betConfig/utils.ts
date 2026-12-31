import { BetConfigFormValues } from './validationSchema';
import { BetConfigScope, DynamicBetConfig, DynamicBetConfigBody } from './types';

export const num = (v: unknown) => Number(v) || 0;

export const toBetConfigFormValues = (d: DynamicBetConfig): BetConfigFormValues => ({
  inPlayMinStake: num(d.inPlayMinStake),
  inPlayMaxStake: num(d.inPlayMaxStake),
  offPlayMinStake: num(d.offPlayMinStake),
  offPlayMaxStake: num(d.offPlayMaxStake),
  minOdd: num(d.minOdd),
  maxOdd: num(d.maxOdd),
  maxProfitPerBet: num(d.maxProfitPerBet),
  maxProfit: num(d.maxProfit),
  overallExposure: num(d.overallExposure),
  betTiming: num(d.betTiming),
});

export const toBetConfigScope = ({ sport, marketType, eventId }: BetConfigScope) => ({
  sport,
  marketType,
  ...(eventId ? { eventId } : {}),
});

export const buildBetConfigBody = (
  scope: BetConfigScope,
  values: BetConfigFormValues,
  stakeOverride: boolean
): DynamicBetConfigBody => ({
  ...toBetConfigScope(scope),
  overallExposure: num(values.overallExposure),
  betTiming: num(values.betTiming),
  maxProfit: num(values.maxProfit),
  maxProfitPerBet: num(values.maxProfitPerBet),
  minOdd: num(values.minOdd),
  maxOdd: num(values.maxOdd),
  stakeOverride,
  offPlayMinStake: num(values.offPlayMinStake),
  offPlayMaxStake: num(values.offPlayMaxStake),
  inPlayMinStake: num(values.inPlayMinStake),
  inPlayMaxStake: num(values.inPlayMaxStake),
});
