import { useCallback, useState } from 'react';
import EventMediaFrame from '@/components/common/EventMediaFrame';
import { useGetAnalysisScoreCardQuery } from '../../api/sportAnalysisApi';

interface LiveScoreSectionProps {
  eventId: number;
  inplay?: boolean;
}

// Mirrors rsplay-user's GameDetails scorecard switch: the rich ball-by-ball
// card for Cricket (raw-scorecard), falling back to the generic score/live-tv
// iframe (events/scorecard) every other sport uses. Which one applies is
// decided from the data itself, not a sport flag, so this also works for a
// direct link/refresh where the caller never passed the sport along.
const LiveScoreSection = ({ eventId, inplay }: LiveScoreSectionProps) => {
  const [iframeHeight, setIframeHeight] = useState(140);
  const toggleIframeHeight = useCallback(() => {
    setIframeHeight((prev) => (prev === 140 ? 400 : 140));
  }, []);

  // RTK Query dedupes this against the identical call inside
  // CustomLiveScoreCard, so this doesn't cost an extra request.

  const { data: scoreCardData } = useGetAnalysisScoreCardQuery({ eventId }, { skip: !eventId });

  if (!inplay || !scoreCardData?.scorecardUrl) return null;

  return (
    <div className="overflow-hidden rounded-lg border border-green3">
      <EventMediaFrame
        type="scorecard"
        url={scoreCardData.scorecardUrl}
        iframeHeight={iframeHeight}
        onToggleHeight={toggleIframeHeight}
      />
    </div>
  );
};

export default LiveScoreSection;
