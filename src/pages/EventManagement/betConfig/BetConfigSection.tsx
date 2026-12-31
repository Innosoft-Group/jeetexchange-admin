import { ReactNode } from 'react';

interface BetConfigSectionProps {
  icon: ReactNode;
  title: string;
  hint: string;
  badge?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
}

const BetConfigSection = ({
  icon,
  title,
  hint,
  badge,
  action,
  children,
}: BetConfigSectionProps) => (
  <div className="pb-2 md:pb-4 border-b border-gray-300">
    <div className="rounded-xl bg-gray-50 p-2.5 md:p-4">
      <div className="flex flex-wrap items-start justify-between gap-2 mb-2 md:gap-3 md:mb-4">
        <div className="flex items-start gap-2 md:gap-3">
          <span className="shrink-0 flex items-center justify-center w-7 h-7 md:w-9 md:h-9 rounded-full bg-green3/15">
            {icon}
          </span>
          <div className="min-w-0">
            <div className="flex flex-nowrap md:flex-wrap items-center gap-1.5 md:gap-2">
              <h3 className="text-sm md:text-base font-semibold whitespace-nowrap">{title}</h3>
              {badge}
            </div>
            <p className="text-xs opacity-70">{hint}</p>
          </div>
        </div>
        {action}
      </div>
      {children}
    </div>
  </div>
);

export default BetConfigSection;
