import { ReactNode } from 'react';
import { useSlidingHighlight } from '@/hooks/useSlidingHighlight';

export interface TabWithCountItem {
  id?: string | number;
  label: string;
  icon?: ReactNode;
  img?: string;
}

interface TabsWithCountProps<T> {
  tabs: TabWithCountItem[];
  activeTab: T;
  onTabChange: (id: T) => void;
  counts?: Record<string, number>;
  showIcons?: boolean;
  className?: string;
  ActivetabClassName?: string;
  InActivetabClassName?: string;
}

export function TabsWithCount<T extends string | number>({
  tabs,
  activeTab,
  onTabChange,
  counts = {},
  showIcons = false,
  className = 'flex gap-1 bg-green3 rounded-xl p-1 w-fit',
  ActivetabClassName = '',
  InActivetabClassName = '',
}: TabsWithCountProps<T>) {
  const { containerRef, highlightRef } = useSlidingHighlight(activeTab);
  // The sliding highlight carries the background, so the button keeps only the other classes
  const activeTextClass = ActivetabClassName.split(' ')
    .filter((name) => !/^!?bg-/.test(name))
    .join(' ');

  return (
    <div className="overflow-x-auto scrollbar-hide w-full">
      <div ref={containerRef} className={`${className} min-w-full sm:min-w-max flex-nowrap`}>
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          const count = tab.id != null ? (counts[tab.id] ?? 0) : 0;

          return (
            <button
              type="button"
              key={tab.id}
              onClick={() => onTabChange(tab.id as T)}
              className={`
                px-3 sm:px-4 py-2 text-xs sm:text-sm
                flex items-center justify-center gap-2
                transition-all capitalize whitespace-nowrap
                flex-shrink-0 flex-1 sm:flex-initial
                ${
                  isActive
                    ? `relative z-10 isolate rounded-lg font-semibold text-white ${activeTextClass}`
                    : `rounded-lg text-gray-700 bg-light border border-black ${InActivetabClassName}`
                }
              `}
            >
              {isActive && (
                <span
                  ref={highlightRef}
                  aria-hidden
                  className={`absolute inset-0 -z-10 rounded-lg bg-btn-gradient shadow-md ${ActivetabClassName}`}
                />
              )}
              {showIcons && tab.icon && (
                <span className="inline-flex items-center">{tab.icon}</span>
              )}
              {showIcons && tab.img && <img src={tab.img} alt="" />}
              {tab.label}
              {count > 0 && (
                <span
                  className={`flex-center min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-semibold ${
                    isActive ? 'bg-white text-brown' : 'bg-red-600 text-white'
                  }`}
                >
                  {count > 99 ? '99+' : count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
