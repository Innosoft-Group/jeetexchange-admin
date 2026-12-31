import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Tabs } from '@/components/ui/tab';
import { MARKET_TYPE_LABELS } from './constants';
import { MarketType } from './types';

interface MarketTabsProps {
  markets: MarketType[];
  activeMarket: MarketType;
  onChange: (market: MarketType) => void;
}

const arrowClass =
  'absolute top-1/2 -translate-y-1/2 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-white shadow-md border border-gray-200 text-black';

const MarketTabs = ({ markets, activeMarket, onChange }: MarketTabsProps) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ left: false, right: false });

  // Tabs owns the horizontal scroll, so track its scroller. An arrow shows only
  // in the direction where more tabs are hidden.
  const getScroller = () => wrapperRef.current?.firstElementChild as HTMLElement | null;

  useEffect(() => {
    const el = getScroller();
    if (!el) return;
    const update = () =>
      setEdge({
        left: el.scrollLeft > 1,
        right: el.scrollLeft + el.clientWidth < el.scrollWidth - 1,
      });
    update();
    el.addEventListener('scroll', update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => {
      el.removeEventListener('scroll', update);
      observer.disconnect();
    };
  }, [markets]);

  const scrollByDir = (dir: 1 | -1) =>
    getScroller()?.scrollBy({ left: dir * 120, behavior: 'smooth' });

  return (
    <div className="relative border-b border-gray-200">
      {edge.left && (
        <button
          type="button"
          aria-label="Scroll tabs left"
          onClick={() => scrollByDir(-1)}
          className={`${arrowClass} left-0`}
        >
          <ChevronLeft size={16} />
        </button>
      )}
      <div ref={wrapperRef} className="py-2">
        <Tabs
          tabs={markets.map((m) => ({ id: m, label: MARKET_TYPE_LABELS[m] }))}
          activeTab={activeMarket}
          onTabChange={(id) => onChange(id as MarketType)}
          variant="underline"
          className="flex gap-4"
          ActivetabClassName="rounded-t-lg bg-green3/30 !text-black !border-green3"
          InActivetabClassName="!text-black hover:!text-green3"
        />
      </div>
      {edge.right && (
        <button
          type="button"
          aria-label="Scroll tabs right"
          onClick={() => scrollByDir(1)}
          className={`${arrowClass} right-0`}
        >
          <ChevronRight size={16} />
        </button>
      )}
    </div>
  );
};

export default MarketTabs;
