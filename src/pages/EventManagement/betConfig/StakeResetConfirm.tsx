import { Loader2 } from 'lucide-react';

interface StakeResetConfirmProps {
  sport: string;
  marketType: string;
  isResetting: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

const StakeResetConfirm = ({
  sport,
  marketType,
  isResetting,
  onConfirm,
  onCancel,
}: StakeResetConfirmProps) => (
  <div className="mb-3 rounded-xl bg-destructive/10 p-3 text-sm">
    <p className="mb-3">
      Clear saved stakes for{' '}
      <b>
        {sport} · {marketType}
      </b>
      ? Stakes will follow the live feed, then the platform default. Other settings are not changed.
    </p>
    <div className="flex gap-2">
      <button
        type="button"
        onClick={onConfirm}
        disabled={isResetting}
        className="flex items-center gap-2 px-4 py-1.5 rounded-xl bg-destructive text-white font-semibold hover:bg-destructive/90 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isResetting && <Loader2 className="animate-spin" size={14} />}
        Reset stakes
      </button>
      <button
        type="button"
        onClick={onCancel}
        disabled={isResetting}
        className="px-4 py-1.5 rounded-xl border-green text-green3 hover:bg-gray-300 disabled:opacity-50"
      >
        Cancel
      </button>
    </div>
  </div>
);

export default StakeResetConfirm;
