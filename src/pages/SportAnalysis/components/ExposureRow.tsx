import { ReactNode } from 'react';
import { EXPOSURE_GRID_COLS, formatAmount, getAmountClass } from '../utils';

interface ExposureRowProps {
  name: ReactNode;
  count: number;
  betAmount?: number;
  exposure: number;
  maxProfit: number;
  // Toggle (or nothing) rendered in the trailing column.
  action?: ReactNode;
  // Left padding for the name cell, used to indent nested levels.
  indentClass: string;
  // Border colour shared by every cell divider in the row.
  borderClass: string;
  cellPadClass?: string;
  weightClass?: string;
  className?: string;
}

// One League / Event / Market row. From `sm` up it's a single line of
// aligned columns matching the table header; below that the header is
// hidden, so the numbers drop into a labelled 4-up strip under the name.
const ExposureRow = ({
  name,
  count,
  betAmount,
  exposure,
  maxProfit,
  action,
  indentClass,
  borderClass,
  cellPadClass = 'py-1.5',
  weightClass = 'font-semibold',
  className = '',
}: ExposureRowProps) => {
  const stats = [
    {
      label: 'Count',
      value: count,
      className: `sm:text-center font-normal text-grayish-blue`,
    },
    {
      label: 'Bet Amt',
      value: formatAmount(betAmount),
      className: `sm:text-right ${weightClass} text-textcolor`,
    },
    {
      label: 'Exposure',
      value: formatAmount(exposure),
      className: `sm:text-right ${weightClass} ${getAmountClass(exposure)}`,
    },
    {
      label: 'Max Profit',
      value: formatAmount(maxProfit),
      className: `sm:text-right ${weightClass} ${getAmountClass(maxProfit)}`,
    },
  ];

  return (
    <div className={`grid grid-cols-[minmax(0,1fr)_44px] ${EXPOSURE_GRID_COLS} ${className}`}>
      <div
        className={`min-w-0 truncate ${action ? '' : 'col-span-2 sm:col-span-1'} ${borderClass} sm:border-r ${indentClass} pr-3 ${cellPadClass}`}
      >
        {name}
      </div>

      <div
        className={`order-last col-span-2 grid grid-cols-4 border-t ${borderClass} sm:order-none sm:contents`}
      >
        {stats.map((stat) => (
          <div
            key={stat.label}
            className={`min-w-0 border-r ${borderClass} px-2 ${cellPadClass} text-xs tabular-nums last:border-r-0 sm:last:border-r ${stat.className}`}
          >
            <span className="block truncate text-[9px] font-medium uppercase tracking-wide text-grayish-blue sm:hidden">
              {stat.label}
            </span>
            <span className="block truncate">{stat.value}</span>
          </div>
        ))}
      </div>

      <div
        className={`${action ? 'flex' : 'hidden sm:flex'} items-center justify-center px-1 ${cellPadClass}`}
      >
        {action}
      </div>
    </div>
  );
};

export default ExposureRow;
