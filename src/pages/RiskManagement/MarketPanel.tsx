import React from 'react';
import { Market, Runner } from '@/types';
import InnerMarketRow from './InnerMarketRow';
import { reactIcons } from '@/utils/icons';

type Variation = 'primary' | 'secondary';
export type MarketType = 'NORMAL' | 'FANCY' | 'PREMIUM';

interface MarketPanelProps {
  eventName?: string;
  marketName?: string;
  marketData: Market;
  runnersData: Runner[];
  type?: 'inner' | 'outer';
  min?: number | string | null;
  max?: number | string | null;
  variation?: Variation;
  oddsClassName?: string;
  marketCategory: MarketType;
  defaultExpanded?: boolean;
  eventId?: number;
  marketExternalId?: string;
}

const MarketPanel: React.FC<MarketPanelProps> = ({
  marketName,
  marketData,
  runnersData,
  oddsClassName,
  marketCategory,
  eventId,
  marketExternalId,
}) => {
  return (
    <div className="rounded-lg">
      <div className="bg-market-gradient rounded-[16px]">
        <div className="flex justify-between items-center py-2 border border-white border-b-0 rounded-[20px] px-2 bg-login-gradient">
          <div className="flex gap-2 items-center ">
            <div className="p-2 rounded-full bg-[#7F7F80]">
              <reactIcons.pin className="size-3" />
            </div>
            <div className="text-xs font-semibold uppercase text-white">{marketName} </div>
          </div>
        </div>
      </div>
      {/* Runners Data */}
      {runnersData.map((runner: Runner, idx: number) => (
        <InnerMarketRow
          key={runner.selectionId || idx}
          runnersData={runner}
          oddsClassName={oddsClassName}
          marketData={marketData}
          marketCategory={marketCategory}
          eventId={eventId}
          marketExternalId={marketExternalId}
        />
      ))}
    </div>
  );
};

export default React.memo(MarketPanel, (prev, next) => {
  return (
    prev.marketData.marketId === next.marketData.marketId &&
    prev.marketCategory === next.marketCategory &&
    prev.min === next.min &&
    prev.max === next.max &&
    prev.runnersData === next.runnersData
  );
});
