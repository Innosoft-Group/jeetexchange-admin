import CustomInput from '@/components/common/CustomInput';
import SubmitButton from '@/components/ui/SubmitButton';
import { useWalletAddMutation } from '@/store/api/bankerApi';
import { getErrorMessage, showToastMessage } from '@/utils';
import { paymentTabs } from '@/utils/constent';
import { walletSchema } from '@/utils/validation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import MinMaxAmountInputs, { AmountFieldConfig } from '../MinMaxAmountInputs';

interface WalletFormValues {
  mobilenumber: string;
  // accountType: 'PERSONAL' | 'AGENT' | '';
  name: string;
  minAmount: number;
  maxAmount: number;
}

interface AddWalletProps {
  onCancel: () => void;
}

const AddWallet = ({ onCancel }: AddWalletProps) => {
  const imagekit = import.meta.env.VITE_IMAGEKIT_URL;

  const filteredTabs = paymentTabs.filter((tab) => tab.id !== 'Bank');
  const [activeTab, setActiveTab] = useState<string>(filteredTabs[0]?.id || '');

  const [walletAdd, { isLoading }] = useWalletAddMutation();

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<WalletFormValues>({
    resolver: zodResolver(walletSchema),
    defaultValues: {
      mobilenumber: '',
      name: '',
      maxAmount: 0,
      minAmount: 0,
    },
    mode: 'onChange',
  });

  // Submit Handler
  const onSubmit = async (data: WalletFormValues) => {
    try {
      await walletAdd({
        paymentMode: activeTab,
        number: data.mobilenumber,
        name: data.name,
        minAmount: Number(data.minAmount),
        maxAmount: Number(data.maxAmount),
      }).unwrap();

      showToastMessage('success', 'Wallet Added Successfully');
      onCancel();
      reset();
    } catch (error) {
      showToastMessage('error', getErrorMessage(error));
    }
  };

  const depositFields: AmountFieldConfig[] = [
    {
      name: 'minAmount',
      label: 'Minimum Deposit Amount',
      min: 0,
      max: 0,
    },
    {
      name: 'maxAmount',
      label: 'Maximum Deposit Amount',
      min: 0,
      max: 0,
    },
  ];

  return (
    <div className="text-textcolor p-4 rounded-md">
      {/* Payment Tabs */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        {filteredTabs?.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <div
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col justify-center cursor-pointer ${
                isActive ? tab.colorActive : tab.colorInActive
              } gap-3 rounded-md items-center border border-black p-3 font-semibold `}
            >
              <img
                src={`${imagekit}/${tab?.icon}`}
                alt=""
                className={`${isActive ? 'bg-white rounded-full p-1 ' : ''} h-7 w-7`}
              />
              <span>{tab?.name}</span>
            </div>
          );
        })}
      </div>
      {/* <CustomInput
        control={control}
        name="accountType"
        type="select"
        label="Account Type"
        placeholder="Select Account Type"
        options={[
          { label: 'Personal', value: 'Personal' },
          { label: 'Agent', value: 'Agent' },
        ]}
        inputClassName="text-textcolor !border-green"
        labelClassName=" font-medium"
        error={errors.accountType}
      /> */}
      <CustomInput
        control={control}
        name="mobilenumber"
        type="phone"
        label="Mobile Number"
        placeholder="Enter Mobile Number"
        inputClassName="pr-10 text-grayish-blue !border-green"
        labelClassName="font-medium"
        error={errors.mobilenumber}
      />
      <CustomInput
        control={control}
        name="name"
        type="text"
        label="Name"
        maxLength={20}
        placeholder="Enter Name "
        inputClassName="pr-10 text-grayish-blue !border-green"
        labelClassName="font-medium"
        error={errors.name}
      />

      <MinMaxAmountInputs control={control} errors={errors} fields={depositFields} />

      {/* Buttons */}
      <form onSubmit={handleSubmit(onSubmit)} className="mt-4">
        <div className="flex justify-end gap-4 mt-2 border-t border-green3 pt-3">
          <button
            type="button"
            onClick={() => {
              onCancel();
              reset();
            }}
            className="px-6 py-2 rounded-lg border border-green text-green "
          >
            Cancel
          </button>

          <SubmitButton type="submit" disabled={isLoading}>
            {isLoading ? 'Submitting...' : 'Submit'}
          </SubmitButton>
        </div>
      </form>
    </div>
  );
};

export default AddWallet;
