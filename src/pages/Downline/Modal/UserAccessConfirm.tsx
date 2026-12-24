import SubmitButton from '@/components/ui/SubmitButton';
import { useChangeUserAccessMutation } from '@/store/api/DownlineApi';
import { getErrorMessage, showToastMessage } from '@/utils';
import React from 'react';

interface UserAccessConfirmProps {
  selectedUser: {
    id: string;
    username: string;
    isVerified?: boolean;
  } | null;
  onCancel: () => void;
}

const UserAccessConfirm: React.FC<UserAccessConfirmProps> = ({ selectedUser, onCancel }) => {
  const [changeUserAccess, { isLoading }] = useChangeUserAccessMutation();

  const handleSubmit = async () => {
    if (!selectedUser) return;

    try {
      await changeUserAccess({ userId: selectedUser.id }).unwrap();
      showToastMessage('success', 'User access updated successfully!');
      onCancel();
    } catch (error) {
      showToastMessage('error', getErrorMessage(error));
    }
  };

  return (
    <div className="w-full bg-white p-2 rounded-lg">
      <p className="text-center text-base mb-3">
        Are you sure you want to {selectedUser?.isVerified ? 'revoke' : 'grant'} new user access
        for <span className="font-medium">{selectedUser?.username}</span>?
      </p>

      <div className="flex justify-end gap-4 mt-5 border-t pt-2">
        <button
          onClick={onCancel}
          className="px-6 py-2 rounded-lg border border-green  hover:bg-green-50 text-black"
        >
          Cancel
        </button>

        <SubmitButton onClick={handleSubmit} disabled={isLoading}>
          {isLoading ? 'Submitting...' : 'Confirm'}
        </SubmitButton>
      </div>
    </div>
  );
};

export default UserAccessConfirm;
