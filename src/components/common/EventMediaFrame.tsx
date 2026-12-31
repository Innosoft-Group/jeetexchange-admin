import useScorecardAutoHeight from '@/hooks/useScorecardAutoHeight';
import { reactIcons } from '@/utils/icons';

type EventMediaFrameProps = {
  type: 'scorecard' | 'livetv';
  url?: string;
  iframeHeight?: number;
  onToggleHeight?: () => void;
};

const EventMediaFrame = ({
  type,
  url,
  iframeHeight = 140,
  onToggleHeight,
}: EventMediaFrameProps) => {
  const { iframeRef, contentHeight, handleLoad } = useScorecardAutoHeight();

  if (!url) return null;

  // Scorecard Layout
  if (type === 'scorecard') {
    return (
      <div className="top-1 max-lg:hidden rounded-md mb-2">
        <div
          className="relative bg-[#322f32] overflow-hidden"
          style={{
            height: `${contentHeight ?? iframeHeight}px`,
            transition: 'height 300ms ease',
          }}
        >
          <iframe
            ref={iframeRef}
            src={url}
            title="Scorecard"
            className="block w-full h-full border-0"
            sandbox="allow-scripts allow-same-origin allow-popups"
            referrerPolicy="no-referrer"
            onLoad={handleLoad}
          />

          {/* Fallback toggle: once the embed reports its height, it handles expand/collapse itself */}
          {contentHeight === null && (
            <div className="bg-[#322f32] w-full absolute bottom-0 flex justify-center">
              <button onClick={onToggleHeight}>
                <reactIcons.downarrow className="text-textcolor" />
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Live TV Layout
  return (
    <div className="rounded-md mb-2">
      <iframe
        src={url}
        title="Live TV"
        className="w-full aspect-video"
        allow="autoplay; fullscreen"
        sandbox="allow-scripts allow-same-origin allow-popups"
      />
    </div>
  );
};

export default EventMediaFrame;
