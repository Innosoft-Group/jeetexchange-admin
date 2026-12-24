import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import Header from '@/components/common/Header';
import CustomInput from '@/components/common/CustomInput';
import { Modal } from '@/components/common/Modal';
import {
  useGetDefaultBetSettingQuery,
  useGetGlobalDefaultBetConfigQuery,
  useUpdateDefaultBetSettingMutation,
  useDeleteDefaultBetConfigMutation,
  useUpdateCommonBetConfigMutation,
} from '@/store/api/eventApi';
import { showToastMessage, getErrorMessage } from '@/utils';
import { IMarketBetSetting } from '@/types';
import {
  marketFieldName,
  MarketType,
  sportBetSettingBaseSchema,
  sportBetSettingSchema,
  SportBetSettingForm,
} from '@/utils/validation';
import Loader from '@/components/ui/loader';
import { Button } from '@/components/ui/button';
import { Tabs } from '@/components/ui/tab';
import { Info, Loader2, X } from 'lucide-react';
import { SportsTabs } from '@/utils/constent';
import {
  SPORT_MARKETS,
  MARKET_RESPONSE_PREFIX,
  RESPONSE_FIELD_SUFFIX,
  MARKET_FIELDS,
  getResponseKey,
  num,
} from '@/utils/betMarketConfig';
import { usePermissions } from '@/context/PermissionContext';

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

