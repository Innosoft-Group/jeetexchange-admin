import { reactIcons } from '@/utils/icons';
type EventMediaFrameProps = {
  type: 'scorecard' | 'livetv';
  url?: string;
  iframeHeight?: number;
  onToggleHeight?: () => void;
  iframeRef?: React.RefObject<HTMLIFrameElement>;
};

const EventMediaFrame = ({
  type,
  url,
  iframeHeight = 140,
  onToggleHeight,
  iframeRef,
}: EventMediaFrameProps) => {
  if (!url) return null;

  // Scorecard Layout
  if (type === 'scorecard') {
    return (
      <div className="top-1 max-lg:hidden rounded-md mb-2">
        <div
          className="relative bg-[#322f32] overflow-hidden"
          style={{
            height: `${iframeHeight}px`,
            transition: 'height 300ms ease',
          }}
        >
          <iframe
            ref={iframeRef}
            src={url}
            title="Scorecard"
            className="w-full h-full"
            sandbox="allow-scripts allow-same-origin allow-popups"
          />

          <div className="bg-[#322f32] w-full absolute bottom-0 flex justify-center">
            <button onClick={onToggleHeight}>
              <reactIcons.downarrow className="text-textcolor" />
            </button>
          </div>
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
