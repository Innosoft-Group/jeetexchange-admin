import { Sport } from '@/types';
import { HIDDEN_SPORTS, initialSports } from '@/utils/constent';
import React, { useEffect, useState } from 'react';
import { reactIcons } from '@/utils/icons';
import {
  useGetSportPermissionQuery,
  useUpdateSportPermissionMutation,
} from '@/store/api/DownlineApi';
import { useForm } from 'react-hook-form';
import { getErrorMessage, showToastMessage } from '@/utils';
import SubmitButton from '@/components/ui/SubmitButton';
import { ErrorBanner } from '@/components/common/ErrorBanner';

interface SportPermissionProps {
  selectedUser: {
    id: string;
    username: string;
  } | null;
  onCancel: () => void;
}

const SportPermission: React.FC<SportPermissionProps> = ({ selectedUser, onCancel }) => {
  const { data } = useGetSportPermissionQuery({ userId: selectedUser?.id });
  const [error, setError] = useState('');
  const [updateSportPermission, { isLoading: submitting }] = useUpdateSportPermissionMutation();

  const [sports, setSports] = useState<Sport[]>(initialSports);
  const visibleSports = sports.filter((s) => !HIDDEN_SPORTS.includes(s.name));
  // const [visiblePassword, setVisiblePassword] = useState(false);

  const {
    handleSubmit,
    // formState: { errors },
  } = useForm({
    // } = useForm<TransactionCodeForm>({
    // resolver: zodResolver(transactionCodeSchema),
    defaultValues: { transactionCode: '' },
  });

  // const togglePassword = () => setVisiblePassword(!visiblePassword);

  useEffect(() => {
    if (!data) return;

    if (!data.permission) {
      setSports((prev) => prev.map((s) => ({ ...s, active: true })));
      return;
    }

    const apiPermissions = data.permission.permission;

    setSports((prev) =>
      prev.map((sport) => {
        const match = apiPermissions.find(
          (p: any) => p.name.toLowerCase() === sport.name.toLowerCase()
        );
        return match ? { ...sport, active: match.allowed } : { ...sport, active: false };
      })
    );
  }, [data]);

  const toggleStatus = (id: number) => {
    setSports((prev) => prev.map((s) => (s.id === id ? { ...s, active: !s.active } : s)));
  };

  const onSubmit = async () => {
    // const onSubmit = async (formData: TransactionCodeForm) => {
    if (!selectedUser?.id) return;

    const payload = {
      // transactionCode: formData.transactionCode,
      data: sports.map((s) => ({
        name: s.name,
        allowed: s.active,
      })),
    };
    try {
      await updateSportPermission({ userId: selectedUser.id, body: payload }).unwrap();
      showToastMessage('success', 'Sport Update successfully');
      onCancel();
    } catch (err: unknown) {
      setError(getErrorMessage(err));
      showToastMessage('error', getErrorMessage(err));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="w-full">
      <div className="flex-start gap-2 font-medium py-4">
        <reactIcons.user2 className="h-6 w-6 p-0.5 rounded-full bg-light-gray" />
        <span className="text-textcolor">{selectedUser?.username ?? 'User Name'}</span>
      </div>
      {error && <ErrorBanner type="error" title="Error" message={error} />}
      <div className="grid grid-cols-12 font-semibold text-textcolor mb-3 px-4">
        <span className="col-span-2">S.No.</span>
        <span className="col-span-5">Name</span>
        <span className="col-span-3">Status</span>
        <span className="col-span-2">Action</span>
      </div>

      {visibleSports.map((sport, index) => (
        <div
          key={sport.id}
          className="grid grid-cols-12 items-center bg-green/15 border border-green rounded-xl py-2 px-4 mb-2"
        >
          <span className="col-span-2 text-textcolor font-medium">
            {String(index + 1).padStart(2, '0')}
          </span>

          <span className="col-span-5 text-blue cursor-pointer">{sport.name}</span>

          <span
            className={`col-span-3 flex items-center gap-2 px-2 py-1 w-fit rounded-full border ${
              sport.active ? 'bg-dark-green/10 border-green3/30' : 'bg-red-500/10 border-red-500/30'
            }`}
          >
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                sport.active ? 'bg-dark-green' : 'bg-red-700'
              }`}
            ></span>
            <span className={`${sport.active ? 'text-dark-green' : 'text-red-700'} font-medium`}>
              {sport.active ? 'Active' : 'Inactive'}
            </span>
          </span>

          <button
            type="button"
            onClick={() => toggleStatus(sport.id)}
            className={`col-span-2 w-12 h-6 rounded-full relative transition-all ${
              sport.active ? 'bg-blue' : 'bg-gray'
            }`}
          >
            <span
              className={`absolute top-1 left-1 h-4 w-4 rounded-full bg-white transition-all ${
                sport.active ? 'translate-x-6' : ''
              }`}
            ></span>
          </button>
        </div>
      ))}

      {/* <div className="space-y-1 mb-4 w-full">
        <Label>Transaction Code</Label>

        <div className="relative">
          <Input
            type={visiblePassword ? 'text' : 'password'}
            placeholder="Enter Transaction Code"
            maxLength={5}
            {...register('transactionCode')}
            className="pr-10"
          />

          <button
            type="button"
            onClick={togglePassword}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray hover:text-dark-gray"
          >
            {visiblePassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>

        {errors.transactionCode && (
          <p className="text-sm text-red-600">{errors.transactionCode.message}</p>
        )}
      </div> */}

      {/* ================= FOOTER BUTTONS ================= */}
      <div className="flex justify-end gap-4 mt-5 border-t pt-2 px-4">
        <button
          type="button"
          onClick={onCancel}
          className="px-6 py-2 rounded-lg border border-green text-textcolor hover:bg-green-50 hover:text-black"
        >
          Cancel
        </button>

        <SubmitButton type="submit" disabled={submitting}>
          {submitting ? 'Submitting...' : 'Submit'}
        </SubmitButton>
      </div>
    </form>
  );
};

export default SportPermission;
