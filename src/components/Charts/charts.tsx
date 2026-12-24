import React from 'react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  ComposedChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  Bar,
  Line,
} from 'recharts';

/* -------------------- Device Pie Chart -------------------- */
type DeviceData = {
  name: string;
  value: number;
  color: string;
};

interface DevicePieChartProps {
  deviceData: DeviceData[];
}

export const DevicePieChart: React.FC<DevicePieChartProps> = ({ deviceData }) => {
  return (
    <div
      style={{
        position: 'relative',
        width: 200,
        height: 200,
        margin: 'auto',
      }}
    >
      <PieChart width={200} height={200}>
        <Pie
          data={deviceData}
          cx="50%"
          cy="50%"
          innerRadius="60%"
          outerRadius="80%"
          startAngle={90}
          endAngle={-270}
          dataKey="value"
          paddingAngle={4}
          stroke="none"
          isAnimationActive
          animationDuration={1200}
        >
          {deviceData.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.color} />
          ))}
        </Pie>
      </PieChart>

      {/* Center Percentage */}
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          fontSize: '18px',
          fontWeight: '600',
          color: '#000',
        }}
      >
        100%
      </div>

      {/* Legend */}
      <div className="flex justify-center gap-4 mt-5 text-sm font-medium">
        {deviceData.map((d, idx) => (
          <div key={idx} className="flex items-center gap-1 pt-2.5">
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                backgroundColor: d.color,
                display: 'inline-block',
              }}
            />
            <span className="whitespace-nowrap capitalize">{d.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

/* -------------------- Top User Chart -------------------- */

type TopUserData = {
  name: string;
  betsCount: number;
  userWinning: number;
};

type TopUserChartProps = {
  data: TopUserData[];
  height?: number;
};

export const TopUserChart: React.FC<TopUserChartProps> = ({ data, height = 320 }) => {
  return (
    <div className="">
      {/* Header */}
      {/* <div className="flex items-center gap-1 mb-4">
        <div className="bg-green-500 p-2 rounded-full">
          <User className="text-white w-7 h-7 bg-green p-1 rounded-lg" />
        </div>
        <h2 className="text-lg font-semibold text-gray-800">Top User</h2>
      </div> */}

      {/* Chart */}
      <ResponsiveContainer width="100%" height={height}>
        <ComposedChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#d1d5db" />
          <XAxis dataKey="name" tick={{ fill: '#374151' }} />
          <YAxis
            yAxisId="left"
            orientation="left"
            stroke="#14B8A6"
            tick={{ fill: '#14B8A6', fontSize: 12, fontWeight: 500 }}
            label={{
              value: 'Bets Count',
              angle: -90,
              position: 'insideLeft',
              fill: '#14B8A6',
            }}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            stroke="#4C9AFF"
            tick={{ fill: '#4C9AFF', fontSize: 12, fontWeight: 500 }}
            label={{
              value: 'User Winning',
              angle: 90,
              position: 'insideRight',
              fill: '#4C9AFF',
            }}
          />
          <Tooltip />
          <Legend
            verticalAlign="bottom"
            iconType="circle"
            formatter={(value) => (
              <span
                style={{
                  color: value === 'betsCount' ? '#14B8A6' : '#4C9AFF',
                  fontWeight: 500,
                  fontSize: '14px',
                }}
              >
                {value === 'betsCount' ? 'Bets Count' : 'User Winning'}
              </span>
            )}
          />

          <Bar
            yAxisId="left"
            dataKey="betsCount"
            fill="#14B8A6"
            barSize={40}
            radius={[6, 6, 0, 0]}
          />

          <Line
            yAxisId="right"
            type="monotone"
            dataKey="userWinning"
            stroke="#4C9AFF"
            strokeWidth={3}
            dot={{
              r: 6,
              fill: '#fff',
              stroke: '#4C9AFF',
              strokeWidth: 3,
            }}
            activeDot={{ r: 8 }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
};

// Top Category Chart

type CategoryData = {
  name: string;
  matches: number;
  betsCount: number;
  platformPL: number;
};

type TopCategoriesChartProps = {
  data: CategoryData[];
  height?: number;
};

const colorMap: Record<string, string> = {
  matches: '#FF6B6B',
  betsCount: '#4C9AFF',
  platformPLPositive: '#14B8A6',
  platformPLNegative: '#fc0000',
};

const nameMap: Record<string, string> = {
  matches: 'Matches',
  betsCount: 'Bets Count',
  platformPL: 'Platform PL',
};

const numberWithCommas = (x: number) => x.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');

export const TopCategoriesChart: React.FC<TopCategoriesChartProps> = ({ data, height = 300 }) => {
  const hasData = Array.isArray(data) && data.length > 0;

  return (
    <div className="bg-white rounded-lg shadow-sm">
      {/* Header */}
      {/* <div className="flex items-center gap-3 mb-4">
        <div className="bg-green-500 p-2 rounded-full">
          <LayoutGrid className="text-white w-6 h-6" />
        </div>
        <h2 className="text-lg font-semibold text-gray-900">Top Categories</h2>
      </div> */}

      {/* Chart or Empty state */}
      <div className="">
        {!hasData ? (
          <div className="flex items-center justify-center h-40 text-sm text-gray-500">
            No data available
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={height}>
            <ComposedChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e6f4ea" />
              <XAxis
                dataKey="name"
                tick={{ fill: '#14B8A6', fontWeight: 500 }}
                tickLine={false}
                axisLine={false}
                interval={0}
                angle={0}
                height={50}
                tickFormatter={(value) => {
                  // shorten long category names if needed
                  return typeof value === 'string' && value.length > 12
                    ? `${value.slice(0, 12)}…`
                    : value;
                }}
              />
              <YAxis
                stroke="#ff6b6b"
                tick={{ fill: '#6b7280', fontSize: 12 }}
                tickFormatter={(val) => numberWithCommas(Number(val))}
                label={{
                  value: 'Bets Count',
                  angle: -90,
                  position: 'insideLeft',
                  fill: '#6b7280',
                  style: { fontSize: 12 },
                }}
              />
              <Tooltip
                cursor={{ fill: 'rgba(0,0,0,0.04)' }}
                formatter={(value: any, name: string) => {
                  // Show friendly names in tooltip
                  const label = nameMap[name] ?? name;
                  if (typeof value === 'number') {
                    return [numberWithCommas(value), label];
                  }
                  return [value, label];
                }}
              />
              <Legend
                verticalAlign="bottom"
                align="center"
                iconType="circle"
                formatter={(value: any) => {
                  // value is the dataKey (e.g., 'matches', 'betsCount', 'platformPL')
                  const label = nameMap[value] ?? value;
                  const color =
                    value === 'matches'
                      ? colorMap.matches
                      : value === 'betsCount'
                        ? colorMap.betsCount
                        : colorMap.platformPLPositive;
                  return <span style={{ color, fontWeight: 500, fontSize: 14 }}>{label}</span>;
                }}
              />

              {/* Bars */}
              <Bar dataKey="matches" fill={colorMap.matches} barSize={24} radius={[6, 6, 0, 0]} />
              <Bar
                dataKey="betsCount"
                fill={colorMap.betsCount}
                barSize={24}
                radius={[6, 6, 0, 0]}
              />

              {/* platformPL: dynamic color per cell */}
              <Bar dataKey="platformPL" barSize={24} radius={[6, 6, 0, 0]}>
                {data.map((entry, index) => {
                  const value = entry.platformPL ?? 0;
                  const fill =
                    typeof value === 'number' && value < 0
                      ? colorMap.platformPLNegative
                      : colorMap.platformPLPositive;
                  return <Cell key={`cell-pl-${index}`} fill={fill} />;
                })}
              </Bar>
            </ComposedChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};
