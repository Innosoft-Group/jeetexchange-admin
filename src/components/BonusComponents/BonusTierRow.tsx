import React from 'react';
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { Controller, Control, FieldError } from 'react-hook-form';
import { Trash2 } from 'lucide-react';

interface BonusTierRowProps {
  control: Control<any>;
  index: number;
  onRemove: () => void;
  showRemove: boolean;
  step?: number;
}

export const BonusTierRow: React.FC<BonusTierRowProps> = ({
  control,
  index,
  onRemove,
  showRemove,
  step = 50,
}) => {
  return (
    <div className="space-y-3 p-4 bg-white rounded-xl border border-gray-200 relative">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-semibold text-gray-700">Bonus Release Type</h3>
        {showRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="text-red-500 hover:text-red-700 transition"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Min Deposit */}
        <Controller
          name={`refillTiers.${index}.minDeposit`}
          control={control}
          render={({ field, fieldState }) => {
            const value = Number(field.value) || 0;

            const handleIncrement = () => field.onChange(value + step);
            const handleDecrement = () => {
              if (value >= 100) field.onChange(value - step);
            };
            const error: FieldError | undefined = fieldState.error;
            return (
              <div className="p-2 bg-main-bg rounded-xl">
                <Label className="text-sm font-medium text-gray-700">Min Deposit </Label>
                <div className="flex items-center gap-0 mt-1">
                  <Input
                    type="text"
                    value={value}
                    onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                    placeholder="3"
                    min={0}
                    className="rounded-r-none border-r-0 text-center border border-green rounded-l-xl bg-table-green/20"
                  />
                  <div className="flex -ml-px">
                    <button
                      type="button"
                      onClick={handleDecrement}
                      disabled={value <= 0}
                      className="h-[40px] w-8 flex items-center justify-center border border-r-0 border-green hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-gray-600 text-xs font-bold bg-table-green/20"
                    >
                      −
                    </button>
                    <button
                      type="button"
                      onClick={handleIncrement}
                      className="h-[40px] w-8 flex items-center justify-center border border-green hover:bg-gray-50 text-gray-600 text-xs bg-table-green/20 font-bold rounded-r-xl"
                    >
                      +
                    </button>
                  </div>
                </div>
                {error && <p className="text-xs text-destructive">{error.message}</p>}
              </div>
            );
          }}
        />

        {/* Max Deposit */}
        <Controller
          name={`refillTiers.${index}.maxDeposit`}
          control={control}
          render={({ field, fieldState }) => {
            const value = Number(field.value) || 0;

            const handleIncrement = () => field.onChange(value + step);
            const handleDecrement = () => {
              if (value >= 100) field.onChange(value - step);
            };
            const error: FieldError | undefined = fieldState.error;
            return (
              <div className="p-2 bg-main-bg rounded-xl">
                <Label className="text-sm font-medium text-gray-700">Max Deposit </Label>
                <div className="flex items-center gap-0 mt-1">
                  <Input
                    type="text"
                    value={value}
                    onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                    placeholder="3"
                    min={0}
                    className="rounded-r-none border-r-0 text-center border border-green rounded-l-xl bg-table-green/20"
                  />
                  <div className="flex -ml-px">
                    <button
                      type="button"
                      onClick={handleDecrement}
                      disabled={value <= 0}
                      className="h-[40px] w-8 flex items-center justify-center border border-r-0 border-green hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-gray-600 text-xs font-bold bg-table-green/20"
                    >
                      −
                    </button>
                    <button
                      type="button"
                      onClick={handleIncrement}
                      className="h-[40px] w-8 flex items-center justify-center border border-green hover:bg-gray-50 text-gray-600 text-xs bg-table-green/20 font-bold rounded-r-xl"
                    >
                      +
                    </button>
                  </div>
                </div>
                {error && <p className="text-xs text-destructive">{error.message}</p>}
              </div>
            );
          }}
        />

        {/* Bonus % */}
        <Controller
          name={`refillTiers.${index}.bonusPercentage`}
          control={control}
          render={({ field, fieldState }) => {
            const value = Number(field.value) || 0;

            const handleIncrement = () => {
              if (value < 100) field.onChange(value + 1);
            };
            const handleDecrement = () => {
              if (value >= 0) field.onChange(value - 1);
            };
            const error: FieldError | undefined = fieldState.error;

            return (
              <div className="p-2 bg-main-bg rounded-xl">
                <Label className="text-sm font-medium text-gray-700">Bonus %</Label>
                <div className="flex items-center gap-0 mt-1">
                  <Input
                    type="text"
                    value={value}
                    onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                    placeholder="3"
                    min={0}
                    max={100}
                    className="rounded-r-none border-r-0 text-center border border-green rounded-l-xl bg-table-green/20"
                  />
                  <div className="flex -ml-px">
                    <button
                      type="button"
                      onClick={handleDecrement}
                      disabled={value <= 0}
                      className="h-[40px] w-8 flex items-center justify-center border border-r-0 border-green hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-gray-600 text-xs font-bold bg-table-green/20"
                    >
                      −
                    </button>
                    <button
                      type="button"
                      onClick={handleIncrement}
                      disabled={value >= 100}
                      className="h-[40px] w-8 flex items-center justify-center border border-green hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-gray-600 text-xs bg-table-green/20 font-bold rounded-r-xl"
                    >
                      +
                    </button>
                  </div>
                </div>
                {error && <p className="text-xs text-destructive">{error.message}</p>}
              </div>
            );
          }}
        />
      </div>
    </div>
  );
};
