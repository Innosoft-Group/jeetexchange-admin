import React, { useState, ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';

// Generic type for any item type (T)
export interface AccordionItemBase {
  id: string | number;
  title?: string;
  content?: ReactNode;
}

export interface AccordionProps<T extends AccordionItemBase> {
  items: T[];
  multiple?: boolean;
  defaultOpen?: Array<string | number>;
  className?: string;
  itemClassName?: string;
  headerClassName?: string;
  contentClassName?: string;
  renderHeader?: (item: T, isOpen: boolean) => ReactNode;
  renderContent?: (item: T) => ReactNode;
  onItemToggle?: (id: string | number, isOpen: boolean) => void;
}

const Accordion = <T extends AccordionItemBase>({
  items,
  multiple = false,
  defaultOpen = [],
  className = '',
  itemClassName = '',
  headerClassName = '',
  contentClassName = '',
  renderHeader,
  renderContent,
  onItemToggle,
}: AccordionProps<T>) => {
  const [openItems, setOpenItems] = useState<Record<string | number, boolean>>(
    defaultOpen.reduce((acc, id) => ({ ...acc, [id]: true }), {})
  );

  const toggleItem = (id: string | number) => {
    setOpenItems((prev) => {
      const newState = multiple ? { ...prev, [id]: !prev[id] } : { [id]: !prev[id] };

      if (onItemToggle) onItemToggle(id, !prev[id]);

      return newState;
    });
  };

  return (
    <div className={`space-y-3 ${className}`}>
      {items?.map((item) => (
        <AccordionItem
          key={item.id}
          item={item}
          isOpen={!!openItems[item.id]}
          onToggle={() => toggleItem(item.id)}
          itemClassName={itemClassName}
          headerClassName={headerClassName}
          contentClassName={contentClassName}
          renderHeader={renderHeader}
          renderContent={renderContent}
        />
      ))}
    </div>
  );
};

// Accordion Item Props
interface AccordionItemProps<T extends AccordionItemBase> {
  item: T;
  isOpen: boolean;
  onToggle: () => void;
  itemClassName?: string;
  headerClassName?: string;
  contentClassName?: string;
  renderHeader?: (item: T, isOpen: boolean) => ReactNode;
  renderContent?: (item: T) => ReactNode;
}

const AccordionItem = <T extends AccordionItemBase>({
  item,
  isOpen,
  onToggle,
  itemClassName,
  headerClassName,
  contentClassName,
  renderHeader,
  renderContent,
}: AccordionItemProps<T>) => {
  return (
    <div className={`rounded-lg overflow-hidden ${itemClassName}`}>
      <button onClick={onToggle} className={`w-full text-left transition-color ${headerClassName}`}>
        {renderHeader ? (
          renderHeader(item, isOpen)
        ) : (
          <div className="flex items-center justify-between p-4 text-black">
            <span>{item.title}</span>
            <ChevronDown className={`w-5 h-5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
          </div>
        )}
      </button>

      <div
        className={`grid grid-cols-[minmax(0,1fr)] transition-[grid-template-rows] duration-300 ${
          isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
        }`}
      >
        <div className="min-h-0 overflow-hidden">
          <div className={contentClassName}>
            {renderContent ? renderContent(item) : item.content}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Accordion;
