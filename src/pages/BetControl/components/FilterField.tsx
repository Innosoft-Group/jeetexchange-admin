import { ReactNode } from 'react';

interface FilterFieldProps {
  label: string;
  children: ReactNode;
  htmlFor?: string;
  className?: string;
}

const FilterField = ({ label, children, htmlFor, className }: FilterFieldProps) => (
  <div className={`space-y-1.5 ${className || ''}`}>
    <label htmlFor={htmlFor} className="block text-xs font-medium text-dark-gray">
      {label}
    </label>
    {children}
  </div>
);

export default FilterField;
