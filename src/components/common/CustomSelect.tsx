import React from 'react';
import { Controller } from 'react-hook-form';
import { cn } from '@/utils';
interface Option {
  id: number | string;
  label: string;
  value: string | number | boolean;
}

interface CustomSelectProps {
  control: any;
  name: string;
  label?: string;
  placeholder?: string;
  options: Option[];
  disable?: boolean;
  selectClassName?: string;
  labelClassName?: string;
  onValueChange?: (value: Option['value']) => void;
}
const CustomSelect = ({
  control,
  name,
  label,
  placeholder,
  options,
  disable = false,
  selectClassName = '',
  labelClassName = '',
  onValueChange,
}: CustomSelectProps) => {
  return (
    <div className="flex flex-col gap-1 w-full">
      {label && <label className={labelClassName}>{label}</label>}

      <Controller
        name={name}
        control={control}
        render={({ field, fieldState: { error } }) => {
          const selected = options.find((opt) => opt.value === field.value);

          return (
            <>
              <select
                {...field}
                value={selected ? String(selected.value) : ''}
                onChange={(e) => {
                  const opt = options.find((o) => String(o.value) === e.target.value);
                  const value = opt ? opt.value : e.target.value;
                  field.onChange(value);
                  onValueChange?.(value);
                }}
                disabled={disable}
                className={cn(
                  'border rounded-md px-3 h-[38px] w-full bg-white text-black disabled:cursor-not-allowed disabled:opacity-60 disabled:bg-light-gray/40 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-green',
                  error ? 'border-destructive' : 'border-gray-300',
                  selectClassName
                )}
              >
                {placeholder && <option value="">{placeholder}</option>}

                {options.map((opt) => (
                  <option key={opt.id} value={String(opt.value)}>
                    {opt.label}
                  </option>
                ))}
              </select>

              {error && <p className="text-xs text-red-500 mt-1">{error.message}</p>}
            </>
          );
        }}
      />
    </div>
  );
};

export default CustomSelect;
