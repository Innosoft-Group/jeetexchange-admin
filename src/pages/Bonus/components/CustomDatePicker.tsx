import { useRef } from 'react';
import { useController, Control, FieldValues, Path } from 'react-hook-form';

interface CustomDatePickerProps<T extends FieldValues> {
  name: Path<T>;
  control: Control<T>;
  label?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  minDate?: string;
  maxDate?: string;
  disablePastDates?: boolean;
  disableFutureDates?: boolean;
}

const CustomDatePicker = <T extends FieldValues>({
  name,
  control,
  label,
  required = false,
  disabled = false,
  className = '',
  minDate,
  maxDate,
  disablePastDates = false,
  disableFutureDates = false,
}: CustomDatePickerProps<T>) => {
  const inputRef = useRef<HTMLInputElement | null>(null);

  const {
    field,
    fieldState: { error },
  } = useController({
    name,
    control,
  });

  const getTodayDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  };

  const actualMinDate = disablePastDates ? getTodayDate() : minDate;
  const actualMaxDate = disableFutureDates ? getTodayDate() : maxDate;

  const handleClick = () => {
    if (!disabled) {
      inputRef.current?.showPicker?.();
    }
  };

  return (
    <div className={`w-full ${className}`}>
      {label && (
        <label htmlFor={name} className="mb-2 block text-sm font-medium text-textcolor">
          {label}
          {required && <span className="text-red-500">*</span>}
        </label>
      )}

      <input
        {...field}
        ref={(element) => {
          field.ref(element);
          inputRef.current = element;
        }}
        id={name}
        type="date"
        disabled={disabled}
        min={actualMinDate}
        max={actualMaxDate}
        onClick={handleClick}
        className={`
          w-full cursor-pointer rounded-lg border px-4 py-2
          transition-all duration-200
          focus:outline-none focus:ring-1
          disabled:cursor-not-allowed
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

export default CustomDatePicker;

// import { useController, Control, FieldValues, Path } from 'react-hook-form';

// interface CustomDatePickerProps<T extends FieldValues> {
//   name: Path<T>;
//   control: Control<T>;
//   label?: string;
//   required?: boolean;
//   disabled?: boolean;
//   className?: string;
//   minDate?: string;
//   maxDate?: string;
//   disablePastDates?: boolean;
//   disableFutureDates?: boolean;
// }

// const CustomDatePicker = <T extends FieldValues>({
//   name,
//   control,
//   label,
//   required = false,
//   disabled = false,
//   className = '',
//   minDate,
//   maxDate,
//   disablePastDates = false,
//   disableFutureDates = false,
// }: CustomDatePickerProps<T>) => {
//   const {
//     field,
//     fieldState: { error },
//   } = useController({
//     name,
//     control,
//   });

//   // Get today's date in YYYY-MM-DD format
//   const getTodayDate = () => {
//     const today = new Date();
//     const year = today.getFullYear();
//     const month = String(today.getMonth() + 1).padStart(2, '0');
//     const day = String(today.getDate()).padStart(2, '0');
//     return `${year}-${month}-${day}`;
//   };

//   // Determine the actual min and max dates
//   const actualMinDate = disablePastDates ? getTodayDate() : minDate;

//   const actualMaxDate = disableFutureDates ? getTodayDate() : maxDate;

//   return (
//     <div className={`w-full ${className}`}>
//       {label && (
//         <label htmlFor={name} className="block text-sm font-medium text-textcolor mb-2">
//           {label}
//           {required && <span className="text-red-500">*</span>}
//         </label>
//       )}

//       <input
//         {...field}
//         id={name}
//         type="date"
//         disabled={disabled}
//         min={actualMinDate}
//         max={actualMaxDate}
//         className={`
//           w-full px-4 py-2 rounded-lg border transition-all duration-200
//           focus:outline-none focus:ring-1 disabled:cursor-not-allowed
//           ${
//             error
//               ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
//               : 'border-black focus:border-gray-400 focus:ring-gray-300'
//           }
//         `}
//       />

//       {error && <p className="mt-1 text-xs text-red-600">{error.message}</p>}
//     </div>
//   );
// };

// export default CustomDatePicker;
