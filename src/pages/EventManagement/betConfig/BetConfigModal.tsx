import { useState } from 'react';
import { EventItem } from '@/types';
import BetConfigForm from './BetConfigForm';
import { SPORT_MARKETS } from './constants';
import MarketTabs from './MarketTabs';
import { MarketType } from './types';

interface BetConfigModalProps {
  onCancel: () => void;
  event: EventItem;
}

const BetConfigModal = ({ onCancel, event }: BetConfigModalProps) => {
  const markets: MarketType[] = SPORT_MARKETS[event.sport] ?? ['NORMAL'];
  const [activeMarket, setActiveMarket] = useState<MarketType>(markets[0] ?? 'NORMAL');

  const eventId = Number(event.id);

  // Without an event id the API would save for the whole sport
  if (!Number.isInteger(eventId) || eventId <= 0)
    return <p className="py-6 text-center text-black">This event has no valid id.</p>;

  return (
    <div className="relative text-textcolor pb-6">
      <MarketTabs markets={markets} activeMarket={activeMarket} onChange={setActiveMarket} />

      <BetConfigForm
        key={activeMarket}
        sport={event.sport}
        marketType={activeMarket}
        eventId={eventId}
        onCancel={onCancel}
        onSuccess={onCancel}
      />
    </div>
  );
};

export default BetConfigModal;
