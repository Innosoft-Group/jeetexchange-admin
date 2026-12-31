import { useState } from 'react';
import { Info, X } from 'lucide-react';
import { Modal } from '@/components/common/Modal';
import Loader from '@/components/ui/loader';
import { useGetGlobalDefaultBetConfigQuery } from '@/store/api/eventApi';
import {
  getResponseKey,
  MARKET_FIELDS,
  MARKET_RESPONSE_PREFIX,
  RESPONSE_FIELD_SUFFIX,
} from '@/utils/betMarketConfig';
import { MarketType } from '@/utils/validation';

const MARKET_TYPE_LABELS: Record<MarketType, string> = {
  NORMAL: 'Match Odds',
  SESSION: 'Session',
  FANCY: 'Fancy',
  BOOKMAKER: 'Bookmaker',
  SET: 'Set',
  OVERUNDER: 'Over/Under',
};

const InfoField = ({ label, value }: { label: string; value: string | number | undefined }) => (
  <div className="flex flex-col">
    <span className="text-xs text-gray-500">{label}</span>
    <span className="font-medium text-black">{value ?? '-'}</span>
  </div>
);

/** Info button that shows the platform-wide fallback bet configuration (read only). */
const GlobalDefaultInfo = () => {
  const [open, setOpen] = useState(false);
  const { data, isFetching: isGlobalConfigLoading } = useGetGlobalDefaultBetConfigQuery(undefined, {
    skip: !open,
  });
  const globalConfig = data?.betConfig as unknown as Record<string, string | number> | undefined;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        title="View default fallback bet configuration"
        className="shrink-0 text-black hover:text-green3"
      >
        <Info size={20} />
      </button>

      <Modal
        open={open}
        onOpenChange={setOpen}
        title="Default Bet Configuration"
        closeBtn={<X />}
        style="max-w-3xl"
      >
        <div className="space-y-4 text-black">
          <p className="text-sm bg-yellow-50 border border-yellow-300 text-yellow-800 rounded-lg p-3">
            This configuration is applied as a fallback whenever no odds/limits are received from
            the third-party feed, or when no specific bet configuration has been set for an event,
            sport, or market.
          </p>

          {isGlobalConfigLoading ? (
            <div className="relative py-6">
              <Loader />
            </div>
          ) : globalConfig ? (
            <>
              <div className="border-green rounded-xl overflow-hidden">
                <div className="bg-login-gradient px-3 py-2 text-white font-semibold text-sm">
                  General
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-3 bg-white">
                  <InfoField label="Exposure Limit" value={globalConfig.exposureLimit} />
                  <InfoField label="Bet Delay (Seconds)" value={globalConfig.delay} />
                </div>
              </div>

              {(Object.keys(MARKET_RESPONSE_PREFIX) as MarketType[]).map((market) => {
                const prefix = MARKET_RESPONSE_PREFIX[market];
                return (
                  <div key={market} className="border-green rounded-xl overflow-hidden">
                    <div className="bg-login-gradient px-3 py-2 text-white font-semibold text-sm">
                      {MARKET_TYPE_LABELS[market]}
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-3 bg-white">
                      {MARKET_FIELDS.map((field) => (
                        <InfoField
                          key={field.name}
                          label={field.label}
                          value={
                            globalConfig[getResponseKey(prefix, RESPONSE_FIELD_SUFFIX[field.name])]
                          }
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </>
          ) : (
            <p className="text-sm text-gray-500 text-center py-4">
              No default configuration found.
            </p>
          )}
        </div>
      </Modal>
    </>
  );
};

export default GlobalDefaultInfo;
