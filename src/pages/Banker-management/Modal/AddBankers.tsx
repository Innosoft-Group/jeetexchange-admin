import CustomInput from '@/components/common/CustomInput';
import { useAddMemberMutation } from '@/store/api/commonApi';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { bankerSchema } from '@/utils/validation';
import { showToastMessage, useRoleIds } from '@/utils';

type BankerFormType = z.infer<typeof bankerSchema>;
interface AddBankerProps {
  onCancel: () => void;
}

const AddBanker = ({ onCancel }: AddBankerProps) => {
  const [addMember, { data, error, isLoading, isSuccess }] = useAddMemberMutation();
  const { bankerId } = useRoleIds();

  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<BankerFormType>({
    resolver: zodResolver(bankerSchema),
    defaultValues: {
      firstname: '',
      lastname: '',
      username: '',
      mobilenumber: '',
      password: '',
      transactionCode: '',
    },
    mode: 'onChange',
  });

  const firstname = watch('firstname');
  const lastname = watch('lastname');
  const username = watch('username');
  const mobilenumber = watch('mobilenumber');
  const password = watch('password');
  const transactionCode = watch('transactionCode');

  const isFirstnameFilled = firstname.trim() !== '';
  const isLastnameFilled = lastname.trim() !== '';
  const isUsernameFilled = username.trim() !== '';
  const isMobileFilled = mobilenumber.trim() !== '';
  const isPasswordFilled = password.trim() !== '';
  const istransactionCode = transactionCode.trim() !== '';

  // All fields filled?
  const isFormComplete =
    isFirstnameFilled &&
    isLastnameFilled &&
    isUsernameFilled &&
    isMobileFilled &&
    isPasswordFilled &&
    istransactionCode;

  // Submit Handler
  const onSubmit = async (data: BankerFormType) => {
    try {
      await addMember({
        firstname: data.firstname,
        lastname: data.lastname,
        username: data.username,
        mobile: data.mobilenumber,
        password: data.password,
        roleId: Number(bankerId),
        transactionCode: data.transactionCode,
      }).unwrap();
      showToastMessage('success', 'Banker Added Successfully!');
      onCancel();
      reset();
    } catch (err) {
      let msg = 'Failed to create member';

      if (err && typeof err === 'object' && 'data' in err) {
        msg = (err as any)?.data?.message || msg;
      }
      showToastMessage('error', msg);
    }
  };

  const fields = [
    { label: 'First Name', type: 'text', name: 'firstname', placeholder: 'Enter First Name' },
    { label: 'Last Name', type: 'text', name: 'lastname', placeholder: 'Enter Last Name' },
    { label: 'Username', type: 'text', name: 'username', placeholder: 'Enter Username' },
    {
      label: 'Mobile Number',
      type: 'phone',
      name: 'mobilenumber',
      placeholder: 'Enter Mobile Number',
    },
    { label: 'Password', type: 'password', name: 'password', placeholder: 'Enter Password' },
    {
      label: 'Transaction Password',
      type: 'number',
      name: 'transactionCode',
      placeholder: 'Enter Transaction Password',
    },
  ];

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-1">
      {fields.map((field) => (
        <CustomInput
          key={field.name}
          control={control}
          name={field.name}
          type={field.type}
          label={field.label}
          placeholder={field.placeholder}
          inputClassName="pr-10 text-grayish-blue !border-green !bg-green/10"
          labelClassName="text-dark-gray font-medium"
          maxLength={100}
        />
      ))}

      {/* Buttons */}
      <div className="flex justify-end gap-4 mt-1 border-t border-green3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="px-6 py-2 rounded-lg border border-green text-green hover:bg-green-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={isLoading || !isFormComplete}
          className="px-6 py-2 rounded-lg bg-green text-white hover:bg-green-600 disabled:bg-green/40"
        >
          {isLoading ? 'Creating...' : 'Create'}
        </button>
      </div>
    </form>
  );
};

export default AddBanker;
