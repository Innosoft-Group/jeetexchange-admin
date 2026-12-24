// Shared column layout so League / Event / Market rows keep their
// Count / Exposure / Max Profit / Toggle columns aligned vertically. Applied
// from `sm` up; below that ExposureRow stacks the numbers under the name.
export const EXPOSURE_GRID_COLS = 'sm:grid-cols-[minmax(0,1fr)_76px_92px_92px_92px_44px]';

export function formatAmount(value: number | string | undefined, decimals: number = 2): string {
  const safeNumber = Number(value) || 0;

  return safeNumber.toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  });
}

export function getAmountClass(value: number): string {
  if (value > 0) return 'text-green2';
  if (value < 0) return 'text-red-500';
  return 'text-textcolor';
}

export function sumExposureTotals(
  items: { totalBetAmount?: number; exposure: number; maxProfit: number }[] = []
) {
  return items.reduce<{ totalBetAmount: number; exposure: number; maxProfit: number }>(
    (acc, item) => {
      acc.totalBetAmount += item.totalBetAmount ?? 0;
      acc.exposure += item.exposure ?? 0;
      acc.maxProfit += item.maxProfit ?? 0;
      return acc;
    },
    { totalBetAmount: 0, exposure: 0, maxProfit: 0 }
  );
}
