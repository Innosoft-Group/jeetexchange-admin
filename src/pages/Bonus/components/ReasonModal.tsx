import { Button } from '@/components/ui/button';
import React from 'react';
import ReactDOM from 'react-dom';

interface ConfirmModalProps {
  loading: boolean;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  message?: string;
  isReason: boolean;
  reason: string;
  setReason: (reason: string) => void;
}

const ConfirmModal: React.FC<ConfirmModalProps> = ({
  loading,
  isOpen,
  onClose,
  onConfirm,
  message = '',
  isReason,
  reason,
  setReason,
}) => {
  if (!isOpen) return null;

  return ReactDOM.createPortal(
    <div
      className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-lg shadow-lg p-6 w-[480px] text-center border border-primary-tab"
      >
        {isReason ? (
          <div className="flex flex-col gap-y-5 p-6 bg-white text-black">
            <div className="text-center mb-1">
              <h3 className="text-xl font-semibold">Enter Reason</h3>
              <p className="text-sm mt-1">Please provide a reason for this action</p>
            </div>

            <div className="flex flex-col gap-y-2">
              <textarea
                rows={4}
                className="border-2 border-primary-tab/90 rounded-lg px-4 py-3 outline-none focus:border-primary-tab focus:ring-2 focus:ring-primary-tab/80 transition-all resize-none"
                placeholder="Type your reason here..."
                value={reason}
                maxLength={100}
                onChange={(e) => {
                  const value = e.target.value;
                  if (/^[a-zA-Z0-9\s.,!?'"()-]*$/.test(value) || value === '') setReason(value);
                }}
              />
              <div className="text-right text-xs text-gray-500">{reason.length}/100 characters</div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Button
                onClick={() => {
                  setReason('');
                  onClose();
                }}
                disabled={loading}
                variant="destructive"
              >
                Cancel
              </Button>

              <Button
                onClick={() => {
                  onConfirm();
                }}
                disabled={!reason.trim() || loading}
                variant="green"
                className="transition-all hover:opacity-90"
              >
                {loading ? (
                  <>
                    Submitting...
                    <span className="ml-2 inline-block h-3.5 w-3.5 rounded-full border-2 border-b-white border-black animate-spin" />
                  </>
                ) : (
                  'Submit'
                )}
              </Button>
            </div>
          </div>
        ) : (
          <>
            <h2 className="text-2xl font-semibold mb-6 text-black">{message}</h2>
            <div className="flex justify-between gap-4">
              <Button disabled={loading} variant="destructive" onClick={onClose}>
                No
              </Button>
              <Button disabled={loading} variant="green" onClick={onConfirm}>
                {loading ? (
                  <>
                    Saving...
                    <span className="ml-2 inline-block rounded-full border-2 border-b-white border-black p-1.5 self-center animate-spin" />
                  </>
                ) : (
                  'Yes'
                )}
              </Button>
            </div>
          </>
        )}
      </div>
    </div>,
    document.body
  );
};

export default ConfirmModal;
