import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Runner } from '../../types';
import { valueFormatter } from '@/utils';
import { ladderDepthClass } from '../../components/oddsLadder';
import MarketHeaderActions from '../../components/MarketHeaderActions';
import InnerMarketRow from './InnerMarketRow';

export interface NormalMarket {
  marketId?: string;
  marketName?: string;
  marketStatus?: string;
  min?: number | string | null;
  max?: number | string | null;
  betCount?: number;
  runners: Runner[];
}

interface MarketPanelProps {
  eventId: number;
  market: NormalMarket;
}

const MarketPanel = ({ eventId, market }: MarketPanelProps) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const runners = market.runners ?? [];

  return (
    <div>
      <div
        style={{ background: 'linear-gradient(#fec733, #fbac40)' }}
        className="flex h-[30px] items-center justify-between gap-2 px-2"
      >
        <span className="min-w-0 truncate text-[12px] font-bold uppercase text-black md:text-[14px]">
          {market.marketName}
        </span>
        <div className="flex shrink-0 items-center gap-2">
          <MarketHeaderActions
            eventId={eventId}
            marketId={market.marketId}
            marketName={market.marketName}
            betCount={market.betCount}
          />
          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            aria-label={isExpanded ? 'Collapse market' : 'Expand market'}
            className="text-black"
          >
            <ChevronDown
              size={16}
              className={`transition-transform duration-200 ${isExpanded ? '' : '-rotate-90'}`}
            />
          </button>
        </div>
      </div>

      {isExpanded && (
        <>
          <div className="flex items-center justify-between border-b border-[#D9D9D9] bg-white px-2 py-1">
            <div className="flex flex-wrap gap-x-2 text-[10px] font-bold text-black/50">
              <span>Min: {market.min ? valueFormatter.format(Number(market.min)) : '-'}</span>
              <span>Max: {market.max ? valueFormatter.format(Number(market.max)) : '-'}</span>
            </div>
            <div className="flex items-center gap-0.5">
              {[0, 1, 2].map((i) => (
                <span
                  key={`back-label-${i}`}
                  className={`w-[65px] rounded-t-[5px] text-center text-[10px] font-medium ${ladderDepthClass(3 - i)}`}
                  style={i === 2 ? { backgroundColor: '#72BBEF' } : undefined}
                >
                  {i === 2 ? 'Back' : ''}
                </span>
              ))}
              {[0, 1, 2].map((i) => (
                <span
                  key={`lay-label-${i}`}
                  className={`w-[65px] rounded-t-[5px] text-center text-[10px] font-medium ${ladderDepthClass(i + 1)}`}
                  style={i === 0 ? { backgroundColor: '#FAA9BA' } : undefined}
                >
                  {i === 0 ? 'Lay' : ''}
                </span>
              ))}
            </div>
          </div>

          {runners.map((runner, idx) => (
            <InnerMarketRow
              key={runner.selectionId ?? idx}
              runner={runner}
              marketStatus={market.marketStatus}
            />
          ))}
        </>
      )}
    </div>
  );
};

export default MarketPanel;
