import React, { useCallback, useEffect, useMemo, useState } from 'react';
import NestedCheckbox from './NestedCheckbox';
import { useGetGameCategoriesQuery } from '@/store/api/bonsuApi';

export interface GameCategory {
  id: number;
  name: string;
  parentId: number | null;
  children?: GameCategory[];
}

interface CategoryAccordionProps {
  selectedIds: number[];
  onSelectionChange: (ids: number[]) => void;
  onFilteredSelectionChange?: (filteredIds: number[]) => void;
  onGamingMenuLoad?: (gamingMenu: GameCategory[]) => void;
  isDisabled?: boolean;
}

const CategoryAccordion: React.FC<CategoryAccordionProps> = ({
  selectedIds,
  onSelectionChange,
  onFilteredSelectionChange,
  onGamingMenuLoad,
  isDisabled = false,
}) => {
  const [gamingMenu, setGamingMenu] = useState<GameCategory[]>([]);
  const { data } = useGetGameCategoriesQuery();

  // Update gamingMenu when data is fetched
  useEffect(() => {
    if (data) {
      setGamingMenu(data);
      // Notify parent about gamingMenu load
      if (onGamingMenuLoad) {
        onGamingMenuLoad(data);
      }
    }
  }, [data, onGamingMenuLoad]);

  const buildCategoryTree = useCallback((flatList: GameCategory[]): GameCategory[] => {
    const list = [...flatList];
    const map: Record<number, GameCategory> = {};
    const tree: GameCategory[] = [];

    list.forEach((item) => {
      map[item.id] = { ...item, children: [] };
    });

    list.forEach((item) => {
      const node = map[item.id];

      if (!node) {
        return;
      }

      if (node?.parentId && node.parentId !== null && map[node.parentId]) {
        map[node.parentId]?.children!.push(node);
      } else {
        tree.push(node);
      }
    });

    const cleanTree = (nodes: GameCategory[]): GameCategory[] => {
      return nodes.map((node) => {
        const newNode = { ...node };
        if (newNode.children && newNode.children.length === 0) {
          delete newNode.children;
        } else if (newNode.children) {
          newNode.children = cleanTree(newNode.children);
        }
        return newNode;
      });
    };

    return cleanTree(tree);
  }, []);

  const categoryTree = useMemo(
    () => buildCategoryTree(gamingMenu),
    [gamingMenu, buildCategoryTree]
  );

  const allFlatDataMap = useMemo(() => {
    return gamingMenu.reduce(
      (map, item) => {
        map[item.id] = item;
        return map;
      },
      {} as Record<number, GameCategory>
    );
  }, [gamingMenu]);

  const getFilteredSelections = useCallback((): number[] => {
    const filteredIds = selectedIds.filter((id) => {
      const item = allFlatDataMap[id];

      if (!item) {
        return false;
      }
      if (item.parentId === null) {
        return true;
      }
      if (selectedIds.includes(item.parentId)) {
        return false;
      }
      return true;
    });

    return filteredIds;
  }, [selectedIds, allFlatDataMap]);

  // Notify parent whenever filtered selections change
  useEffect(() => {
    if (onFilteredSelectionChange) {
      const filteredIds = getFilteredSelections();
      onFilteredSelectionChange(filteredIds);
    }
  }, [selectedIds, getFilteredSelections, onFilteredSelectionChange]);

  return (
    <div className="col-span-2">
      <label className="mb-2 block text-sm text-textcolor font-semibold">Select Categories :</label>
      <div className="max-w-[1100px] grid grid-cols-2 items-start gap-x-4">
        {categoryTree.map((rootCategory) => (
          <NestedCheckbox
            key={rootCategory.id}
            categoryKey={rootCategory.name}
            currentId={rootCategory.id}
            subCategories={rootCategory.children}
            selectedIds={selectedIds}
            onSelectionChange={onSelectionChange}
            isDisabled={isDisabled}
          />
        ))}
      </div>
    </div>
  );
};

export default CategoryAccordion;
