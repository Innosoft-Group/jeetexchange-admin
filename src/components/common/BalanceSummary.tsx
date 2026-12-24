import { Summary } from '@/types';
import { formatNumberWithCommas } from '@/utils';
import Text from '@/utils/responsiveText';

interface balanceProps {
  balanceSummary?: Summary | undefined;
}

const BalanceSummary = ({ balanceSummary }: balanceProps) => {
  const stats = [
    { label: 'Total Balance', value: formatNumberWithCommas(balanceSummary?.totalBalance) },
    { label: 'Total Avail. bal.', value: formatNumberWithCommas(balanceSummary?.availableBalance) },
    { label: 'Total Exposure', value: formatNumberWithCommas(balanceSummary?.exposure) },
    { label: 'Balance (Downline)', value: formatNumberWithCommas(balanceSummary?.downlineBalance) },
    { label: 'Total Users Balance', value: formatNumberWithCommas(balanceSummary?.playerBalance) },
  ];

  return (
    <div className="border border-green rounded-xl grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-3 p-2 sm:p-3 bg-light-green">
      {stats.map((item, index) => (
        <div
          key={index}
          className="border border-green bg-green/20 p-2 sm:p-3 rounded-xl flex flex-col justify-between min-h-[70px]"
        >
          {/* Label */}
          <Text min={12} max={16} className="text-sm font-semibold text-dark-gray2 truncate">
            {item.label}
          </Text>

          {/* Value */}
          <Text
            min={12}
            max={19}
            className={`font-semibold text-sm sm:text-base lg:text-lg ${
              item?.label === 'Total Exposure' ? 'text-red-500' : 'text-black'
            }`}
          >
            {item.value}
          </Text>
        </div>
      ))}
    </div>
  );
};
export default BalanceSummary;
