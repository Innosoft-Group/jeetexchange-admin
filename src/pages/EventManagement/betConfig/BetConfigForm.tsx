import {
  Activity,
  BarChart3,
  Clock,
  Coins,
  RotateCcw,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';
import CustomInput from '@/components/common/CustomInput';
import { Button } from '@/components/ui/button';
import Loader from '@/components/ui/loader';
import SubmitButton from '@/components/ui/SubmitButton';
import { useBetConfigForm } from './useBetConfigForm';
import { BetConfigScope } from './types';
import { num } from './utils';
import { BetConfigFormValues } from './validationSchema';
import BetConfigSection from './BetConfigSection';
import StakeResetConfirm from './StakeResetConfirm';
import UpdateConfirmModal from './UpdateConfirmModal';

interface BetConfigFormProps extends BetConfigScope {
  disabled?: boolean;
  onCancel?: () => void;
  /** Called after the config is updated successfully */
  onSuccess?: () => void;
}

const iconClass = 'text-green3';

const BetConfigForm = ({
  sport,
  marketType,
  eventId,
  disabled,
  onCancel,
  onSuccess,
}: BetConfigFormProps) => {
  const {
    control,
    config,
    savedValues,
    getValues,
    changedFields,
    isLoading,
    isFetching,
    loadFailed,
    refetch,
    isUpdating,
    isResetting,
    busy,
    showUpdateConfirm,
    setShowUpdateConfirm,
    showResetConfirm,
    setShowResetConfirm,
    onUpdateClick,
    onConfirmUpdate,
    onConfirmResetStakes,
  } = useBetConfigForm({ sport, marketType, eventId }, { disabled, onSuccess });

  if (isLoading)
    return (
      <div className="relative min-h-40">
        <Loader />
      </div>
    );

  if (loadFailed)
    return (
      <div className="flex flex-col items-center gap-3 py-10 text-center text-black">
        <p className="text-sm">Bet config could not be loaded, so editing is turned off.</p>
        <Button type="button" onClick={() => refetch()} disabled={isFetching}>
          {isFetching ? 'Loading...' : 'Try again'}
        </Button>
      </div>
    );

  const field = (name: keyof BetConfigFormValues, label: string) => (
    <CustomInput
      name={name}
      control={control}
      label={label}
      placeholder={`Enter ${label}`}
      type="number"
      inputClassName="border-green bg-green3/10 text-black"
      labelClassName="font-medium"
      disabled={busy}
    />
  );

  return (
    <div className="relative space-y-2 pt-2 md:space-y-4 md:pt-4">
      <BetConfigSection
        icon={<Coins size={18} className={iconClass} />}
        title="Stake Limits"
        hint={
          config?.stakeOverride
            ? 'Smallest and largest bet a player can place. Saved values override the live feed.'
            : 'Smallest and largest bet a player can place.'
        }
        badge={
          <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-green3 px-2 md:px-2.5 py-0.5 text-[11px] md:text-xs font-semibold text-brown1">
            Stake source: {config?.stakeSource ?? '-'}
          </span>
        }
        action={
          <button
            type="button"
            onClick={() => setShowResetConfirm(true)}
            disabled={busy || !config?.stakeOverride}
            title={config?.stakeOverride ? undefined : 'No saved stakes to reset'}
            className="flex items-center gap-1.5 px-3 py-1 md:px-4 md:py-1.5 rounded-xl text-sm border bg-destructive/90 text-white font-semibold hover:bg-destructive disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RotateCcw size={14} />
            Reset stakes
          </button>
        }
      >
        {showResetConfirm && (
          <StakeResetConfirm
            sport={sport}
            marketType={marketType}
            isResetting={isResetting}
            onConfirm={onConfirmResetStakes}
            onCancel={() => setShowResetConfirm(false)}
          />
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 divide-y-2 md:divide-y-0 md:divide-x-2 divide-gray-500">
          <div className="space-y-2 md:space-y-3 pb-3 md:pb-0 md:pr-6">
            <div className="flex items-center gap-2">
              <Activity size={16} className={iconClass} />
              <b className="text-sm">In-play</b>
              <span className="text-xs opacity-70">Match is live</span>
            </div>
            {field('inPlayMinStake', 'Min Stake')}
            {field('inPlayMaxStake', 'Max Stake')}
          </div>
          <div className="space-y-2 md:space-y-3 pt-3 md:pt-0 md:pl-6">
            <div className="flex items-center gap-2">
              <Clock size={16} className={iconClass} />
              <b className="text-sm">Off-play</b>
              <span className="text-xs opacity-70">Before the match starts</span>
            </div>
            {field('offPlayMinStake', 'Min Stake')}
            {field('offPlayMaxStake', 'Max Stake')}
          </div>
        </div>
      </BetConfigSection>

      <BetConfigSection
        icon={<BarChart3 size={18} className={iconClass} />}
        title="Odds Range"
        hint="Lowest and highest odds a bet can be placed at."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-4">
          {field('minOdd', 'Min Odds')}
          {field('maxOdd', 'Max Odds')}
        </div>
      </BetConfigSection>

      <BetConfigSection
        icon={<TrendingUp size={18} className={iconClass} />}
        title="Profit Limits"
        hint="The most one bet can win, and the most that can be won in total on one market."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-4">
          {field('maxProfitPerBet', 'Max Profit per Bet')}
          {field('maxProfit', 'Max Profit per Market')}
        </div>
      </BetConfigSection>

      <BetConfigSection
        icon={<ShieldAlert size={18} className={iconClass} />}
        title="Exposure and Bet Delay"
        hint="Total risk allowed on one market, and how long a bet is held before it is accepted."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-4">
          {field('overallExposure', 'Exposure Limit per Market')}
          {field('betTiming', 'Bet Delay (Seconds)')}
        </div>
      </BetConfigSection>

      <div className="flex flex-wrap items-center justify-end gap-2 pt-2 md:gap-4 md:pt-4">
        <p className="text-xs opacity-70">
          {changedFields.length
            ? `${changedFields.length} unsaved change${changedFields.length > 1 ? 's' : ''}`
            : ''}
        </p>
        <div className="flex gap-4">
          {onCancel && (
            <button
              onClick={onCancel}
              type="button"
              className="px-5 py-2 text-sm rounded-xl border-green text-green3 hover:bg-gray-300"
              disabled={isUpdating}
            >
              Cancel
            </button>
          )}
          <SubmitButton
            type="button"
            compact
            isLoading={isUpdating}
            disabled={busy}
            onClick={onUpdateClick}
          >
            Update
          </SubmitButton>
        </div>
      </div>

      {showUpdateConfirm && (
        <UpdateConfirmModal
          sport={sport}
          marketType={marketType}
          isEventScope={Boolean(eventId)}
          changedFields={changedFields}
          savedValues={savedValues}
          getNewValue={(f) => num(getValues(f))}
          isUpdating={isUpdating}
          onConfirm={onConfirmUpdate}
          onCancel={() => setShowUpdateConfirm(false)}
        />
      )}
    </div>
  );
};

export default BetConfigForm;
