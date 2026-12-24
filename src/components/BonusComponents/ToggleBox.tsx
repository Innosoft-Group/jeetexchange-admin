import React from 'react';
import Toggle from '../ui/toggle';
interface ToggleBoxProps {
  heading: string;
  subheading?: string;
  enabled: boolean;
  disable?: boolean;
  onToggle: (enabled: boolean) => void;
}
const ToggleBox: React.FC<ToggleBoxProps> = ({
  heading,
  subheading,
  enabled,
  disable = false,
  onToggle,
}) => {
  return (
    <div className=" flex items-center justify-between p-4 bg-white rounded-lg shadow-md shadow-black/30">
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-gray-900">{heading}</h3>
        {subheading && <p className="text-xs text-gray ">{subheading}</p>}
      </div>
      {disable ? (
        <Toggle value={enabled} disabled />
      ) : (
        <Toggle value={enabled} onChange={onToggle} />
      )}
    </div>
  );
};

export default ToggleBox;
