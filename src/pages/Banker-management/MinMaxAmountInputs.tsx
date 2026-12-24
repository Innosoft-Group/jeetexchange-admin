import CustomInput from '@/components/common/CustomInput';
import { Control, FieldErrors } from 'react-hook-form';
export interface AmountFieldConfig {
  name: string;
  label: string;
  min: number;
  max: number;
}

interface MinMaxAmountInputsProps {
  control: Control<any>;
  errors?: FieldErrors;
  fields: AmountFieldConfig[];
}

const MinMaxAmountInputs = ({ control, errors, fields }: MinMaxAmountInputsProps) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
      {fields.map(({ name, label, min, max }) => (
        <CustomInput
          key={name}
          control={control}
          name={name}
          type="number"
          label={label}
          placeholder={`Enter ${label}`}
          inputClassName="text-grayish-blue !border-green"
          labelClassName="font-medium"
          min={min}
          max={max}
          error={errors?.[name]}
        />
      ))}
    </div>
  );
};

export default MinMaxAmountInputs;
