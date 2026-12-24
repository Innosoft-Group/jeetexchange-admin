import React, { useState } from 'react';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Copy, Wand2 } from 'lucide-react';
import CustomInput from '@/components/common/CustomInput';
import { useMembersChangePasswordMutation } from '@/store/api/commonApi';
import { changePasswordSchema } from '@/utils/validation';
import { showToastMessage } from '@/utils';
import { useRoleUserChangePasswordMutation } from '@/store/api/rolesApi';

const STATIC_PASSWORD = 'asdf1234';

const generatePassword = () => STATIC_PASSWORD;

interface ChangePasswordProps {
  selectedUser: {
    id: string;
    username: string;
  } | null;
  onCancel: () => void;
  isRoleUser?: boolean;
}

type FormValues = z.infer<typeof changePasswordSchema>;

const ChangePassword: React.FC<ChangePasswordProps> = ({
  selectedUser,
  onCancel,
  isRoleUser = false,
}) => {
  const [membersChangePassword, { isLoading }] = useMembersChangePasswordMutation();
  const [roleUserChangePassword, { isLoading: isRoleLoading }] =
    useRoleUserChangePasswordMutation();

  const {
    handleSubmit,
    formState: { errors },
    control,
    setValue,
    getValues,
  } = useForm<FormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      newPassword: '',
      confirmPassword: '',
      // transactionCode: '',
    },
  });

  const [isGenerated, setIsGenerated] = useState(false);

  const handleGeneratePassword = () => {
    const password = generatePassword();
    setValue('newPassword', password, { shouldValidate: true, shouldDirty: true });
    setValue('confirmPassword', password, { shouldValidate: true, shouldDirty: true });
    setIsGenerated(true);
  };

  const handleCopyPassword = async () => {
    const password = getValues('newPassword');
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

  const onSubmit = async (values: FormValues) => {
    try {
      if (isRoleUser) {
        await roleUserChangePassword({
          id: selectedUser!.id,
          newPassword: values.newPassword,
          // transactionCode: values.transactionCode,
        }).unwrap();
      } else {
        await membersChangePassword({
          id: selectedUser!.id,
          newPassword: values.newPassword,
          // transactionCode: values.transactionCode,
        }).unwrap();
      }
      showToastMessage('success', 'Password Successfully Changed!');
      onCancel();
    } catch (err) {
      let msg = 'Failed to create member';
      if (err && typeof err === 'object' && 'data' in err) {
        msg = (err as any)?.data?.message || msg;
      }
      showToastMessage('error', msg);
    }
  };

  const passwordFields = [
    {
      name: 'newPassword',
      label: 'New Password',
      placeholder: 'Enter new password',
      type: isGenerated ? 'text' : 'password',
    },
    {
      name: 'confirmPassword',
      label: 'Confirm Password',
      placeholder: 'Confirm new password',
      type: isGenerated ? 'text' : 'password',
    },
    // {
    //   name: 'transactionCode',
    //   label: 'Transaction Password',
    //   placeholder: 'Enter Transaction Password',
    //   type: 'number',
    // },
  ];

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={handleGeneratePassword}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm text-white bg-win-navy hover:bg-win-navy/90 transition"
        >
          <Wand2 size={16} />
          Generate Password
        </button>
        <button
          type="button"
          onClick={handleCopyPassword}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm text-white bg-win-navy hover:bg-win-navy/90 transition"
        >
          <Copy size={16} />
          Copy
        </button>
      </div>

      {passwordFields.map((field) => (
        <CustomInput
          key={field.name}
          name={field.name as keyof FormValues}
          label={field.label}
          placeholder={field.placeholder}
          type={field.type}
          control={control}
          error={errors[field.name as keyof FormValues]}
          className="w-full"
          inputClassName="bg-white/10 w-full"
          labelClassName="font-medium text-base"
        />
      ))}

      <div className="flex justify-end gap-4 border-t border-green3 pt-2">
        <button
          type="button"
          className="px-6 py-2 rounded-lg border border-green text-green hover:bg-green-50 transition"
          onClick={() => onCancel()}
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={isRoleUser ? isRoleLoading : isLoading}
          className="px-6 py-2 rounded-lg bg-green text-white hover:bg-green-600 transition disabled:opacity-50"
        >
          {(isRoleUser ? isRoleLoading : isLoading) ? 'Updating...' : 'Submit'}
        </button>
      </div>
    </form>
  );
};

export default ChangePassword;
