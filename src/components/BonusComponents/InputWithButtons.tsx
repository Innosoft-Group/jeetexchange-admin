import React from 'react';
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { Controller, Control, FieldValues, Path, FieldError } from 'react-hook-form';
interface InputWithButtonsProps<T extends FieldValues> {
  label: string;
  name: Path<T>;
  control: Control<T>;
  placeholder?: string;
  min?: number;
  max?: number;
  step?: number;
  suffix?: string;
}
function InputWithButtons<T extends FieldValues>({
  label,
  name,
  control,
  placeholder = 'Enter value',
  min = 0,
  max = Infinity,
  step = 1,
  suffix,
}: InputWithButtonsProps<T>) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => {
        const value = Number(field.value) || 0;

        const handleIncrement = () => {
          const newValue = value + step;
          if (newValue <= max) {
            field.onChange(newValue);
          }
        };

        const handleDecrement = () => {
          const newValue = value - step;
          if (newValue >= min) {
            field.onChange(newValue);
          }
        };

        const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
          const newValue = parseFloat(e.target.value) || 0;
          const clampedValue = Math.min(Math.max(newValue, min), max);
          field.onChange(clampedValue);
        };
        const error: FieldError | undefined = fieldState.error;
        return (
          <div>
            <Label className="text-sm font-medium text-gray-700">{label}</Label>
            <div className="flex items-center gap-0 mt-1">
              <Input
                type="text"
                value={value}
                onChange={handleInputChange}
                placeholder={placeholder}
                min={min}
                max={max}
                step={step}
                className="rounded-r-none border-r-0 text-center border border-green rounded-l-xl bg-table-green/20"
              />
              <div className="flex -ml-px">
                <button
                  type="button"
                  onClick={handleDecrement}
                  disabled={value <= min}
                  className="h-[40px] w-8 flex items-center justify-center border border-r-0 border-green hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-gray-600 text-xs font-bold bg-table-green/20"
                >
                  −
                </button>
                <button
                  type="button"
                  onClick={handleIncrement}
                  disabled={value >= max}
                  className="h-[40px] w-8 flex items-center justify-center border border-green hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-gray-600 text-xs bg-table-green/20 font-bold rounded-r-xl"
                >
                  +
                </button>
              </div>
            </div>
            {error && <p className="text-xs text-destructive">{error.message}</p>}
            {suffix && <p className="text-xs text-gray-500 mt-1">{suffix}</p>}
          </div>
        );
      }}
    />
  );
}

export default InputWithButtons;
