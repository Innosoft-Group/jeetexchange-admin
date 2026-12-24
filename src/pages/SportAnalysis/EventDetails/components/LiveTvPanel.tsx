import { useState } from 'react';
import { useGetAnalysisScoreCardQuery } from '../../api/sportAnalysisApi';

interface LiveTvPanelProps {
  eventId: number;
}

// Same "Live Tv" rail rsplay-user shows in its right-hand betting
// container, minus the betting bits — just the toggle + iframe.
const LiveTvPanel = ({ eventId }: LiveTvPanelProps) => {
  const [showTv, setShowTv] = useState(false);
  const { data } = useGetAnalysisScoreCardQuery({ eventId }, { skip: !eventId });

  if (!data?.liveTvUrl) return null;

  return (
    <div className="overflow-hidden rounded-md border border-green3">
      <div
        style={{ background: 'linear-gradient(#fec733, #fbac40)' }}
        className="flex h-[30px] items-center justify-between px-2 text-[14px] font-bold text-black"
      >
        <span>Live Tv</span>

        <button
          type="button"
          onClick={() => setShowTv((prev) => !prev)}
          aria-label={showTv ? 'Turn off live TV' : 'Turn on live TV'}
          className={`relative inline-flex h-5 w-10 items-center rounded-full transition-colors duration-300 ${
            showTv ? 'bg-green-500' : 'bg-black/40'
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-300 ${
              showTv ? 'translate-x-5' : 'translate-x-0.5'
            }`}
          />
        </button>
      </div>

      {showTv && (
        <div className="aspect-video bg-black">
          <iframe
            src={data.liveTvUrl}
            title="Live TV"
            className="h-full w-full"
            allow="autoplay; fullscreen"
            allowFullScreen
            sandbox="allow-scripts allow-same-origin allow-popups"
          />
        </div>
      )}
    </div>
  );
};

export default LiveTvPanel;
