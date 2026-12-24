import { Minus, Plus } from 'lucide-react';

interface ToggleButtonProps {
  isOpen: boolean;
  onClick: () => void;
}

const ToggleButton = ({ isOpen, onClick }: ToggleButtonProps) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={isOpen ? 'Collapse' : 'Expand'}
    className="mx-auto flex h-6 w-6 items-center justify-center rounded border border-green3 bg-white text-textcolor transition-colors hover:bg-green3 hover:text-white"
  >
    {isOpen ? <Minus size={13} strokeWidth={2.5} /> : <Plus size={13} strokeWidth={2.5} />}
  </button>
);

export default ToggleButton;
