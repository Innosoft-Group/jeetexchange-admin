import { useController, Control, FieldValues, Path } from 'react-hook-form';

interface CustomTimePickerProps<T extends FieldValues> {
  name: Path<T>;
  control: Control<T>;
  label?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
}

const CustomTimePicker = <T extends FieldValues>({
  name,
  control,
  label,
  required = false,
  disabled = false,
  className = '',
}: CustomTimePickerProps<T>) => {
  const {
    field,
    fieldState: { error },
  } = useController({
    name,
    control,
  });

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
        type="time"
        disabled={disabled}
        className={`
          w-full px-4 py-2.5 rounded-lg border transition-all duration-200
          focus:outline-none focus:ring-1 disabled:cursor-not-allowed
          ${
            error
              ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
              : 'border-black focus:border-gray-400 focus:ring-gray-300'
          }
        `}
      />

      {error && <p className="mt-1 text-xs text-red-600">{error.message}</p>}
    </div>
  );
};

export default CustomTimePicker;
