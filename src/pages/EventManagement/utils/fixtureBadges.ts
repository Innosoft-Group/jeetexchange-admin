import { FixtureBadge, FixtureItem } from '../types';

// Market / feature badges shown under a fixture name
export const getFixtureBadges = (f: FixtureItem): FixtureBadge[] => {
  const sport = f.sport?.toLowerCase();
  const badges: FixtureBadge[] = [];
  if (f.inplay)
    badges.push({ key: 'live', src: '/images/badges/live.gif', title: 'Live', cls: 'w-[28px]' });
  if (f.isFancy) badges.push({ key: 'fancy', src: '/images/badges/fancy.png', title: 'Fancy' });
  if (f.isBookmaker)
    badges.push({ key: 'bm', src: '/images/badges/bookmaker.png', title: 'Bookmaker' });
  if (f.isPremiumFancy)
    badges.push({ key: 'pf', src: '/images/badges/premium.png', title: 'Premium Fancy' });
  if (f.isMatchOdds)
    badges.push({ key: 'mo', src: '/images/badges/matchOdds.png', title: 'Match Odds' });
  if (f.name?.toLowerCase().includes('srl') && ['cricket', 'soccer', 'tennis'].includes(sport))
    badges.push({
      key: 'esport',
      src: '/images/badges/e-sports/e-sport.png',
      title: 'E-Sport',
      cls: 'w-auto h-4 rounded-[2px]',
    });
  return badges;
};
