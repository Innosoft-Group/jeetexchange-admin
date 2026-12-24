import SubmitButton from '@/components/ui/SubmitButton';
import { useChangeStatusMutation } from '@/store/api/DownlineApi';
import { StatusType } from '@/types';
import { getErrorMessage, showToastMessage } from '@/utils';
import { STATUS_OPTIONS } from '@/utils/constent';
import React, { useEffect, useState } from 'react';

interface ChangeStatusProps {
  selectedUser: {
    id: string;
    username: string;
    status?: string;
  } | null;
  onCancel: () => void;
}

const ChangeStatus: React.FC<ChangeStatusProps> = ({ selectedUser, onCancel }) => {
  const [statusSelected, setStatusSelected] = useState<StatusType>('Active');

  useEffect(() => {
    if (!selectedUser?.status) return;
    const mappedStatus = (() => {
      switch (selectedUser.status) {
        case 'active':
          return 'Active';
        case 'inactive':
          return 'Inactive';
        case 'suspended':
          return 'Suspended';
        case 'bet_lock':
          return 'BetLock';
        default:
          return 'Active';
      }
    })();
    setStatusSelected(mappedStatus as StatusType);
  }, [selectedUser]);
  const [changeStatus, { isLoading }] = useChangeStatusMutation();

  const handleSubmit = async () => {
    if (!selectedUser) return;

    try {
      await changeStatus({
        userId: Number(selectedUser.id),
        status: statusSelected,
      }).unwrap();
      showToastMessage('success', 'Change Status Successfully!');
      onCancel();
    } catch (error) {
      showToastMessage('success', getErrorMessage(error));
    }
  };

  return (
    <div className="w-full bg-white p-2 rounded-lg">
      <p className="font-medium mb-3">New Status</p>

      <div className="flex items-center gap-4 flex-wrap">
        {STATUS_OPTIONS.map((item) => {
          const isSelected = statusSelected === item.value;
          return (
            <div
              key={item.value}
              onClick={() => setStatusSelected(item.value)}
              className={`cursor-pointer px-4 py-2 rounded-lg flex items-center gap-2  text-${item.color}`}
            >
              <div
                className={`w-3 h-3 rounded-full ${isSelected ? `bg-${item.color}` : `border border-black p-1`}`}
              ></div>
              {item.label}
            </div>
          );
        })}
      </div>

      <div className="flex justify-end gap-4 mt-5 border-t pt-2">
        <button
          onClick={onCancel}
          className="px-6 py-2 rounded-lg border border-green  hover:bg-green-50 text-black"
        >
          Cancel
        </button>

        <SubmitButton onClick={handleSubmit} disabled={isLoading}>
          {isLoading ? 'Submitting...' : 'Submit'}
        </SubmitButton>
      </div>
    </div>
  );
};

export default ChangeStatus;
