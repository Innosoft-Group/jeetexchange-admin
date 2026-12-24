import { Loader2 } from 'lucide-react';
import { FixtureItem } from '../types';

interface FixtureCloseModalProps {
  fixtures: FixtureItem[];
  isLoading: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

const FixtureCloseModal = ({
  fixtures,
  isLoading,
  onConfirm,
  onCancel,
}: FixtureCloseModalProps) => {
  const isBulk = fixtures.length > 1;

  return (
    <div className="px-5 flex flex-col gap-5">
      <p>
        Are you sure you want to close{' '}
        <span className="font-semibold">
          {isBulk ? `${fixtures.length} selected fixtures` : fixtures[0]?.name}
        </span>
        ? <span className="text-red-text">This cannot be undone.</span>
      </p>

      {isBulk && (
        <ul className="max-h-48 overflow-y-auto text-sm divide-y divide-gray-200 border rounded-xl px-3">
          {fixtures.map((f) => (
            <li key={f.id} className="py-1.5">
              {f.name}
            </li>
          ))}
        </ul>
      )}

      <div className="flex justify-end gap-4 border-t pt-2 font-medium">
        <button
          type="button"
          className="px-6 py-2 rounded-xl border-green text-green3 hover:bg-gray-300 disabled:opacity-50"
          onClick={onCancel}
          disabled={isLoading}
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={isLoading}
          className="flex items-center gap-2 px-6 py-2 rounded-lg bg-destructive text-white hover:bg-destructive/90 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading && <Loader2 className="animate-spin" size={16} />}
          Close
        </button>
      </div>
    </div>
  );
};

export default FixtureCloseModal;
