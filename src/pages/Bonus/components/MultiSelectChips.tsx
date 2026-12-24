// components/MultiSelectChips.tsx
import React from 'react';
import { X } from 'lucide-react';

interface Item {
  label: string;
  value: number;
}
interface MultiSelectChipsProps {
  label: string;
  selectedItems: number[];
  availableItems: Item[];
  onChange: (items: number[]) => void;
  className?: string;
  disabled?: boolean;
}

const MultiSelectChips: React.FC<MultiSelectChipsProps> = ({
  label,
  selectedItems,
  availableItems,
  onChange,
  className = '',
  disabled = false,
}) => {
  const toggleItem = (item: number) => {
    if (selectedItems.includes(item)) {
      onChange(selectedItems.filter((i) => i !== item));
    } else {
      onChange([...selectedItems, item]);
    }
  };

  return (
    <div className={`w-full ${className}`}>
      <label className="block text-sm font-medium text-textcolor mb-2">{label}</label>
      <div className="flex flex-wrap gap-2 p-3 border border-slate-500 rounded-lg min-h-[50px]">
        {availableItems.map(({ label, value }) => {
          const isSelected = selectedItems.includes(value);
          return (
            <button
              key={value}
              type="button"
              onClick={() => toggleItem(value)}
              disabled={disabled}
              className={`disabled:opacity-70
                px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
                flex items-center gap-2
                ${isSelected ? 'bg-green3 text-white' : 'bg-white text-gray-700 hover:bg-gray-200'}
              `}
            >
              {label}
              {isSelected && <X size={14} />}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default MultiSelectChips;
