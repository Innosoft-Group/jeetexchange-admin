import CustomInput from '@/components/common/CustomInput';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { getErrorMessage, showToastMessage } from '@/utils';
import { AmountSchema } from '@/utils/validation';
import { FieldConfig } from '@/types';
import { useDepositMutation, useWithdrawMutation } from '@/store/api/commonApi';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import SubmitButton from '../ui/SubmitButton';
import { ErrorBanner } from './ErrorBanner';
import { useRoleCheck } from '@/hooks/useRoleCheck';
type FormType = z.infer<typeof AmountSchema>;
interface DepositWithdrawProps {
  onCancel: () => void;
  selectedBanker: {
    id: string;
    username: string;
    amount?: number;
    withdrawalBalance?: number;
  };
  mode: 'deposit' | 'withdraw';
}

const DepositWithdraw = ({ onCancel, selectedBanker, mode }: DepositWithdrawProps) => {
  const [deposit, { isLoading: isdepositLoading }] = useDepositMutation();
  const [withdraw, { isLoading: iswithdrawLoading }] = useWithdrawMutation();
  const { isRoleUser } = useRoleCheck();
  const loggedInRoleName = useSelector((state: RootState) => state?.user?.data?.role?.name);
  const loggedInUserName = useSelector((state: RootState) => state?.user?.data?.username);
  const loggedInEmail = useSelector((state: RootState) => state?.user?.data?.email);
  const finalRoleName =
    loggedInRoleName === 'OWNER' ? loggedInRoleName : isRoleUser ? loggedInEmail : loggedInUserName;
  const [error, setError] = useState('');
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
  const isDeposit = mode === 'deposit';

  // Dynamic labels
  const labels = {
    current: isDeposit ? 'Current Balance' : 'Withdrawable Balance',
    title: isDeposit ? 'Deposit' : 'Withdraw',
    amountLabel: isDeposit ? 'Deposit Amount' : 'Withdraw Amount',
    placeholder: isDeposit ? 'Enter Deposit Amount' : 'Enter Withdraw Amount',
    success: isDeposit ? 'Amount credited successfully' : 'Amount debited successfully',
    exceedError: 'Withdraw amount exceeds current balance',
  };

  const currentBalance = Number(
    isDeposit ? (selectedBanker?.amount ?? 0) : (selectedBanker?.withdrawalBalance ?? 0)
  );

  const updatedBalance = useMemo(() => {
    if (!amount || amount <= 0) return currentBalance;
    return isDeposit ? currentBalance + amount : currentBalance - amount;
  }, [currentBalance, amount, isDeposit]);
  const fields: FieldConfig[] = [
    {
      label: labels.current,
      name: 'currentBalance',
      type: 'text',
      readOnly: true,
      value: `${currentBalance ?? 0}`,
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
      value: `${Number(updatedBalance)}`,
      disabled: true,
    },
    // {
    //   label: 'Transaction Password',
    //   type: 'number',
    //   name: 'transactionCode',
    //   placeholder: 'Enter Transaction Password',
    // },
  ];

  useEffect(() => {
    setValue('currentBalance', `₹${(currentBalance ?? 0).toLocaleString()}`);
    setValue('updatedBalance', `₹${updatedBalance.toLocaleString()}`);
  }, [selectedBanker, updatedBalance, setValue]);

  const onSubmit = async (data: FormType) => {
    if (!isDeposit && data.amount > currentBalance) {
      showToastMessage('error', labels.exceedError);
      return;
    }
    const payload = {
      amount: data.amount,
      fromAccount: mode === 'deposit' ? (finalRoleName ?? '') : selectedBanker.username,
      toAccount: mode === 'deposit' ? selectedBanker.username : (finalRoleName ?? ''),
      userId: selectedBanker.id,
      narration: isDeposit ? 'Deposit by Owner' : 'Withdraw by Owner',
      refernce: isDeposit ? 'Deposit by Owner' : 'Withdraw by Owner',
      // transactionCode: data.transactionCode,
    };

    try {
      if (isDeposit) {
        await deposit(payload).unwrap();
      } else {
        await withdraw(payload).unwrap();
      }
      showToastMessage('success', labels.success);
      onCancel();
    } catch (error: any) {
      setError(getErrorMessage(error));
      showToastMessage('error', getErrorMessage(error));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      {error && <ErrorBanner type="error" title="Error" message={error} />}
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

      <div className="flex justify-end gap-4 mt-3 border-t border-green3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="px-6 py-2 rounded-lg border border-green text-textcolor hover:bg-green-50 transition  hover:text-black"
        >
          Cancel
        </button>

        <SubmitButton
          type="submit"
          disabled={isdepositLoading || iswithdrawLoading}
          // className="px-6 py-2 rounded-lg bg-green text-white hover:bg-green-600"
        >
          {labels.title}
        </SubmitButton>
      </div>
    </form>
  );
};

export default DepositWithdraw;
