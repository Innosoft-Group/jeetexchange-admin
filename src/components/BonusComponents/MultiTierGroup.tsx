import { Plus } from 'lucide-react';
import React from 'react';
import { useFieldArray, UseFormReturn } from 'react-hook-form';
import { BonusTierRow } from './BonusTierRow';

interface MultiTierBonusProps {
  form: UseFormReturn<any>;
}
const MultiTierGroup: React.FC<MultiTierBonusProps> = ({ form }) => {
  const { control } = form;

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'refillTiers',
  });

  const addTier = () => {
    append({
      minDeposit: 0,
      maxDeposit: 0,
      bonusPercentage: 0,
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">Default Bonus Percentage</h2>
        <button
          type="button"
          onClick={addTier}
          className="flex items-center gap-2 px-4 py-2 border-2 border-green text-green rounded-lg hover:bg-green hover:text-white transition font-medium text-sm"
        >
          <Plus className="w-4 h-4" />
          Add Tier
        </button>
      </div>

      <div className="space-y-4     ">
        {fields.map((field, index) => (
          <BonusTierRow
            key={field.id}
            control={control}
            index={index}
            onRemove={() => remove(index)}
            showRemove={fields.length > 1}
          />
        ))}

        {fields.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <p>No tiers added yet. Click "Add Tier" to get started.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MultiTierGroup;
