import { SportKey, SportTabConfig } from './types';

export const SPORT_TABS: SportTabConfig[] = [
  { id: 'Cricket', label: 'Cricket' },
  // Only Cricket is live right now - re-enable when other sports launch
  // { id: 'Soccer', label: 'Soccer' },
  // { id: 'Tennis', label: 'Tennis' },
];

export const DEFAULT_SPORT_TAB: SportKey = 'Cricket';

export const SPORT_ANALYSIS_PERMISSION_MODULE = 'SportAnalysis';
