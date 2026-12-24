import { useEffect, useRef, useState } from 'react';
import { EventItem, IMarketBetSetting } from '@/types';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import CustomInput from '@/components/common/CustomInput';
import { getErrorMessage, showToastMessage } from '@/utils';
import {
  marketFieldName,
  MarketType,
  sportBetSettingBaseSchema,
  sportBetSettingSchema,
  SportBetSettingForm,
} from '@/utils/validation';
import {
  SPORT_MARKETS,
  MARKET_RESPONSE_PREFIX,
  RESPONSE_FIELD_SUFFIX,
  MARKET_FIELDS,
  getResponseKey,
  num,
} from '@/utils/betMarketConfig';
import {
  useEventBetConfigMutation,
  useEventGetBetConfigQuery,
  useDeleteEventBetConfigMutation,
} from '@/store/api/eventApi';
import Loader from '@/components/ui/loader';
import SubmitButton from '@/components/ui/SubmitButton';
import { Tabs } from '@/components/ui/tab';
import { Loader2 } from 'lucide-react';

interface BetConfigProps {
  onCancel: () => void;
  event: EventItem | null;
}

const BetConfig = ({ onCancel, event }: BetConfigProps) => {
  const id = event?.id;
  const markets = SPORT_MARKETS[event?.sport ?? ''] ?? [
    { key: 'NORMAL' as MarketType, label: 'Match Odds' },
  ];

  const [activeMarket, setActiveMarket] = useState<MarketType>(markets[0]?.key ?? 'NORMAL');
  const [updatingMarket, setUpdatingMarket] = useState<MarketType | null>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const { data, isLoading, isFetching } = useEventGetBetConfigQuery({ id, sport: event?.sport });
  const [eventBetConfig, { isLoading: isUpdating }] = useEventBetConfigMutation();
  const [deleteEventBetConfig, { isLoading: isResetting }] = useDeleteEventBetConfigMutation();

  const { control, reset, getValues, trigger } = useForm<SportBetSettingForm>({
    resolver: zodResolver(sportBetSettingSchema),
    defaultValues: Object.fromEntries(
      Object.keys(sportBetSettingBaseSchema.shape).map((key) => [key, 0])
    ) as SportBetSettingForm,
    mode: 'onChange',
  });

  const originalValuesRef = useRef<SportBetSettingForm | null>(null);

  useEffect(() => {
    if (!data?.betConfig) return;
    const b = data.betConfig as unknown as Record<string, string | number>;

    const values: Record<string, number> = {
      exposureLimit: num(b.exposureLimit),
      betDelay: num(b.delay),
    };

    (Object.keys(MARKET_RESPONSE_PREFIX) as MarketType[]).forEach((market) => {
      const prefix = MARKET_RESPONSE_PREFIX[market];
      MARKET_FIELDS.forEach(({ name }) => {
        const key = getResponseKey(prefix, RESPONSE_FIELD_SUFFIX[name]);
        values[marketFieldName(market, name)] = num(b[key]);
      });
    });

    originalValuesRef.current = values as unknown as SportBetSettingForm;
    reset(originalValuesRef.current);
  }, [data, reset]);

  const handleTabChange = (marketId: string) => {
    if (originalValuesRef.current) {
      reset(originalValuesRef.current);
    }
    setActiveMarket(marketId as MarketType);
  };

  const onUpdateMarket = async (market: MarketType) => {
    const fieldsToValidate = [
      'exposureLimit',
      'betDelay',
      ...MARKET_FIELDS.map((f) => marketFieldName(market, f.name)),
    ];
    const valid = await trigger(fieldsToValidate as (keyof SportBetSettingForm)[]);
    if (!valid) return;

    const values = getValues() as unknown as Record<string, number>;
    const body: IMarketBetSetting = {
      marketType: market,
      exposureLimit: num(values.exposureLimit),
      betDelay: num(values.betDelay),
      minRate: num(values[marketFieldName(market, 'minRate')]),
      maxRate: num(values[marketFieldName(market, 'maxRate')]),
      inPlayMinBetAmount: num(values[marketFieldName(market, 'inPlayMinStake')]),
      inPlayMaxBetAmount: num(values[marketFieldName(market, 'inPlayMaxStake')]),
      offPlayMinBetAmount: num(values[marketFieldName(market, 'offPlayMinStake')]),
      offPlayMaxBetAmount: num(values[marketFieldName(market, 'offPlayMaxStake')]),
      potentialProfit: num(values[marketFieldName(market, 'maxProfit')]),
      SportType: event?.sport ?? '',
    };

    setUpdatingMarket(market);
    try {
      await eventBetConfig({ id: id as string, body }).unwrap();
      showToastMessage('success', `${market} settings updated!`);
    } catch (err: any) {
      showToastMessage('error', getErrorMessage(err));
    } finally {
      setUpdatingMarket(null);
    }
  };

  const handleResetConfig = async () => {
    try {
      await deleteEventBetConfig({ eventId: id as string }).unwrap();
      showToastMessage('success', 'Event bet configuration has been reset!');
    } catch (err: any) {
      showToastMessage('error', getErrorMessage(err));
    } finally {
      setShowResetConfirm(false);
    }
  };

  if (isLoading)
    return (
      <div className="relative">
        <Loader />
      </div>
    );

  return (
    <div className="relative">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <CustomInput
          name="exposureLimit"
          control={control}
          label="Exposure Limit"
          placeholder="Enter Exposure Limit"
          type="number"
          inputClassName="border-green bg-green/10 text-black"
          labelClassName="font-medium text-textcolor"
          disabled={isFetching}
        />
        <CustomInput
          name="betDelay"
          control={control}
          label="Bet Delay"
          placeholder="Enter Bet Delay"
          type="number"
          inputClassName="border-green bg-green/10 text-black"
          labelClassName="font-medium text-textcolor"
          disabled={isFetching}
        />
      </div>

      <div className="border-green rounded-2xl shadow-black-shadow2 mb-4">
        <div className="flex items-center justify-between border-b border-green3 px-4 py-2 rounded-t-2xl text-white">
          <Tabs
            tabs={markets.map((m) => ({ id: m.key, label: m.label }))}
            activeTab={activeMarket}
            onTabChange={handleTabChange}
            variant="underline"
            className="flex gap-4"
            ActivetabClassName="!text-white !border-white"
            InActivetabClassName="!text-white/70"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-b-2xl">
          {MARKET_FIELDS.map((field) => (
            <CustomInput
              key={marketFieldName(activeMarket, field.name)}
              name={marketFieldName(activeMarket, field.name)}
              control={control}
              label={field.label}
              placeholder={`Enter ${field.label}`}
              type="number"
              inputClassName="border-green bg-green/10 text-black"
              labelClassName="font-medium text-textcolor"
              disabled={isFetching}
            />
          ))}
        </div>
      </div>

      <div className="flex justify-between gap-4 pt-4 col-span-2">
        <button
          onClick={() => setShowResetConfirm(true)}
          type="button"
          className="px-6 py-2 rounded-xl border bg-destructive/90 text-white font-bold hover:bg-destructive disabled:cursor-not-allowed disabled:opacity-50"
          disabled={data?.betConfig?.type === 'default' || isUpdating || isFetching || isResetting}
        >
          Reset
        </button>

        <div className="flex gap-4">
          <button
            onClick={onCancel}
            type="button"
            className="px-6 py-2 rounded-xl border-green text-green3 hover:bg-gray-300"
            disabled={isUpdating}
          >
            Cancel
          </button>
          <SubmitButton
            type="button"
            isLoading={updatingMarket === activeMarket}
            disabled={isUpdating || isFetching}
            onClick={() => onUpdateMarket(activeMarket)}
          >
            Update
          </SubmitButton>
        </div>
      </div>

      {showResetConfirm && (
        <div
          className="absolute inset-0 z-20 flex items-center justify-center p-4 rounded-2xl bg-black/60 backdrop-blur-sm"
          onClick={() => !isResetting && setShowResetConfirm(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-gray-800 text-center font-medium leading-relaxed mb-6">
              All the configuration of this event including all the markets will be reset.
            </p>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                disabled={isResetting}
                className="flex-1 px-4 py-2 rounded-xl border-green text-green3 hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleResetConfig}
                disabled={isResetting}
                className="flex-1 px-4 py-2 rounded-xl bg-destructive text-white font-semibold hover:bg-destructive/90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isResetting && <Loader2 className="animate-spin" size={16} />}
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BetConfig;
