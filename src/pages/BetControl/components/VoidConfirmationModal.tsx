import { useEffect, useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Modal } from '@/components/common/Modal';
import { BET_VOID_REASONS } from '../constants';
import SelectField from './SelectField';

interface VoidConfirmationModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  isLoading?: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void;
}

const VoidConfirmationModal = ({
  open,
  title,
  description,
  confirmLabel,
  isLoading,
  onClose,
  onConfirm,
}: VoidConfirmationModalProps) => {
  const [reason, setReason] = useState('ALL');
  const [remarks, setRemarks] = useState('');

  useEffect(() => {
    if (!open) {
      setReason('ALL');
      setRemarks('');
    }
  }, [open]);

  const selectedReason = reason === 'ALL' ? '' : reason;
  const fullReason = [selectedReason, remarks.trim()].filter(Boolean).join(' - ');

  return (
    <Modal open={open} onOpenChange={onClose} title={title} closeBtn={<X />} style="max-w-lg">
      <div className="space-y-4 pt-3">
        <div className="rounded-lg border border-yellow-700/30 bg-yellow-700/10 p-3">
          <div className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-5 w-5 text-yellow-700" />
            <p className="text-sm text-dark-gray">{description}</p>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-dark-gray">Reason *</label>
          <SelectField
            value={reason}
            placeholder="Select reason"
            onChange={setReason}
            options={[
              { label: 'Select reason', value: 'ALL' },
              ...BET_VOID_REASONS.map((item) => ({ label: item, value: item })),
            ]}
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-dark-gray">Remarks</label>
          <Textarea
            value={remarks}
            onChange={(event) => setRemarks(event.target.value)}
            placeholder="Add optional audit notes"
            className="min-h-24 bg-white border-purple focus-visible:ring-green"
          />
        </div>

        <div className="flex justify-end gap-2 border-t border-purple3 pt-3">
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button
            className="bg-danger hover:bg-danger/90"
            onClick={() => onConfirm(fullReason)}
            disabled={!selectedReason || isLoading}
          >
            {isLoading ? 'Processing...' : confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default VoidConfirmationModal;
