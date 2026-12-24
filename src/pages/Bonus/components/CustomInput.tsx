// components/CustomInput.tsx
import React from 'react';
import { useController, Control, FieldValues, Path } from 'react-hook-form';

interface CustomInputProps<T extends FieldValues> {
  name: Path<T>;
  control: Control<T>;
  label?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  helperText?: string;
  inputType?: 'text' | 'alphanumeric' | 'numeric' | 'decimal' | 'alphabets';
  maxLength?: number;
}

const CustomInput = <T extends FieldValues>({
  name,
  control,
  label,
  placeholder,
  required = false,
  disabled = false,
  className = '',
  helperText,
  inputType = 'text',
  maxLength,
}: CustomInputProps<T>) => {
  const {
    field,
    fieldState: { error },
  } = useController({
    name,
    control,
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;

    if (value === '') {
      field.onChange('');
      return;
    }

    let isValid = true;
    let regex: RegExp;

    switch (inputType) {
      case 'numeric':
        regex = /^\d+$/;
        isValid = regex.test(value);
        break;
      case 'decimal':
        regex = /^\d*\.?\d*$/;
        isValid = regex.test(value);
        break;
      case 'alphabets':
        regex = /^[a-zA-Z\s]*$/;
        isValid = regex.test(value);
        break;
      case 'alphanumeric':
        regex = /^[a-zA-Z0-9\s]*$/;
        isValid = regex.test(value);
        break;
      case 'text':
      default:
        isValid = true;
        break;
    }

    if (isValid) {
      field.onChange(value);
    }
  };

  return (
    <div className={`w-full ${className}`}>
      {label && (
        <label htmlFor={name} className="block text-sm font-medium text-textcolor mb-2">
          {label}
          {required && <span className="text-red-500">*</span>}
        </label>
      )}

      <input
        {...field}
        id={name}
        type="text"
        placeholder={placeholder}
        disabled={disabled}
        maxLength={maxLength}
        onChange={handleInputChange}
        className={`
          w-full px-4 py-2 rounded-lg border transition-all duration-200 placeholder:text-[15px]
          focus:outline-none focus:ring-1~ disabled:cursor-not-allowed
          ${
            error
              ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
              : 'border-black focus:border-gray-400 focus:ring-gray-300'
          }
        `}
      />

      {helperText && !error && <p className="mt-1 text-xs text-gray-500">{helperText}</p>}
      {error && <p className="mt-1 text-xs text-red-600">{error.message}</p>}
    </div>
  );
};

export default CustomInput;
