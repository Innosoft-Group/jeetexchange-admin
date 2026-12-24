// Fixtures (/fixture)
export type FixtureStatus = 'Active' | 'Inactive' | 'Closed';

export interface FixtureItem {
  id: string;
  competitionId: number;
  externalId: string;
  name: string;
  sport: string;
  startTime: string;
  status: string;
  inplay: boolean;
  isFancy?: boolean;
  isBookmaker?: boolean;
  isPremiumFancy?: boolean;
  isMatchOdds?: boolean;
  competition?: { id?: number; name?: string } | null;
}

export interface FixtureResponse {
  success: boolean;
  message: string;
  fixture: FixtureItem[];
}

export interface FixtureBadge {
  key: string;
  src: string;
  title: string;
  cls?: string;
}
