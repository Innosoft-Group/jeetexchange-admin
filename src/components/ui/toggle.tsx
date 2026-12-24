import React from 'react';

interface ToggleProps {
  value: boolean | undefined;
  onChange?: (value: boolean) => void;
  activeColor?: string;
  inactiveColor?: string;
  disabled?: boolean;
}

const Toggle: React.FC<ToggleProps> = ({
  value,
  onChange,
  activeColor = 'bg-dark-green',
  inactiveColor = 'bg-light-gray',
  disabled = false,
}) => {
  return (
    <div
      onClick={() => onChange?.(!value)}
      className={`
        w-[42px] h-[22px] flex items-center rounded-full ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}
        transition-all duration-300 border border-brown1
          ${value ? ' bg-green3' : ' bg-light-gray'}

      `}
    >
      <div
        className={`
         w-[18px] h-[18px] rounded-full shadow-md transform transition-all duration-300
          ${value ? 'translate-x-5 bg-brown1' : 'translate-x-0 bg-white'}
        `}
      />
    </div>
  );
};

export default Toggle;
