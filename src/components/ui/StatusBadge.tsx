import React from 'react';

type StatusBadgeProps = {
  isActive: boolean;
  onToggle?: () => void;
  removebg?: boolean;
  disabled?: boolean;
};

const statusColor = {
  active: 'text-dark-green bg-light',
  inactive: 'bg-red-100 text-red-600',
};

const dotColor = {
  active: 'bg-dark-green',
  inactive: 'bg-red-500',
};

const StatusBadge: React.FC<StatusBadgeProps> = ({
  isActive,
  onToggle,
  removebg = false,
  disabled = false,
}) => {
  const statusKey = isActive ? 'active' : 'inactive';

  return (
    <>
      {onToggle ? (
        <div
          className={`flex items-center gap-4 rounded-lg border w-[70px] ${!isActive ? 'border-dark-green' : 'border-red-500'}`}
        >
          <button
            onClick={onToggle}
            disabled={disabled}
            className={`px-2 py-1 w-full text-xs sm:text-sm ${!isActive ? 'bg-light text-dark-green' : 'bg-red-100 text-red-600'} rounded-lg  disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {isActive ? 'Inactive' : 'Active'}
          </button>
        </div>
      ) : (
        <div
          className={`flex items-center gap-4 rounded-lg border w-fit ${removebg ? 'border-none' : isActive ? 'border-dark-green' : 'border-red-500'}`}
        >
          <div
            className={`flex items-center gap-2 px-2 py-1 w-fit rounded-lg  text-xs sm:text-sm
       ${statusColor[statusKey]} `}
          >
            <div className={`w-2 h-2 rounded-full  ${dotColor[statusKey]}`} />
            {isActive ? 'Active' : 'Inactive'}
          </div>
        </div>
      )}
    </>
  );
};

export default StatusBadge;
