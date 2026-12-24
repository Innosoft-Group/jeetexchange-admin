import React from 'react';
import { Label } from '../ui/label';
interface ProgressBarInputProps {
  label: string;
  subtext: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  suffix?: string;
  error?: string;
}
const ProgressBarInput: React.FC<ProgressBarInputProps> = ({
  label,
  subtext,
  value,
  onChange,
  min = 0,
  max = 100,
  suffix = '%',
  error,
}) => {
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = parseInt(e.target.value) || 0;

    if (!isNaN(newValue)) {
      const clampedValue = Math.min(Math.max(newValue, min), max);
      onChange(clampedValue);
    }
  };

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(parseInt(e.target.value));
  };
  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium text-gray-700">{label}</Label>
      <Label className="text-sm  text-gray">{subtext}</Label>
      {error && <p className="text-xs text-destructive">{error}</p>}
      <div className="flex items-center gap-3">
        <div className="flex-1 relative bg-table-green rounded-full ">
          {/* Progress bar track */}
          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-green transition-all duration-300"
              style={{ width: `${value}%` }}
            />{' '}
            <div
              className="absolute top-1/2 -translate-y-1/2 w-5 h-5 bg-green border-2 border-white rounded-full shadow-md transition-all duration-300 cursor-pointer"
              style={{ left: `calc(${value}% - 10px)` }}
            />
          </div>

          {/* Invisible range slider on top for interaction */}
          <input
            type="range"
            min={min}
            max={max}
            value={value}
            onChange={handleSliderChange}
            className="absolute inset-0 w-full opacity-0 cursor-pointer bg-green rounded-full h-full"
            style={{ zIndex: 10 }}
          />
        </div>
        <div className="relative w-20">
          <input
            type="text"
            value={value}
            onChange={handleInputChange}
            min={min}
            max={max}
            onFocus={(e) => e.target.select()}
            className="w-full px-3 py-1.5 text-sm border border-green rounded-md text-green-700 font-semibold text-center focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
          <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-green-600 pointer-events-none">
            {suffix}
          </span>
        </div>
      </div>
    </div>
  );
};

export default ProgressBarInput;
