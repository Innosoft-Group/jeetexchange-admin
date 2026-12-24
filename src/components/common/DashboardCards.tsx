import { cn, getProfitLossClass } from '@/utils';
import React from 'react';

type Stat = {
  label: string;
  value: string | number;
};

type StatCardProps = {
  title: string;
  icon?: React.ReactNode;
  stats: Stat[];
  filterComponent?: React.ReactNode;
  css: string;
};

export function StatCard({ title, icon, stats, filterComponent, css }: StatCardProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3 mb-4 w-full">
        {/* Left Section */}
        <div className="flex items-center gap-2">
          {icon && <div className="bg-[#072C50] rounded-md">{icon}</div>}
          <h2 className="font-semibold text-sm md:text-lg mt-1">{title}</h2>
        </div>

        {/* Right Section (Filters) */}
        {filterComponent && <div className="flex items-center gap-2">{filterComponent}</div>}
      </div>

      <div className={`divide-y divide-gray-100 border border-gray-100 rounded-lg overflow-auto ${css}`}>
        {stats?.map(({ label, value }, i) => (
          <div key={i} className="flex justify-between py-2 md:py-3 text-sm px-2 md:px-4">
            <span className="font-mediums text-xs md:text-sm ">{label}</span>
            <span
              className={cn(
                getProfitLossClass(Number(String(value).replace(/,/g, ''))),
                'border-green rounded px-2 py-0.5 text-xs md:text-sm text-right'
              )}
            >
              {value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
