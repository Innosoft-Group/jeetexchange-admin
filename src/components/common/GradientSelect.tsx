import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';
import { usePresence } from '@/hooks/usePresence';

interface GradientSelectProps {
  title?: string;
  filterOptions: string[];
  onFilterChange: (value: string) => void;
  defaultValue?: string;
  className?: string;
}

const GradientSelect: React.FC<GradientSelectProps> = ({
  title = 'Select',
  filterOptions,
  onFilterChange,
  defaultValue,
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const menu = usePresence(isOpen);
  const [selected, setSelected] = useState(defaultValue || filterOptions?.[0] || title);

  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, []);

  const handleSelect = (value: string) => {
    setSelected(value);
    onFilterChange(value);
    setIsOpen(false);
  };

  return (
    <div ref={dropdownRef} className={`relative min-w-[180px] ${className}`}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="
          w-full
          flex
          items-center
          justify-between
          gap-3
          px-4
          py-2.5
          rounded-xl
          bg-btn-gradient
          text-[#072C50]
          font-semibold
          shadow-md
          transition-all
          duration-300
          hover:shadow-lg
        "
      >
        <span className="truncate text-[14px]">{selected}</span>

        <ChevronDown
          size={18}
          className={`transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {menu.mounted && (
        <div
          className={`
            absolute
            left-0
            top-full
            mt-2
            w-full
            overflow-hidden
            rounded-xl
            border
            border-green
            bg-white
            shadow-xl
            z-50
            ${menu.className}
          `}
        >
          {filterOptions.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => handleSelect(option)}
              className={`
                w-full
                px-4
                py-2.5
                text-left
                text-sm
                text-[#072C50]
                hover:bg-[#EAAD07]/15
                transition-colors
                ${option === selected ? 'bg-[#EAAD07]/15 font-semibold' : ''}
              `}
            >
              {option}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default GradientSelect;
