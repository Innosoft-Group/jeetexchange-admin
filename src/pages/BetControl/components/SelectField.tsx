import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface SelectFieldOption<T extends string> {
  label: string;
  value: T;
}

interface SelectFieldProps<T extends string> {
  value: T;
  placeholder: string;
  options: SelectFieldOption<T>[];
  onChange: (value: T) => void;
  disabled?: boolean;
}

const SelectField = <T extends string>({
  value,
  placeholder,
  options,
  onChange,
  disabled,
}: SelectFieldProps<T>) => (
  <Select value={value} onValueChange={(next) => onChange(next as T)} disabled={disabled}>
    <SelectTrigger className="bg-white text-dark-gray border-purple focus:ring-green">
      <SelectValue placeholder={placeholder} />
    </SelectTrigger>
    <SelectContent>
      {options.map((option) => (
        <SelectItem key={option.value} value={option.value}>
          {option.label}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
);

export default SelectField;
