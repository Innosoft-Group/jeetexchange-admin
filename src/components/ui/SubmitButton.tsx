import clsx from 'clsx';
import React from 'react';
type LoadingButtonProps = {
  type?: 'button' | 'submit' | 'reset';
  isLoading?: boolean;
  disabled?: boolean;
  children: React.ReactNode;
  onClick?: () => void;
  /** Smaller padding / text (e.g. inside modals) */
  compact?: boolean;
};
const SubmitButton: React.FC<LoadingButtonProps> = ({
  type = 'button',
  isLoading = false,
  disabled = false,
  children,
  onClick,
  compact = false,
}) => {
  const isDisabled = disabled || isLoading;
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={isDisabled}
      className={clsx(
        compact ? 'px-4 py-2 text-sm' : 'px-6 py-4',
        'rounded-lg font-medium transition-all flex items-center justify-center gap-2',
        'bg-btn-gradient hover:opacity-90 text-[#072C50] font-semibold',
        {
          'opacity-60 cursor-not-allowed': isDisabled,
          'active:scale-[0.97]': !isDisabled,
        }
      )}
    >
      {isLoading && (
        <span className="h-4 w-4 border-2 border-[#072C50] border-t-transparent rounded-full animate-spin" />
      )}
      <span>{isLoading ? 'Saving...' : children}</span>
    </button>
  );
};

export default SubmitButton;
