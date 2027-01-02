import React, { useState, useEffect, useRef } from 'react';
import { usePresence } from '@/hooks/usePresence';
import { IoEllipsisVerticalCircleOutline } from 'react-icons/io5';

export interface Option {
  label: React.ReactNode;
  icon?: React.ReactNode | string;
  onClick: () => void;
  img?: string;
}

interface ActionButtonProps {
  options: Option[];
  id: string | number;
  openId: string | number | null;
  setOpenId: (id: string | number | null) => void;
}
const ActionButton: React.FC<ActionButtonProps> = ({ options, id, openId, setOpenId }) => {
  const isOpen = openId === id;
  const menu = usePresence(isOpen);
  const containerRef = useRef<HTMLDivElement>(null);

  const toggleMenu = () => {
    setOpenId(isOpen ? null : id);
  };

  // ⬅️ CLICK OUTSIDE LOGIC
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpenId(null);
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, setOpenId]);

  return (
    <div ref={containerRef} className="">
      <IoEllipsisVerticalCircleOutline className="w-6 h-6 cursor-pointer" onClick={toggleMenu} />

      {menu.mounted && (
        <div
          className={`absolute z-50 right-2 w-48 bg-white rounded-lg shadow-md mt-0.5 border border-gray-200 ${menu.className}`}
        >
          {options.map(({ label, icon, onClick, img }, idx) => (
            <div
              key={idx}
              onClick={() => {
                onClick();
                setOpenId(null);
              }}
              className="flex items-center gap-2 p-2 text-[#072C50] hover:bg-[#EAAD07]/10 cursor-pointer"
            >
              {icon && <span className="text-lg">{icon}</span>}
              {img && <img src={img} alt="" className="h-5 w-5" />}
              {label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ActionButton;
