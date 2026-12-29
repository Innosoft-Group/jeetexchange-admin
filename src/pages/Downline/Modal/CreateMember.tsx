import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import React, { useState } from 'react';
import { useAddMemberMutation } from '@/store/api/commonApi';
import CustomInput from '@/components/common/CustomInput';
import { showToastMessage, useRoleIds } from '@/utils';
import { useParams } from 'react-router-dom';
import { addMemberSchema } from '@/utils/validation';
import z from 'zod';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import SubmitButton from '@/components/ui/SubmitButton';
import { ErrorBanner } from '@/components/common/ErrorBanner';
import { useRoleCheck } from '@/hooks/useRoleCheck';
import { Copy, Wand2 } from 'lucide-react';

interface Field {
  label: string;
  type: string;
  name: string;
  placeholder: string;
  disable?: boolean;
}

const generatePassword = () => {
  return 'asdf1234';
};

type MemberFormType = z.infer<ReturnType<typeof addMemberSchema>>;

interface CreateMemberProps {
  onCancel?: () => void;
}

const CreateMember: React.FC<CreateMemberProps> = ({ onCancel }) => {
  const [addMember, { isLoading }] = useAddMemberMutation();
  const [error, setError] = useState('');
  const { id } = useParams();
  const { userId } = useRoleIds();
  const createUser = Number(id) === Number(userId);
  const loggedInRoleName = useSelector((state: RootState) => state?.user?.data?.username);
  const user = useSelector((state: RootState) => state.user);
  const { isOwner /* , isDownlineUser: isAgent */ } = useRoleCheck();
  const partnership = user?.data?.partnership ?? 1;
  // const casinoPartnership = user?.data?.casinoPartnership ?? partnership;
  // const parentCommission = user?.data?.parentCommision ?? 0;
  // Form setup
  const [passwordRevealTrigger, setPasswordRevealTrigger] = useState<number | undefined>(undefined);
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
    setValue,
    getValues,
  } = useForm<MemberFormType>({
    resolver: zodResolver(
      addMemberSchema({
        minPartnership: partnership,
        // minCasinoPartnership: casinoPartnership,
        isOwner,
        createUser,
      })
    ),
    defaultValues: {
      username: '',
      mobile: '',
      password: '',
      partnership: createUser ? 100 : undefined,
      // casinoPartnership: createUser ? 100 : undefined,
      creditLimit: undefined,
      // commission: isAgent ? parentCommission : 0,
      // transactionCode: '',
    },
    mode: 'onChange',
  });
  // Updated Fields (confirmPassword removed, transactionCode added)
  const fields: Field[] = [
    { label: 'Username', type: 'text', name: 'username', placeholder: 'Enter Username' },

    {
      label: 'Mobile Number',
      type: 'phone',
      name: 'mobile',
      placeholder: 'Enter Mobile Number',
    },
    {
      label: 'Password',
      type: 'password',
      name: 'password',
      placeholder: 'Enter Password',
    },
    {
      label: `Partnership ${createUser ? '' : `(can not be less than ${partnership})`} `,
      type: 'number',
      name: 'partnership',
      placeholder: 'Enter Partnership %',
      disable: createUser,
    },
    // {
    //   label: `Casino Partnership ${createUser ? '' : `(can not be less than ${casinoPartnership})`} `,
    //   type: 'number',
    //   name: 'casinoPartnership',
    //   placeholder: 'Enter Partnership %',
    //   disable: createUser,
    // },
    // {
    //   label: 'Commission (0 - 100)',
    //   type: 'number',
    //   name: 'commission',
    //   placeholder: 'Enter Commission %',
    //   disable: isAgent,
    // },
    {
      label: 'Deposit Amount',
      name: 'creditLimit',
      type: 'number',
      placeholder: 'Enter Deposit Amount',
    },

    // {
    //   label: 'Transaction Code',
    //   type: 'text',
    //   name: 'transactionCode',
    //   placeholder: 'Enter Transaction Code',
    // },
  ];

  const handleGeneratePassword = () => {
    const password = generatePassword();
    setValue('password', password, { shouldValidate: true, shouldDirty: true });
    setPasswordRevealTrigger((prev) => (prev ?? 0) + 1);
  };

  const handleCopyPassword = async () => {
    const password = getValues('password');
    if (!password) {
      showToastMessage('error', 'Nothing to copy. Generate or enter a password first.');
      return;
    }
    try {
      await navigator.clipboard.writeText(password);
      showToastMessage('success', 'Password copied to clipboard');
    } catch {
      showToastMessage('error', 'Failed to copy password');
    }
  };

  const onSubmit = async (data: MemberFormType) => {
    try {
      await addMember({
        username: data.username,
        // mobile: data.mobile,
        ...(data.mobile ? { mobile: data.mobile } : {}),
        password: data.password,
        roleId: Number(id),
        fromAccount: loggedInRoleName || 'ADMIN',
        partnership: createUser ? 100 : Number(data.partnership),
        // casinoPartnership: createUser ? 100 : Number(data.casinoPartnership),
        creditLimit: data.creditLimit,
        // commission: isAgent ? parentCommission : Number(data.commission),

        // transactionCode: data.transactionCode,
      }).unwrap();

      showToastMessage('success', 'Member Added Successfully!');
      onCancel?.();
      reset();
    } catch (err: any) {
      const msg = err?.data?.message || 'Failed to create member';
      setError(msg);
      showToastMessage('error', msg);
    }
  };
  // const error = error?.data?.message || 'Failed to create member';
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-1">
      {error && <ErrorBanner type="error" title="Error" message={error} />}
      {fields.map((field) => (
        <div key={field.name}>
          <CustomInput
            control={control}
            name={field.name}
            type={field.type}
            label={field.label}
            placeholder={field.placeholder}
            inputClassName="pr-10 text-grayish-blue !border-green !bg-green/10"
            labelClassName="text-green3 font-medium"
            maxLength={field.name === 'mobile' ? 10 : 20}
            disabled={field.disable}
            revealTrigger={field.name === 'password' ? passwordRevealTrigger : undefined}
            onChange={
              field.name === 'creditLimit'
                ? (e: any) => {
                    const val = e.target.value;
                    setValue('creditLimit', val === '' ? undefined : Number(val), {
                      shouldValidate: true,
                      shouldDirty: true,
                    });
                  }
                : undefined
            }
          />

          {field.name === 'password' && (
            <div className="flex justify-end gap-3 mt-1.5">
              <button
                type="button"
                onClick={handleGeneratePassword}
                className="flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs text-white bg-win-navy hover:bg-win-navy/90 transition"
              >
                <Wand2 size={14} />
                Generate Password
              </button>
              <button
                type="button"
                onClick={handleCopyPassword}
                className="flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs text-white bg-win-navy hover:bg-win-navy/90 transition"
              >
                <Copy size={14} />
                Copy
              </button>
            </div>
          )}
        </div>
      ))}

      {/* Buttons */}
      <div className="flex justify-end gap-4 mt-1 border-t border-green3 pt-2">
        <button
          type="button"
          onClick={() => {
            onCancel?.();
            reset();
          }}
          className="px-6 py-2 rounded-lg text-textcolor border border-green text-green hover:bg-green-50 hover:text-black"
        >
          Cancel
        </button>

        <SubmitButton type="submit" disabled={isLoading}>
          {isLoading ? 'Creating...' : 'Create'}
        </SubmitButton>
      </div>
    </form>
  );
};

export default CreateMember;
