import { useEffect, useState } from 'react';
import { Modal } from '@/components/common/Modal';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { useUpdateMatchOddsCommissionConfigMutation } from '@/store/api/matchOddsCommissionApi';
import { handleApiError } from '@/store/api/apiErrorHandler';
import { showToastMessage } from '@/utils';
import { MatchOddsCommissionConfig } from '@/types';

interface EditCommissionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  config?: MatchOddsCommissionConfig;
}

const toDateTimeLocal = (value: string | null) => {
  if (!value) return '';
  const date = new Date(value);
  const offsetMs = date.getTimezoneOffset() * 60 * 1000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
};

const EditCommissionModal = ({ open, onOpenChange, config }: EditCommissionModalProps) => {
  const [enabled, setEnabled] = useState(false);
  const [commissionPercent, setCommissionPercent] = useState('0');
  const [effectiveFrom, setEffectiveFrom] = useState('');

  const [updateConfig, { isLoading }] = useUpdateMatchOddsCommissionConfigMutation();

  useEffect(() => {
    if (!open) return;
    setEnabled(config?.enabled ?? false);
    setCommissionPercent(config?.commissionPercent ?? '0');
    setEffectiveFrom(
      toDateTimeLocal(config?.effectiveFrom ?? null) || toDateTimeLocal(new Date().toISOString())
    );
  }, [open, config]);

  const handleSave = async () => {
    if (!effectiveFrom) {
      showToastMessage('error', 'Please select an effective from date & time');
      return;
    }

    try {
      await updateConfig({
        enabled,
        commissionPercent: Number(commissionPercent),
        effectiveFrom: new Date(effectiveFrom).toISOString(),
      }).unwrap();
      showToastMessage('success', 'Match odds commission setting updated!');
      onOpenChange(false);
    } catch (err) {
      handleApiError(err, 'Failed to update commission setting');
    }
  };

  return (
    <Modal open={open} onOpenChange={onOpenChange} title="Edit Commission Setting">
      <div className="space-y-5 p-2">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-textcolor">Enable Commission</p>
            <p className="text-xs text-gray-500">Turn match odds commission on or off</p>
          </div>
          <Switch checked={enabled} onCheckedChange={setEnabled} />
        </div>

        <div>
          <label className="text-sm font-medium text-textcolor">Commission Percent (%)</label>
          <input
            type="number"
            min={0}
            max={100}
            step={0.01}
            value={commissionPercent}
            onChange={(e) => {
              const value = e.target.value.replace(/^0+(?=\d)/, '');
              setCommissionPercent(value);
            }}
            className="mt-2 w-full rounded-lg border border-green px-3 py-2 text-sm bg-[#F6FFF8] outline-none"
          />
        </div>

        <div>
          <label className="text-sm font-medium text-textcolor">Effective From</label>
          <input
            type="datetime-local"
            value={effectiveFrom}
            onChange={(e) => setEffectiveFrom(e.target.value)}
            className="mt-2 w-full rounded-lg border border-green px-3 py-2 text-sm bg-[#F6FFF8] outline-none"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={isLoading}>
            {isLoading ? 'Saving...' : 'Save'}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default EditCommissionModal;
