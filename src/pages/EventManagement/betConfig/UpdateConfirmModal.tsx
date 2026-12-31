import { createPortal } from 'react-dom';
import { Loader2 } from 'lucide-react';
import { BET_CONFIG_FIELD_LABELS } from './constants';
import { BetConfigFormValues } from './validationSchema';

type FieldName = keyof BetConfigFormValues;

interface UpdateConfirmModalProps {
  sport: string;
  marketType: string;
  isEventScope: boolean;
  changedFields: FieldName[];
  savedValues: BetConfigFormValues;
  getNewValue: (field: FieldName) => number;
  isUpdating: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

const UpdateConfirmModal = ({
  sport,
  marketType,
  isEventScope,
  changedFields,
  savedValues,
  getNewValue,
  isUpdating,
  onConfirm,
  onCancel,
}: UpdateConfirmModalProps) =>
  // Portal to body: inside the (transformed) parent dialog `fixed` would only cover that dialog
  createPortal(
    <div
      data-confirmation-modal
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm pointer-events-auto"
      onClick={() => !isUpdating && onCancel()}
    >
      <div
        className="bg-white text-gray-800 rounded-2xl shadow-2xl max-w-md w-full p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="font-semibold text-lg">Save these changes?</h3>
        <p className="text-sm text-gray-500 mb-4">
          {sport} · {marketType} · {changedFields.length} change
          {changedFields.length > 1 ? 's' : ''}.{' '}
          {isEventScope
            ? 'This applies to this event only.'
            : 'This applies to every event of this sport and market type.'}
        </p>
        <ul className="divide-y divide-gray-200 mb-6 text-sm">
          {changedFields.map((f) => (
            <li key={f} className="flex justify-between gap-4 py-2">
              <span>{BET_CONFIG_FIELD_LABELS[f]}</span>
              <span className="font-medium">
                <span className="line-through text-gray-400 mr-2">{savedValues[f]}</span>
                {getNewValue(f)}
              </span>
            </li>
          ))}
        </ul>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={isUpdating}
            className="flex-1 px-4 py-2 rounded-xl border-green text-green3 hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isUpdating}
            className="flex-1 px-4 py-2 rounded-xl bg-brown1 text-white font-semibold hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isUpdating && <Loader2 className="animate-spin" size={16} />}
            Confirm and update
          </button>
        </div>
      </div>
    </div>,
    document.body
  );

export default UpdateConfirmModal;
