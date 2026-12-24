import { ErrorBanner } from '@/components/common/ErrorBanner';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import SubmitButton from '@/components/ui/SubmitButton';
import { ApproveRejectModalData, ModalErrors } from '@/types';
import React from 'react';
import { Dispatch, SetStateAction } from 'react';
interface ApproveRejectedModalProps {
  actionType: 'Approved' | 'Rejected' | null;
  selectedRequest: {
    id: string;
    amount: number;
    username: string;
  } | null;
  onCancel: () => void;
  // remark: string;
  modalData: ApproveRejectModalData;
  setModalData: Dispatch<SetStateAction<ApproveRejectModalData>>;
  // onRemarkChange: (value: string) => void;
  onSubmit: (id: string, action: 'Approved' | 'Rejected', remark?: string) => void;
  errors: ModalErrors;
  dwError: string;
  isUpdaing: boolean;
}

const ApproveRejectedModal: React.FC<ApproveRejectedModalProps> = ({
  actionType,
  selectedRequest,
  onCancel,
  onSubmit,
  modalData,
  setModalData,
  errors,
  dwError,
  isUpdaing,
}) => {
  const disabled = !actionType || !selectedRequest;
  const { remark, transectionCode } = modalData;
  return (
    <div>
      {dwError && <ErrorBanner type="error" title="Error" message={dwError} />}
      <div className="flex flex-col gap-3 py-2">
        <Label className="text-textcolor">Requested Amount</Label>
        <Input
          type="text"
          value={selectedRequest?.amount}
          disabled={true}
          className="bg-green3/10 border-green font-semibold"
        />

        <Label className="text-textcolor">
          Remark {actionType === 'Approved' && '(Optional)'}{' '}
        </Label>
        <textarea
          className="w-full h-24 resize-none bg-green3/10 border-green rounded-lg px-3 py-1 text-textcolor"
          placeholder="Remark..."
          value={remark}
          onChange={(e) =>
            setModalData((prev) => ({
              ...prev,
              remark: e.target.value,
            }))
          }
          maxLength={200}
        />
        {errors.remark && <p className="text-red-600 text-sm font-medium">{errors.remark}</p>}

        {/* <Label className="text-textcolor">Transaction Password</Label>
        <Input
          type="text"
          placeholder="Enter Transaction Password"
          value={transectionCode}
          maxLength={5}
          className="bg-green3/10 border-green"
          onChange={(e) => {
            const numericValue = e.target.value.replace(/\D/g, '');
            setModalData((prev) => ({
              ...prev,
              transectionCode: numericValue,
            }));
          }}
          name="transaction-password"
          autoComplete="new-password"
          data-lpignore="true"
          data-1p-ignore="true"
        />
        {errors.transectionCode && (
          <p className="text-red-600 text-sm font-medium">{errors.transectionCode}</p>
        )} */}
      </div>
      <div className="flex justify-end gap-4 border-t pt-2 font-medium">
        <button
          className="px-6 py-2 rounded-lg border border-green text-textcolor hover:bg-green-50 transition  hover:text-black"
          onClick={onCancel}
        >
          Cancel
        </button>

        <SubmitButton
          disabled={disabled || isUpdaing}
          type="button"
          onClick={() => actionType && selectedRequest && onSubmit(selectedRequest?.id, actionType)}
        >
          Confirm
        </SubmitButton>
      </div>
    </div>
  );
};

export default ApproveRejectedModal;
