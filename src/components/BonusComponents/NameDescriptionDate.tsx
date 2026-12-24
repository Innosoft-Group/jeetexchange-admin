import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { Controller, Control, FieldValues, Path, FieldError } from 'react-hook-form';

interface NameDescriptionDateProps<T extends FieldValues> {
  control: Control<T>;
  nameField: Path<T>;
  descriptionField: Path<T>;
  dateFromField: Path<T>;
  dateToField: Path<T>;
  namePlaceholder?: string;
  descriptionPlaceholder?: string;
  id?: number;
}
function NameDescriptionDate<T extends FieldValues>({
  id,
  control,
  nameField,
  descriptionField,
  dateFromField,
  dateToField,
  namePlaceholder = 'Enter Bonus Name',
  descriptionPlaceholder = 'Description',
}: NameDescriptionDateProps<T>) {
  const getLocalDateTime = () => {
    const now = new Date();
    now.setSeconds(0, 0); // remove seconds & ms

    const pad = (n: number) => String(n).padStart(2, '0');

    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(
      now.getDate()
    )}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
  };
  const todayWithTime = getLocalDateTime();

  // const todayWithTime = new Date().toISOString().slice(0, 16);
  // YYYY-MM-DDTHH:mm
  return (
    <div className="space-y-4">
      {/* Name and Description Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Controller
          name={nameField}
          control={control}
          render={({ field, fieldState }) => {
            const error: FieldError | undefined = fieldState.error;
            return (
              <div>
                <Label className="text-sm font-medium text-gray-700">Bonus Name</Label>
                <Input
                  type="text"
                  placeholder={namePlaceholder}
                  {...field}
                  className="mt-1 bg-table-green/20 border-green rounded-xl"
                />
                {error && <p className="text-xs text-destructive">{error.message}</p>}
              </div>
            );
          }}
        />
        <Controller
          name={descriptionField}
          control={control}
          render={({ field, fieldState }) => {
            const error: FieldError | undefined = fieldState.error;
            return (
              <div>
                <Label className="text-sm font-medium text-gray-700">Description</Label>
                <Input
                  type="text"
                  placeholder={descriptionPlaceholder}
                  {...field}
                  className="mt-1 bg-table-green/20 border-green rounded-xl"
                />
                {error && <p className="text-xs text-destructive">{error.message}</p>}
              </div>
            );
          }}
        />
      </div>

      {/* From and To Date Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Controller
          name={dateFromField}
          control={control}
          disabled={!!id}
          render={({ field, fieldState }) => {
            const error = fieldState.error;
            return (
              <div>
                <Label className="text-sm font-medium text-gray-700">From</Label>

                <Input
                  type="datetime-local"
                  {...field}
                  min={id ? undefined : todayWithTime}
                  className="mt-1 bg-table-green/20 border-green rounded-xl"
                />

                {error && <p className="text-xs text-destructive">{error.message}</p>}
              </div>
            );
          }}
        />

        <Controller
          name={dateToField}
          control={control}
          render={({ field, fieldState }) => {
            const error: FieldError | undefined = fieldState.error;
            return (
              <div>
                <Label className="text-sm font-medium text-gray-700">To</Label>
                <Input
                  type="datetime-local"
                  {...field}
                  min={id ? undefined : todayWithTime}
                  className="mt-1 bg-table-green/20 border-green rounded-xl"
                />
                {error && <p className="text-xs text-destructive">{error.message}</p>}
              </div>
            );
          }}
        />
      </div>
    </div>
  );
}

export default NameDescriptionDate;
