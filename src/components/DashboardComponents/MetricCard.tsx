import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

interface MetricCardProps {
  title: string;
  value: string;
  onClick?: () => void;
}

function MetricCard({ title, value, onClick }: MetricCardProps) {
  return (
    <Card
      className={` md:w-[220px] md:h-[130px] ${onClick ? 'cursor-pointer hover:shadow-md transition-shadow' : ''}`}
      onClick={onClick}
    >
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-xs sm:text-base font-normal text-dark-gray">{title}</CardTitle>
        {/* <reactIcons.eye size={28} className="text-black border-green rounded-md p-1" /> */}
      </CardHeader>
      <CardContent>
        <div className="text-sm sm:text-[22px] font-semibold pl-3 pb-3">{value}</div>
      </CardContent>
    </Card>
  );
}
export default MetricCard;
