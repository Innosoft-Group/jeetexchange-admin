import { getErrorMessage, showToastMessage } from '@/utils';

import React, { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAddCreditRefrenceMutation } from '@/store/api/DownlineApi';
import { AmountSchema } from '@/utils/validation';
import CustomInput from '@/components/common/CustomInput';
import { FieldConfig } from '@/types';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import SubmitButton from '@/components/ui/SubmitButton';

type FormType = z.infer<typeof AmountSchema>;

interface CreditLimitProps {
  selectedUser: {
    id: string;
    username: string;
    amount?: number;
  } | null;
  onCancel: () => void;
}

const CreditLimit: React.FC<CreditLimitProps> = ({ selectedUser, onCancel }) => {
  const loggedInRoleName = useSelector((state: RootState) => state?.user?.data?.role?.name);
  const [addCreditRefrence, { isLoading }] = useAddCreditRefrenceMutation();

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormType>({
    resolver: zodResolver(AmountSchema),
    defaultValues: {
      amount: undefined,
      currentBalance: '',
      updatedBalance: '',
    },
    mode: 'onChange',
  });

  const amount = watch('amount');
  const currentBalance = Number(selectedUser?.amount ?? 0);
  const updatedBalance = useMemo(() => {
    if (!amount || amount <= 0) return currentBalance;
    return currentBalance + amount;
  }, [currentBalance, amount]);
  const onSubmit = async (data: FormType) => {
    if (!selectedUser?.id) return;
    try {
      await addCreditRefrence({
        userId: selectedUser.id,
        amount: data.amount,
        fromAccount: loggedInRoleName || '',
        toAccount: selectedUser.username,
      }).unwrap();
      showToastMessage('success', 'Deposit Successfully');
      onCancel();
    } catch (err) {
      showToastMessage('error', getErrorMessage(err));
    }
  };

  const labels = {
    title: 'Deposit',
    amountLabel: 'Deposit Amount',
    placeholder: 'Enter Deposit Amount',
    success: 'Deposit Request Submitted',
    exceedError: 'Withdraw amount exceeds current balance',
  };
  const fields: FieldConfig[] = [
    {
      label: 'Current Balance',
      name: 'currentBalance',
      type: 'text',
      readOnly: true,
      disabled: true,
    },
    {
      label: labels.amountLabel,
      name: 'amount',
      type: 'number',
      placeholder: labels.placeholder,
    },
    {
      label: 'Updated Balance',
      name: 'updatedBalance',
      type: 'text',
      readOnly: true,
      disabled: true,
    },
  ];
  useEffect(() => {
    setValue('currentBalance', `₹${currentBalance}`, {
      shouldDirty: false,
    });
  }, [currentBalance, setValue]);

  useEffect(() => {
    setValue('updatedBalance', `₹${updatedBalance}`, {
      shouldDirty: false,
    });
  }, [updatedBalance, setValue]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="bg-green/10 px-4 py-2 flex flex-col gap-1.5 rounded-md">
        {fields.map((field) => (
          <CustomInput
            key={field.name}
            control={control}
            name={field.name}
            type={field.type}
            label={field.label}
            placeholder={field.placeholder}
            readOnly={field.readOnly}
            value={field.value}
            disabled={field.disabled}
            inputClassName="pr-10 text-grayish-blue !border-green !bg-green/10"
            labelClassName="text-textcolor font-medium"
            error={errors[field.name as keyof FormType]}
            onChange={
              field.name === 'amount'
                ? (e: any) => {
                    const val = e.target.value;
                    setValue('amount', Number(val), {
                      shouldValidate: true,
                      shouldDirty: true,
                    });
                  }
                : undefined
            }
          />
        ))}
      </div>

      {/* footer */}
      <div className="flex justify-end gap-4 border-t pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="px-6 py-2 rounded-lg border border-green text-textcolor hover:bg-green-50 transition  hover:text-black"
        >
          Cancel
        </button>

        <SubmitButton
          type="submit"
          disabled={isLoading}
          // className="px-6 py-2 rounded-lg bg-green text-white hover:bg-green-600 transition border border-green"
        >
          {isLoading ? 'Processing...' : 'Submit'}
        </SubmitButton>
      </div>
    </form>
  );
};

export default CreditLimit;
