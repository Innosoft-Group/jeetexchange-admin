// components/Toggle.tsx
import React from 'react';

interface ToggleProps {
  value: boolean | undefined;
  onChange?: (value: boolean) => void;
  label?: string;
  disabled?: boolean;
}

const Toggle: React.FC<ToggleProps> = ({ value, onChange, label, disabled = false }) => {
  return (
    <div className="flex items-center gap-3">
      {label && <span className="text-sm font-medium text-black">{label}</span>}
      <div
        onClick={() => !disabled && onChange?.(!value)}
        className={`
          w-[42px] h-[22px] flex items-center rounded-full cursor-pointer 
          transition-all duration-300 
          ${value ? 'bg-brown' : 'bg-slate-300'}
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        `}
      >
        <div
          className={`
            w-[18px] h-[18px] rounded-full shadow-md transform transition-all duration-300
            ${value ? 'translate-x-[22px] bg-white' : 'translate-x-[2px] bg-white'}
          `}
        />
      </div>
    </div>
  );
};

export default Toggle;
