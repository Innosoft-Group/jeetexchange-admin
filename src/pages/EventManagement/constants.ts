export const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

export const CHECKBOX_CLASS =
  "w-5 h-5 appearance-none border rounded cursor-pointer checked:bg-green2 checked:border-green-600 focus:ring-2 focus:ring-green2 focus:outline-none transition-all relative checked:after:content-['✓'] checked:after:text-white checked:after:text-sm checked:after:absolute checked:after:left-1/2 checked:after:top-1/2 checked:after:-translate-x-1/2 checked:after:-translate-y-1/2 checked:after:font-bold disabled:cursor-not-allowed";

// Fixtures
export const FIXTURE_SPORT_OPTIONS = ['Cricket' /* , 'Soccer', 'Tennis' */];

// Statuses shown in the Status filter dropdown
export const FIXTURE_STATUS_VALUES = ['Active', 'Inactive'];

export const FIXTURE_STATUS_OPTIONS = ['All', ...FIXTURE_STATUS_VALUES];

// Sent as GET /fixture?status= when "All" is selected (comma separated)
export const FIXTURE_ALL_STATUSES = ['Active', 'Inactive', 'Upcoming', 'Live', 'Open'];

export const FIXTURE_STATUS_BADGE: Record<string, { pill: string; dot: string }> = {
  active: { pill: 'text-dark-green bg-light', dot: 'bg-dark-green' },
  inactive: { pill: 'bg-red-300 text-red-600', dot: 'bg-red-500' },
  upcoming: { pill: 'text-[#837800] bg-[#FEF9C3]', dot: 'bg-yellow-500' },
  live: { pill: 'text-dark-green bg-light', dot: 'bg-dark-green animate-pulse' },
  open: { pill: 'text-blue-700 bg-blue-100', dot: 'bg-blue-500' },
  suspended: { pill: 'text-brown bg-[#FFEBCC]', dot: 'bg-orange-500' },
  closed: { pill: 'bg-gray-200 text-gray-600', dot: 'bg-gray-500' },
};

export const FIXTURE_STATUS_BADGE_FALLBACK = {
  pill: 'bg-gray-200 text-gray-600',
  dot: 'bg-gray-500',
};