const BetSetting = () => {
  const { hasModuleAccess } = usePermissions();
  const canUpdateEvent = hasModuleAccess('EventManagement', 'update');

  const [activeSport, setActiveSport] = useState<string>(
    (SportsTabs[0]?.id as string) ?? 'Cricket'
  );
  const [activeMarket, setActiveMarket] = useState<MarketType>('NORMAL');
  const [updatingMarket, setUpdatingMarket] = useState<MarketType | null>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showInfoModal, setShowInfoModal] = useState(false);

  const markets = SPORT_MARKETS[activeSport] ?? [];

  const { data, isLoading, isFetching } = useGetDefaultBetSettingQuery({ sport: activeSport });
  const { data: globalConfigData, isFetching: isGlobalConfigLoading } =
    useGetGlobalDefaultBetConfigQuery(undefined, { skip: !showInfoModal });
  const globalConfig = globalConfigData?.betConfig as unknown as
    | Record<string, string | number>
    | undefined;
  const [updateBetSetting, { isLoading: isUpdating }] = useUpdateDefaultBetSettingMutation();
  const [updateCommonBetConfig, { isLoading: isUpdatingLimit }] =
    useUpdateCommonBetConfigMutation();
  const [deleteDefaultBetConfig, { isLoading: isResetting }] = useDeleteDefaultBetConfigMutation();

  const { control, reset, getValues, trigger } = useForm<SportBetSettingForm>({
    resolver: zodResolver(sportBetSettingSchema),
    defaultValues: Object.fromEntries(
      Object.keys(sportBetSettingBaseSchema.shape).map((key) => [key, 0])
    ) as SportBetSettingForm,
    mode: 'onChange',
  });

  // Reset active market whenever the sport changes, since each sport exposes a different set of markets
  useEffect(() => {
    const sportMarkets = SPORT_MARKETS[activeSport] ?? [];
    setActiveMarket(sportMarkets[0]?.key ?? 'NORMAL');
  }, [activeSport]);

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

    reset(values as unknown as SportBetSettingForm);
  }, [data, reset]);

  const onUpdateLimit = async () => {
    const valid = await trigger(['exposureLimit', 'betDelay']);
    if (!valid) return;

    const values = getValues();
    try {
      await updateCommonBetConfig({
        exposureLimit: num(values.exposureLimit),
        betDelay: num(values.betDelay),
      }).unwrap();
      showToastMessage('success', 'Limit settings updated!');
    } catch (err: any) {
      showToastMessage('error', getErrorMessage(err));
    }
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
      SportType: activeSport,
    };

    setUpdatingMarket(market);
    try {
      await updateBetSetting(body).unwrap();
      (await updateCommonBetConfig({
        exposureLimit: body.exposureLimit,
        betDelay: body.betDelay,
      }).unwrap(),
        showToastMessage('success', `${market} settings updated!`));
    } catch (err: any) {
      showToastMessage('error', getErrorMessage(err));
    } finally {
      setUpdatingMarket(null);
    }
  };

  const handleResetConfig = async () => {
    try {
      await deleteDefaultBetConfig({ sport: activeSport }).unwrap();
      showToastMessage('success', 'Bet configuration has been reset!');
      setActiveMarket(markets[0]?.key ?? 'NORMAL');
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
    <div className="padding relative">
      <Header title="Default Setting" />

      <div className="shadow-black-shadow2 rounded-2xl space-y-4 gap-4 p-5 w-full my-4">
        <div className="border-green rounded-2xl shadow-black-shadow2">
          <div className="flex items-center justify-between border-b border-green3 px-4 py-2 bg-login-gradient rounded-t-2xl">
            <h2 className="text-lg text-white font-semibold">Limit Setting</h2>
            <button
              type="button"
              onClick={() => setShowInfoModal(true)}
              title="View default fallback bet configuration"
              className="text-white/90 hover:text-white"
            >
              <Info size={20} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-white rounded-b-2xl text-black">
            <CustomInput
              name="exposureLimit"
              control={control}
              label="Exposure Limit"
              placeholder="Enter Exposure Limit"
              type="number"
              inputClassName="border-green bg-green/10 text-black"
              labelClassName="font-medium"
              disabled={!canUpdateEvent}
            />
            <CustomInput
              name="betDelay"
              control={control}
              label="Bet Delay (Seconds)"
              placeholder="Enter Bet Delay (Seconds)"
              type="number"
              inputClassName="border-green bg-green/10 text-black"
              labelClassName="font-medium"
              disabled={!canUpdateEvent}
            />
          </div>

          <div className="flex justify-end gap-4 p-4 bg-white rounded-b-2xl">
            <Button
              type="button"
              onClick={onUpdateLimit}
              className="px-4 bg-brown1 rounded-xl border border-white text-white disabled:cursor-not-allowed"
              size="xl"
              disabled={isUpdatingLimit || isUpdating || !canUpdateEvent}
            >
              {isUpdatingLimit ? 'Saving...' : 'Update'}
            </Button>
          </div>
        </div>

        <Tabs tabs={SportsTabs} activeTab={activeSport} onTabChange={setActiveSport} />

        <div className="border-green rounded-2xl shadow-black-shadow2">
          <div className="flex items-center justify-between border-b border-green3 px-4 py-2  rounded-t-2xl">
            <Tabs
              tabs={markets.map((m) => ({ id: m.key, label: m.label }))}
              activeTab={activeMarket}
              onTabChange={(id) => setActiveMarket(id as MarketType)}
              variant="underline"
              className="flex gap-4"
              ActivetabClassName="!text-white !border-white"
              InActivetabClassName="!text-white/70"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-white rounded-b-2xl text-black">
            {MARKET_FIELDS.map((field) => (
              <CustomInput
                key={marketFieldName(activeMarket, field.name)}
                name={marketFieldName(activeMarket, field.name)}
                control={control}
                label={field.label}
                placeholder={`Enter ${field.label}`}
                type="number"
                inputClassName="border-green bg-green/10 text-black"
                labelClassName="font-medium"
                disabled={!canUpdateEvent || isFetching}
              />
            ))}
          </div>

          <div className="flex justify-between gap-4 p-4">
            <button
              type="button"
              onClick={() => setShowResetConfirm(true)}
              className="px-6 py-2 rounded-xl border bg-destructive/90 text-white font-bold hover:bg-destructive disabled:cursor-not-allowed disabled:opacity-50"
              disabled={
                isUpdating || isUpdatingLimit || !canUpdateEvent || isFetching || isResetting
              }
            >
              Reset
            </button>

            <Button
              type="button"
              onClick={() => onUpdateMarket(activeMarket)}
              className="px-4 bg-brown1 rounded-xl border border-white text-white disabled:cursor-not-allowed"
              size="xl"
              disabled={isUpdating || isUpdatingLimit || !canUpdateEvent || isFetching}
            >
              {updatingMarket === activeMarket ? 'Saving...' : 'Update'}
            </Button>
          </div>
        </div>
      </div>

      {showResetConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={() => !isResetting && setShowResetConfirm(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-gray-800 text-center font-medium leading-relaxed mb-6">
              Configuration of <span className="font-semibold">{activeSport}</span> will be reset.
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

      <Modal
        open={showInfoModal}
        onOpenChange={setShowInfoModal}
        title="Default Bet Configuration"
        closeBtn={<X />}
        style="max-w-3xl"
      >
        <div className="space-y-4 text-black">
          <p className="text-sm bg-yellow-50 border border-yellow-300 text-yellow-800 rounded-lg p-3">
            This configuration is applied as a fallback whenever no odds/limits are received from
            the third-party feed, or when no specific bet configuration has been set for an
            event, sport, or market.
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
                          value={globalConfig[getResponseKey(prefix, RESPONSE_FIELD_SUFFIX[field.name])]}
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
    </div>
  );
};

export default BetSetting;
