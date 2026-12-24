import { useController, Control, FieldValues, Path } from 'react-hook-form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface CustomSelectProps<T extends FieldValues> {
  name: Path<T>;
  control: Control<T>;
  label?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  options: { value: string; label: string }[];
}

const CustomSelect = <T extends FieldValues>({
  name,
  control,
  label,
  placeholder,
  required = false,
  disabled = false,
  className = '',
  options,
}: CustomSelectProps<T>) => {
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

      <Select value={field.value} onValueChange={field.onChange} disabled={disabled}>
        <SelectTrigger
          className={`w-full border !ring-0 focus:ring-offset-0 ${error ? 'border-red-500' : 'border-black'}
            ${field.value ? 'bg-green3 text-white font-medium' : 'bg-white text-black'}`}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem
              key={option.value}
              value={option.value}
              className="
                        data-[state=checked]:bg-green3
                        data-[state=checked]:text-white
                        data-[state=checked]:font-semibold
            "
            >
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {error && <p className="mt-1 text-xs text-red-600">{error.message}</p>}
    </div>
  );
};

export default CustomSelect;
