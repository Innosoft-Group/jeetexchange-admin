/* eslint-disable react/prop-types */
import { ChevronDown } from 'lucide-react';
import { Collapse } from '@/components/ui/collapse';
import React, { useState, useCallback, useMemo } from 'react';

interface SubCategory {
  id: number;
  name: string;
  children?: SubCategory[];
}

interface NestedCheckboxProps {
  categoryKey: string;
  currentId?: number;
  subCategories?: SubCategory[];
  selectedIds: number[];
  onSelectionChange: (ids: number[]) => void;
  level?: number;
  isDisabled?: boolean;
}

const NestedCheckbox: React.FC<NestedCheckboxProps> = ({
  categoryKey,
  currentId,
  subCategories = [],
  selectedIds,
  onSelectionChange,
  level = 0, // track depth
  isDisabled = false,
}) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(false); // Expand top level by default

  // Function to recursively collect all IDs (including intermediate parents) within this subtree
  const collectAllIds = useCallback((subs: SubCategory[]): number[] => {
    return subs.flatMap((s) =>
      s.children && s.children.length > 0 ? [s.id, ...collectAllIds(s.children)] : [s.id]
    );
  }, []);

  const allSubIdsOfChildren = useMemo(
    () => collectAllIds(subCategories),
    [subCategories, collectAllIds]
  );

  const allSubIds = useMemo(
    () => (currentId !== undefined ? [currentId, ...allSubIdsOfChildren] : allSubIdsOfChildren),
    [currentId, allSubIdsOfChildren]
  );

  const selectedInThisCategory = useMemo(
    () => allSubIds.filter((id) => selectedIds.includes(id)),
    [allSubIds, selectedIds]
  );

  const selectionsCount = selectedInThisCategory.length;
  const isFullySelected = selectionsCount === allSubIds.length;
  const isPartiallySelected = selectionsCount > 0 && selectionsCount < allSubIds.length;
  const isAnySelected = selectionsCount > 0;

  // Toggles a single leaf item, uses ID
  const toggleItemSelection = useCallback(
    (id: number) => {
      let newSelections: number[];
      if (selectedIds.includes(id)) {
        newSelections = selectedIds.filter((itemId) => itemId !== id);
      } else {
        newSelections = [...selectedIds, id];
      }
      onSelectionChange(newSelections);
    },
    [selectedIds, onSelectionChange]
  );

  const toggleAllSubCategories = useCallback(() => {
    const isCurrentlyFullySelected = isFullySelected;
    let newSelections: number[];

    if (isCurrentlyFullySelected) {
      newSelections = selectedIds.filter((id) => !allSubIds.includes(id));
    } else {
      const currentUniqueSelections = new Set<number>(selectedIds);
      allSubIds.forEach((id) => currentUniqueSelections.add(id));
      newSelections = Array.from(currentUniqueSelections);
    }
    onSelectionChange(newSelections);
  }, [isFullySelected, selectedIds, allSubIds, onSelectionChange]);

  let parentCheckboxClass = '';
  if (isFullySelected) {
    parentCheckboxClass = 'accent-primary-tab border-primary-tab';
  } else if (isPartiallySelected) {
    parentCheckboxClass = 'accent-gray-400 border-gray-300';
  } else {
    parentCheckboxClass = 'accent-gray-400 border-gray-300';
  }

  return (
    <div
      className={` bg-white w-full rounded-lg ${
        level > 0 ? 'ml-4 mt-2' : ' border border-primary-tab shadow-lg'
      }`}
    >
      {/* Category Header */}
      <button
        type="button"
        className={`w-full flex justify-between items-center text-left py-2 px-3 transition duration-200 ${
          level > 0 ? '' : 'bg-primary-tab/50 hover:bg-primary-tab rounded-lg'
        }`}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div
          className={`flex items-center space-x-3 font-semibold text-gray-700 ${
            isDisabled ? 'pointer-events-none' : ''
          }`}
        >
          {/* Parent Checkbox */}
          <input
            type="checkbox"
            checked={isAnySelected}
            onChange={(e) => {
              e.stopPropagation();
              toggleAllSubCategories();
            }}
            className={`flex-shrink-0 rounded w-4 h-4 transition duration-150 focus:ring-0 focus:outline-none border-2 cursor-pointer ${parentCheckboxClass}`}
          />
          <span className="text-gray-800 uppercase text-sm tracking-wider">
            {categoryKey} ({selectionsCount}/{allSubIds.length})
          </span>
        </div>
        <span
          className={`text-gray-500 transition-transform text-lg ${
            isExpanded ? 'rotate-180' : 'rotate-0'
          }`}
        >
          {<ChevronDown size={20} />}
        </span>
      </button>

      {/* Sub-Categories List */}
      <Collapse open={isExpanded}>
        <ul className="px-4 space-y-1">
          {subCategories.map((subCat) => {
            // Check selection using ID
            const isSelected = selectedIds.includes(subCat.id);
            return (
              <li key={subCat.id} className="w-full">
                {subCat.children && subCat.children.length > 0 ? (
                  // Recursive call for deeper level (Non-leaf node)
                  <NestedCheckbox
                    categoryKey={subCat.name}
                    currentId={subCat.id} // Pass the child's ID for its own selection logic
                    subCategories={subCat.children}
                    selectedIds={selectedIds}
                    onSelectionChange={onSelectionChange}
                    level={level + 1}
                    isDisabled={isDisabled}
                  />
                ) : (
                  // Leaf node item
                  <div
                    className={` ${
                      isDisabled ? 'pointer-events-none cursor-not-allowed' : ''
                    } flex items-center justify-between py-1 px-2 rounded-md hover:bg-primary-tab/10 transition duration-100 cursor-pointer`}
                    onClick={() => toggleItemSelection(subCat.id)} // Toggle using ID
                  >
                    <div className="flex items-center space-x-2 w-full">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={(e) => {
                          e.stopPropagation();
                          toggleItemSelection(subCat.id); // Toggle using ID
                        }}
                        className="rounded w-4 h-4 transition duration-150 border-gray-300 focus:ring-0 focus:outline-none accent-primary-tab cursor-pointer"
                      />
                      <span
                        className={`text-sm ${
                          isSelected ? 'font-medium text-primary-btn2' : 'text-gray-600'
                        }`}
                      >
                        {subCat.name}
                      </span>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </Collapse>
    </div>
  );
};

export default NestedCheckbox;
