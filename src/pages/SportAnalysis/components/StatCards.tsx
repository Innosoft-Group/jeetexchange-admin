import { Layers, TrendingDown, TrendingUp } from 'lucide-react';
import { formatAmount, getAmountClass } from '../utils';

interface StatCardsProps {
  totalEvents: number;
  totalExposure: number;
  totalMaxProfit: number;
}

const StatCards = ({ totalEvents, totalExposure, totalMaxProfit }: StatCardsProps) => {
  const cards = [
    {
      label: 'Open Events',
      value: totalEvents.toString(),
      icon: Layers,
      valueClass: 'text-textcolor',
    },
    {
      label: 'Worst Case Exposure',
      value: formatAmount(totalExposure),
      icon: TrendingDown,
      valueClass: getAmountClass(totalExposure),
    },
    {
      label: 'Best Case Profit',
      value: formatAmount(totalMaxProfit),
      icon: TrendingUp,
      valueClass: getAmountClass(totalMaxProfit),
    },
  ];

  return (
    <div className="grid grid-cols-1 xs:grid-cols-3 gap-2.5">
      {cards.map(({ label, value, icon: Icon, valueClass }) => (
        <div
          key={label}
          className="flex items-center gap-3 rounded-lg border border-green bg-white p-3 shadow-black-shadow2"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-green/15">
            <Icon size={18} className="text-green-shade" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-wide text-grayish-blue truncate">
              {label}
            </p>
            <p className={`text-base font-semibold truncate ${valueClass}`}>{value}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default StatCards;
