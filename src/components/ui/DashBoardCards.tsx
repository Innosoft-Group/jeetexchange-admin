import React from 'react';
interface StatsCardProps {
  title: string;
  value: string | number;
  subText?: string;
  icon: string;
  bg: string;
  border: string;
  shadow: string;
  textColor: string;
  showCurrencyIcon?: boolean;
  CurrencyIcon?: React.ComponentType;
}
const DashBoardCards: React.FC<StatsCardProps> = ({
  title,
  value,
  subText,
  icon,
  bg,
  border,
  shadow,
  textColor,
  showCurrencyIcon = false,
  CurrencyIcon,
}) => {
  return (
    <div className={`p-4 rounded-xl flex flex-col gap-2 border ${border} ${bg} ${textColor}`}>
      <div
        className={`bg-white w-fit p-2 ${border} border rounded-full`}
        style={{ boxShadow: shadow }}
      >
        <img src={icon} alt={title} />
      </div>

      <p className="font-medium">{title}</p>

      <h2 className="text-2xl font-bold flex gap-2 items-center">
        {showCurrencyIcon && CurrencyIcon && <CurrencyIcon />}
        {value}
      </h2>

      {subText && <p className="text-sm mt-1 flex gap-1 items-center">{subText}</p>}
    </div>
  );
};

export default DashBoardCards;
