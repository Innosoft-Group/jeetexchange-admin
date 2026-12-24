import { DateRange, DateRangePicker } from '@/components/common/DateRangePicker';
import Accordion from '@/components/ui/accordion';
import { useGetCasinoDetailQuery } from '@/store/api/DownlineApi';
import Text from '@/utils/responsiveText';
import { ChevronDown } from 'lucide-react';
import React, { useState } from 'react';
import { useParams } from 'react-router-dom';

const CasinoDetail = () => {
  const { memberid } = useParams();
  const userId = Number(memberid);
  const [selectedRange, setSelectedRange] = useState<DateRange | undefined>({
    from: undefined,
    to: undefined,
  });
  const [appliedRange, setAppliedRange] = useState<DateRange | undefined>(undefined);
  const { data } = useGetCasinoDetailQuery({
    fromDate: appliedRange?.from?.toISOString(),
    toDate: appliedRange?.to?.toISOString(),
    userId: userId,
  });

  const casinoData =
    data?.casinoProfitLoss?.map((p, index) => ({
      id: index + 1,
      name: p.providerName,
      totalProfit: p.totalProfit,
      totalStake: p.totalStake ?? 0,
      events: p.games.map((g) => ({
        name: g.gameName,
        profit: g.profitLoss,
        stake: g.totalStake ?? 0,
      })),
    })) ?? [];

  return (
    <>
      {data?.casinoProfitLoss.length && data?.casinoProfitLoss.length > 0 ? (
        <div className="border-green bg-light-green p-7 rounded-lg">
          {/* filter and total */}
          <div className="flex-between border-b border-green3 pb-5">
            <DateRangePicker
              value={selectedRange}
              onChange={(newRange) => setSelectedRange(newRange)}
              onApply={() => {
                setAppliedRange(selectedRange);
              }}
              className="w-fit"
            />

            <div className="flex-end flex-col gap-0.5">
              <Text min={16} max={22} className="font-semibold">
                Total P/L
              </Text>
              <Text
                min={16}
                max={20}
                className={Number(-234343) > 0 ? 'text-green' : 'text-red-500'}
              >
                -234343
              </Text>
            </div>
          </div>

          {/* Heading */}
          <div className="flex-between w-full text-sm px-4 py-2 font-medium">
            <span className="flex gap-2 items-center">Sport Name</span>
            <div className="flex justify-between min-w-80">
              <span>Total P/L</span>
              <span>Total Stake</span>
            </div>
          </div>

          {/* Accordion */}
          <Accordion
            items={casinoData}
            multiple
            itemClassName="border-green"
            renderHeader={(item, isOpen) => (
              <div className="flex-between w-full p-4 bg-green/25">
                <span className="flex gap-2 items-center font-medium">
                  <ChevronDown
                    className={`w-6 h-6 p-0.5 transform bg-green3 rounded-full transition-transform duration-300 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                  {item.name}
                </span>
                <div className="flex justify-between min-w-80">
                  <span
                    className={`${Number(item.totalProfit) > 0 ? 'text-green' : 'text-red-500'}`}
                  >
                    {item.totalProfit}
                  </span>

                  <span
                    className={`${Number(item.totalStake) > 0 ? 'text-green' : 'text-red-500'}`}
                  >
                    {item.totalStake}
                  </span>
                </div>
              </div>
            )}
            renderContent={(item) => (
              <div className="ml-auto flex-col max-w-[75%] p-2">
                <div className="flex justify-between border-green p-2 bg-green/30 rounded-t-md">
                  <span className="font-medium">EventName</span>
                  <div className="flex justify-between min-w-80 text-sm">
                    <span className="">Total P/L</span>

                    <span className=" text-center">Total Stake</span>
                  </div>
                </div>
                {item.events.map((e, i) => (
                  <div key={i} className="flex justify-between border-green p-2 bg-green/5 text-sm">
                    <span>{e.name}</span>
                    <div className="flex justify-between min-w-80">
                      <span className={`${Number(e.profit) > 0 ? 'text-green' : 'text-red-500'}`}>
                        {e.profit}
                      </span>

                      <span
                        className={`${Number(e.stake) > 0 ? 'text-green' : 'text-red-500'} text-center`}
                      >
                        {e.stake}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          />
        </div>
      ) : (
        <div>
          <div className="h-24 text-center">
            <img src="/images/empty.png" className="mx-auto h-44" />
            <Text min={22} max={30} as="h3" className="font-semibold text-gray">
              No records found...
            </Text>
          </div>
        </div>
      )}
    </>
  );
};

export default CasinoDetail;
