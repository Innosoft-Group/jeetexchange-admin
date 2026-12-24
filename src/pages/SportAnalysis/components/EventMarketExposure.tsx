import LoaderSpinner from '@/components/ui/LoaderSpinner';
import { useGetPendingBetsByEventQuery } from '../api/sportAnalysisApi';
import MarketExposureTable from './MarketExposureTable';

interface EventMarketExposureProps {
  eventId: number;
  canExpand: boolean;
}

const EventMarketExposure = ({ eventId, canExpand }: EventMarketExposureProps) => {
  const { data, isLoading } = useGetPendingBetsByEventQuery({ eventId });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-4">
        <LoaderSpinner />
      </div>
    );
  }

  return <MarketExposureTable markets={data?.markets ?? []} canExpand={canExpand} />;
};

export default EventMarketExposure;
