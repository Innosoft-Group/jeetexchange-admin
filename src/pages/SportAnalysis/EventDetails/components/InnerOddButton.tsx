import { useEffect, useRef } from 'react';
import clsx from 'clsx';
import { valueFormatter } from '@/utils';
import { ladderDepthClass } from '../../components/oddsLadder';

type ButtonType = 'back' | 'lay';

interface InnerOddButtonProps {
  type: ButtonType;
  price: number | string | undefined | null;
  size?: number | string | undefined | null;
  position?: number | string;
  disabled?: boolean;
}

// Read-only odds cell: no bet placement, just a live price/size display
// with the same back/lay shading used on the customer-facing site.
const InnerOddButton = ({
  type,
  price,
  size = '',
  position = 3,
  disabled,
}: InnerOddButtonProps) => {
  const isEmpty = price === 0 || price === '0' || price === '' || !price;
  const displayPrice = isEmpty ? undefined : Number(price);
  const displaySize = size ? valueFormatter.format(Number(size)) : '';

  const cellRef = useRef<HTMLDivElement>(null);
  const prevPriceRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (displayPrice == null) return;

    if (prevPriceRef.current == null) {
      prevPriceRef.current = displayPrice;
      return;
    }

    if (prevPriceRef.current !== displayPrice) {
      cellRef.current?.classList.add('!bg-yellow-300');
      const timeout = setTimeout(() => cellRef.current?.classList.remove('!bg-yellow-300'), 400);
      prevPriceRef.current = displayPrice;
      return () => clearTimeout(timeout);
    }

    prevPriceRef.current = displayPrice;
    return undefined;
  }, [displayPrice]);

  return (
    <div
      ref={cellRef}
      className={clsx(
        'flex h-10 w-[65px] shrink-0 flex-col items-center justify-center gap-1 rounded-[8px] transition-colors duration-200',
        {
          [type === 'back' ? 'bg-[#D7E8F4]' : 'bg-[#F6E6EA]']: position === 3,
          [type === 'back' ? 'bg-[#B7D5EB]' : 'bg-[#EFD3D9]']: position === 2,
          [type === 'back' ? 'bg-[#72BBEF]' : 'bg-[#FAA9BA]']: position === 1,
        },
        disabled && 'opacity-50',
        ladderDepthClass(Number(position))
      )}
    >
      {isEmpty ? (
        <p className="font-bold text-black">-</p>
      ) : (
        <>
          <span className="text-[12px] font-semibold leading-[12px] text-black md:text-[14px]">
            {displayPrice}
          </span>
          <span className="text-[10px] leading-[12px] text-black font-normal">{displaySize}</span>
        </>
      )}
    </div>
  );
};

export default InnerOddButton;
