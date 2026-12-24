import React, { useEffect, useState } from 'react';
import { Tabs } from '@/components/ui/tab';
import { dwTabs, tabList } from '@/utils/constent';
import CustomInput from '@/components/common/CustomInput';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { getErrorMessage, showToastMessage } from '@/utils';
import { useMinMaxDepositWithdrawMutation } from '@/store/api/bankerApi';
import { getMinMaxSchema } from '@/utils/validation';
import { MinMaxConfig } from '@/types';

type FormValues = {
  minAmount: number;
  maxAmount: number;
};

interface MinMaxProps {
  onCancel: () => void;
  selectedBanker: {
    id: string;
    username: string;
    amount?: number;
    paymentConfig?: MinMaxConfig;
  };
}

const MinMax = ({ onCancel, selectedBanker }: MinMaxProps) => {
  const [minMaxDepositWithdraw] = useMinMaxDepositWithdrawMutation();

  const [activeMode, setActiveMode] = useState<'Credit' | 'Debit'>('Credit');
  const [activeType, setActiveType] = useState<'eWallet' | 'banks' | 'crypto'>('eWallet');

  const currentBalance = selectedBanker?.amount ?? 0;

  const {
    control,
    watch,
    setValue,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormValues>({
    resolver: zodResolver(getMinMaxSchema(currentBalance)),
    defaultValues: {
      minAmount: 0,
      maxAmount: 0,
    },
    mode: 'onChange',
  });

  const paymentModeKeyMap = {
    eWallet: 'EWallet',
    banks: 'Bank',
    crypto: 'Crypto',
  } as const;

  useEffect(() => {
    const config = selectedBanker?.paymentConfig;
    const mode = activeMode;
    const typeKey = paymentModeKeyMap[activeType];

    const currentConfig = config?.[mode]?.[typeKey];

    reset({
      minAmount: currentConfig ? Number(currentConfig.minAmount) : 0,
      maxAmount: currentConfig ? Number(currentConfig.maxAmount) : 0,
    });
  }, [activeMode, activeType, selectedBanker, reset]);

  const fields = [
    {
      name: 'minAmount' as const,
      label: `Minimum ${activeMode} Amount`,
      placeholder: 'Enter Min Amount',
    },
    {
      name: 'maxAmount' as const,
      label: `Maximum ${activeMode} Amount`,
      placeholder: 'Enter Max Amount',
    },
  ];

  const increase = (name: keyof FormValues) => {
    const value = Number(watch(name)) || 0;
    setValue(name, value + 50, { shouldValidate: true });
  };

  const decrease = (name: keyof FormValues) => {
    const value = Number(watch(name)) || 0;
    setValue(name, Math.max(value - 50, 0), { shouldValidate: true });
  };

  const paymentModeMap = {
    eWallet: 'EWallet',
    banks: 'Bank',
    crypto: 'Crypto',
  } as const;

  const onSubmit = async (data: FormValues) => {
    const payload = {
      paymentMode: paymentModeMap[activeType],
      type: activeMode,
      minAmount: data.minAmount,
      maxAmount: data.maxAmount,
    };

    try {
      await minMaxDepositWithdraw({
        id: selectedBanker.id,
        body: payload,
      }).unwrap();

      showToastMessage('success', 'Min/Max updated successfully');
      onCancel();
    } catch (error: any) {
      showToastMessage('error', getErrorMessage(error));
    }
  };

  return (
    <div className="space-y-6 p-4">
      {/* Tabs */}
      <div className="flex justify-between items-center">
        <Tabs
          tabs={dwTabs}
          activeTab={activeMode}
          onTabChange={(val) => setActiveMode(val as 'Credit' | 'Debit')}
          className="border-green rounded-full gap-2 bg-green/10 p-0.5"
          ActivetabClassName="bg-white rounded-full"
        />

        <Tabs
          tabs={tabList}
          activeTab={activeType}
          onTabChange={(val) => setActiveType(val as 'eWallet' | 'banks' | 'crypto')}
          className="border-green rounded-lg gap-2 bg-green/10 p-0.5"
          ActivetabClassName="bg-white rounded-lg"
        />
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        {fields.map((field) => (
          <div key={field.name} className="w-full space-y-1">
            <div className="relative w-full">
              <CustomInput
                name={field.name}
                control={control}
                type="number"
                label={field.label}
                placeholder={field.placeholder}
                inputClassName="w-full pr-20 rounded-xl border border-green outline-none"
                error={errors[field.name]}
                rules={{ valueAsNumber: true }}
              />

              <div className="absolute top-[32px] right-1 flex items-center border-l border-green3 bg-white rounded-r-xl overflow-hidden">
                <button
                  type="button"
                  className="px-4 py-[5px] text-red-500 font-bold"
                  onClick={() => decrease(field.name)}
                >
                  –
                </button>
                <button
                  type="button"
                  className="px-4 py-[5px] text-green border-l border-green3 font-bold"
                  onClick={() => increase(field.name)}
                >
                  +
                </button>
              </div>
            </div>
          </div>
        ))}

        {/* Footer */}
        <div className="flex justify-end gap-4 pt-4 border-t border-green3">
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-2 rounded-lg border border-green text-green"
          >
            Cancel
          </button>
          <button type="submit" className="px-6 py-2 bg-green text-white rounded-lg">
            Submit
          </button>
        </div>
      </form>
    </div>
  );
};

export default MinMax;
