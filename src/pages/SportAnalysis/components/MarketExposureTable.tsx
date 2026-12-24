import { useState } from 'react';
import { MarketExposureDetail } from '../types';
import ExposureRow from './ExposureRow';
import SelectionBreakdown from './SelectionBreakdown';
import ToggleButton from './ToggleButton';

interface MarketExposureTableProps {
  markets: MarketExposureDetail[];
  canExpand: boolean;
}

const MarketExposureTable = ({ markets, canExpand }: MarketExposureTableProps) => {
  const [openNames, setOpenNames] = useState<Set<string>>(new Set());

  const toggle = (key: string) => {
    setOpenNames((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  if (!markets.length) {
    return (
      <div className="pl-7 sm:pl-11 py-1.5 text-xs text-grayish-blue">No markets available.</div>
    );
  }

  return (
    <div>
      {markets.map((market, index) => {
        const key = `${market.marketName}-${index}`;
        const isOpen = canExpand && openNames.has(key);

        return (
          <div key={key} className="border-b border-green3/25 last:border-b-0">
            <ExposureRow
              borderClass="border-green3/20"
              indentClass="pl-7 sm:pl-11"
              weightClass="font-medium"
              name={<span className="text-xs font-normal text-textcolor">{market.marketName}</span>}
              count={market.bets}
              betAmount={market.amount}
              exposure={market.exposure}
              maxProfit={market.maxProfit}
              action={
                canExpand ? <ToggleButton isOpen={isOpen} onClick={() => toggle(key)} /> : null
              }
            />

            {isOpen && (
              <div className="border-t border-green3/20 pl-3 sm:pl-11 pr-2 py-2 bg-white">
                <SelectionBreakdown market={market} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default MarketExposureTable;
