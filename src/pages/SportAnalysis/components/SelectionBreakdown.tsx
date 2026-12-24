import { MarketExposureDetail } from '../types';
import { formatAmount, getAmountClass } from '../utils';

interface SelectionBreakdownProps {
  market: MarketExposureDetail;
}

const SelectionBreakdown = ({ market }: SelectionBreakdownProps) => {
  const selections = market.selections ?? [];

  if (!selections.length) {
    return <div className="p-3 text-xs text-grayish-blue">No selection level data available.</div>;
  }

  return (
    <div className="rounded border border-green3/60 overflow-hidden">
      <div className="grid grid-cols-3 border-b border-green3/60 bg-green/10 text-[11px] font-semibold uppercase tracking-wide text-grayish-blue">
        <span className="border-r border-green3/30 px-3 py-1.5">Selection</span>
        <span className="border-r border-green3/30 px-2 py-1.5 text-right">Exposure</span>
        <span className="px-2 py-1.5 text-right">P/L</span>
      </div>
      {selections.map((selection, index) => (
        <div
          key={selection.selectionId}
          className={`grid grid-cols-3 items-center text-xs ${
            index !== 0 ? 'border-t border-green3/30' : ''
          }`}
        >
          <span className="truncate border-r border-green3/20 px-3 py-1.5">
            {selection.selectionName}
          </span>
          <span
            className={`border-r border-green3/20 px-2 py-1.5 text-right font-medium tabular-nums ${getAmountClass(
              selection.exposure
            )}`}
          >
            {formatAmount(selection.exposure)}
          </span>
          <span
            className={`px-2 py-1.5 text-right font-medium tabular-nums ${getAmountClass(
              selection.uplinePl
            )}`}
          >
            {formatAmount(selection.uplinePl)}
          </span>
        </div>
      ))}
    </div>
  );
};

export default SelectionBreakdown;
