import CustomInput from '@/components/common/CustomInput';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { AddBankSchema } from '@/utils/validation';
import { useBankAddMutation } from '@/store/api/bankerApi';
import { getErrorMessage, showToastMessage } from '@/utils';
import SubmitButton from '@/components/ui/SubmitButton';

interface AddBankProps {
  onCancel: () => void;
}

type BankerFormType = z.infer<typeof AddBankSchema>;

const AddBank = ({ onCancel }: AddBankProps) => {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<BankerFormType>({
    resolver: zodResolver(AddBankSchema),
    defaultValues: {
      accountNumber: '',
      ifsc: '',
      accountHolder: '',
      accountType: '',
      bankName: '',
      selectType: '',
      minAmount: 0,
      maxAmount: 0,
    },
    mode: 'onChange',
  });
  const [bankAdd, { isLoading }] = useBankAddMutation();

  // Submit Handler
  const onSubmit = async (data: BankerFormType) => {
    try {
      const payload = {
        accountNumber: data.accountNumber,
        ifsc: data.ifsc,
        accountHolder: data.accountHolder,
        accountType: data.accountType,
        bankName: data.bankName,
        selectType: data.selectType,
        minAmount: data.minAmount,
        maxAmount: data.maxAmount,
      };
      await bankAdd(payload).unwrap();
      showToastMessage('success', 'Bank details added successfully!');
      reset();
      onCancel();
    } catch (error) {
      showToastMessage('error', getErrorMessage(error));
    }
  };

  const fields = [
    { label: 'Bank Name', type: 'text', name: 'bankName', placeholder: 'Enter Your Banks Name' },
    {
      label: 'Account Holder Name',
      type: 'text',
      name: 'accountHolder',
      placeholder: 'Enter Your Account Holder Name',
    },
    {
      label: 'Account Number',
      type: 'number',
      name: 'accountNumber',
      placeholder: 'Enter Your Account Number',
    },
    { label: 'IFSC code', type: 'text', name: 'ifsc', placeholder: 'Enter IFSC Code' },
    {
      label: 'Account Type',
      type: 'select',
      name: 'accountType',
      placeholder: 'Select Your Account Type',
      options: [
        { label: 'Current', value: 'Current' },
        { label: 'Savings', value: 'Savings' },
      ],
    },
    {
      label: 'Select Type',
      type: 'select',
      name: 'selectType',
      placeholder: 'Select Your Select Type',
      options: [
        { label: 'Account1', value: 'Account1' },
        { label: 'Account2', value: 'Account2' },
        { label: 'Account3', value: 'Account3' },
      ],
    },
  ];

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="">
      <div className=" px-4 py-2 flex flex-col gap-1.5  rounded-md">
        {fields.map((field) => (
          <CustomInput
            key={field.name}
            control={control}
            name={field.name}
            type={field.type}
            label={field.label}
            options={field.options}
            placeholder={field.placeholder}
            inputClassName="pr-10 text-grayish-blue !border-green bg-white"
            labelClassName=" font-medium text-textcolor"
            error={errors[field.name as keyof BankerFormType]}
            maxLength={100}
          />
        ))}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <CustomInput
            control={control}
            name="minAmount"
            type="number"
            label="Minimum Deposit Amount"
            placeholder="Enter amount"
            error={errors.minAmount}
          />
          <CustomInput
            control={control}
            name="maxAmount"
            type="number"
            label="Maximum Deposit Amount"
            placeholder="Enter amount"
            error={errors.maxAmount}
          />
        </div>
      </div>

      {/* Buttons */}
      <div className="flex justify-end gap-4 mt-3 border-t border-green3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="px-6 py-2 rounded-lg border border-green text-textcolor "
        >
          Cancel
        </button>

        <SubmitButton type="submit" disabled={isLoading}>
          {' '}
          {isLoading ? 'Submitting...' : 'Submit'}
        </SubmitButton>
      </div>
    </form>
  );
};

export default AddBank;
