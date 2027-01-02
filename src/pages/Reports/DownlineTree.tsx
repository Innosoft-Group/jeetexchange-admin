import { Collapse } from '@/components/ui/collapse';
import { useGetCasinoDownlineProfitLossQuery, useGetPlDownlineQuery } from '@/store/api/reportsApi';
import { formatNumberWithCommas, getProfitLossClass, getRoleBadge } from '@/utils';
import { ChevronDown } from 'lucide-react';
import React from 'react';

const DownlineTree = ({ userId, mode }: { userId: string; mode?: string }) => {
  const [openUserIds, setOpenUserIds] = React.useState<Record<string, boolean>>({});

  const { data: plDownline, isLoading: isplLoaidng } = useGetPlDownlineQuery(
    {
      userId,
      page: 1,
      limit: 50,
    },
    {
      skip: !userId || mode === 'casino',
    }
  );

  const { data: plCasinoDownline, isLoading: isCasinoPlLoaidng } =
    useGetCasinoDownlineProfitLossQuery(
      {
        userId,
        page: 1,
        limit: 50,
      },
      {
        skip: !userId || mode !== 'casino',
      }
    );

  const downlines =
    mode === 'casino' ? (plCasinoDownline?.downlineUsers ?? []) : (plDownline?.downlineUsers ?? []);
  const isLoading = mode === 'casino' ? isCasinoPlLoaidng : isplLoaidng;

  if (isLoading) {
    return <div className="p-2 text-sm">Loading...</div>;
  }

  if (downlines.length === 0) {
    return <div className="p-2 text-sm">No sub-downline.</div>;
  }

  const toggle = (id: string) => {
    setOpenUserIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className=" rounded-lg ">
      {downlines.map((item) => {
        const isOpen = !!openUserIds[item.id];
        const formatted =
          item?.profitLoss > 0 ? `-${item?.profitLoss}` : `${Math.abs(item?.profitLoss)}`;
        return (
          <div key={item.id} className="pl-2">
            <div
              className="flex-between cursor-pointer border-green my-1 px-4 py-1 rounded-md bg-green/10"
              onClick={() => {
                item?.role !== 'USER' && toggle(item.id);
              }}
            >
              <div className="flex items-center gap-2">
                {item?.role !== 'USER' && (
                  <div className="bg-green3 rounded-full">
                    <ChevronDown
                      className={`h-5 w-5 transition-transform ${isOpen ? 'rotate-180' : ''} transition-all duration-300`}
                    />
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <span
                    className={`${getRoleBadge(item.role).bg}
                      text-white rounded w-4 h-4 flex-center text-[10px]`}
                  >
                    {getRoleBadge(item.role).code}
                  </span>
                  <span className="text-[10px] ">{item.username}</span>
                </div>
              </div>

              {/* <div className="w-[40dvw] grid grid-cols-3 ">
                <span
                  className={`flex-center text-[11px] sm:text-sm ${getProfitLossClass(item.profitLoss)}`}
                >
                  {formatNumberWithCommas(item.profitLoss)}
                </span>
                <span
                  className={`flex-center text-[11px] sm:text-sm  ${getProfitLossClass(Number(formatted))}`}
                >
                  {formatNumberWithCommas(formatted)}
                </span>
                <span
                  className={`flex-center text-[11px] sm:text-sm ${getProfitLossClass(Number(formatted))}`}
                >
                  {formatNumberWithCommas(formatted)}
                </span>
              </div> */}
            
              <div className="w-[40dvw] grid grid-cols-3 ">
                <span
                  className={`flex-center text-[11px] sm:text-sm ${getProfitLossClass(item.profitLoss)}`}
                >
                  {formatNumberWithCommas(item.profitLoss)}
                </span>
                <span
                  className={`flex-center text-[11px] sm:text-sm  ${getProfitLossClass(Number(item.downlinePl))}`}
                >
                  {formatNumberWithCommas(item.downlinePl)}
                </span>
                <span
                  className={`flex-center text-[11px] sm:text-sm ${getProfitLossClass(Number(item.uplinePl))}`}
                >
                  {formatNumberWithCommas(item.uplinePl)}
                </span>
              </div>
            
            </div>

            <Collapse open={isOpen}>
              <DownlineTree userId={item.id} mode={mode} />
            </Collapse>
          </div>
        );
      })}
    </div>
  );
};

export default DownlineTree;
