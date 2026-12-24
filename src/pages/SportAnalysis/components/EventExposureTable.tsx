import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { EventExposureSummary, SportKey } from '../types';
import EventMarketExposure from './EventMarketExposure';
import ExposureRow from './ExposureRow';
import ToggleButton from './ToggleButton';

interface EventExposureTableProps {
  events: EventExposureSummary[];
  canExpand: boolean;
  sport: SportKey;
}

const EventExposureTable = ({ events, canExpand, sport }: EventExposureTableProps) => {
  const navigate = useNavigate();
  const [openIds, setOpenIds] = useState<Set<number>>(new Set());

  const toggle = (eventId: number) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(eventId)) next.delete(eventId);
      else next.add(eventId);
      return next;
    });
  };

  if (!events.length) {
    return <div className="px-3 py-2 text-xs text-grayish-blue">No events available.</div>;
  }

  return (
    <div>
      {events.map((event) => {
        const isOpen = openIds.has(event.eventId);

        return (
          <div key={event.eventId} className="border-b border-green3/40 last:border-b-0">
            <ExposureRow
              borderClass="border-green3/30"
              indentClass="pl-5 sm:pl-7"
              name={
                canExpand ? (
                  <button
                    type="button"
                    onClick={() => {
                      navigate(`/sport-analysis/event/${event.eventId}`);
                    }}
                    className="max-w-full truncate text-left text-xs font-medium text-blue hover:underline"
                  >
                    {event.eventName}
                  </button>
                ) : (
                  <span className="text-xs font-semibold text-textcolor">{event.eventName}</span>
                )
              }
              count={event.totalBets}
              betAmount={event.totalBetAmount}
              exposure={event.exposure}
              maxProfit={event.maxProfit}
              action={<ToggleButton isOpen={isOpen} onClick={() => toggle(event.eventId)} />}
            />

            {isOpen && (
              <div className="bg-muted/20 border-t border-green3/30">
                <EventMarketExposure eventId={event.eventId} canExpand={canExpand} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default EventExposureTable;
