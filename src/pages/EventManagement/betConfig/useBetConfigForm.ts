import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { getErrorMessage, showToastMessage } from '@/utils';
import {
  useGetDynamicBetConfigQuery,
  useResetDynamicBetConfigStakeMutation,
  useUpdateDynamicBetConfigMutation,
} from '@/store/api/eventApi';
import { MIN_MAX_PAIRS, STAKE_FIELDS } from './constants';
import { BetConfigScope, DynamicBetConfig } from './types';
import { buildBetConfigBody, num, toBetConfigFormValues } from './utils';
import { BetConfigFormValues, betConfigSchema } from './validationSchema';

type FieldName = keyof BetConfigFormValues;

const EMPTY_VALUES: BetConfigFormValues = toBetConfigFormValues({} as DynamicBetConfig);

export function useBetConfigForm(
  scope: BetConfigScope,
  { disabled = false, onSuccess }: { disabled?: boolean; onSuccess?: () => void } = {}
) {
  const [showUpdateConfirm, setShowUpdateConfirm] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const { data, isLoading, isFetching, isError, refetch } = useGetDynamicBetConfigQuery(scope);
  const [updateConfig, { isLoading: isUpdating }] = useUpdateDynamicBetConfigMutation();
  const [resetStake, { isLoading: isResetting }] = useResetDynamicBetConfigStakeMutation();
  // Never show zeros for a config that failed to load: saving would overwrite the real limits
  const loadFailed = !isLoading && (isError || data?.data === undefined);
  // data is null until a config has been saved for this sport + market type
  const config = data?.data ?? undefined;
  const savedValues = useMemo(
    () => (config ? toBetConfigFormValues(config) : EMPTY_VALUES),
    [config]
  );

  const {
    control,
    reset,
    getValues,
    trigger,
    watch,
    formState: { dirtyFields },
  } = useForm<BetConfigFormValues>({
    resolver: zodResolver(betConfigSchema),
    defaultValues: EMPTY_VALUES,
    mode: 'onChange',
  });

  useEffect(() => {
    if (data) reset(savedValues);
  }, [data, savedValues, reset]);

  useEffect(() => {
    const sub = watch((_, { name, type }) => {
      const partner = name && MIN_MAX_PAIRS[name as FieldName];
      if (type === 'change' && partner) trigger([name as FieldName, partner]);
    });
    return () => sub.unsubscribe();
  }, [watch, trigger]);

  const changedFields = (Object.keys(dirtyFields) as FieldName[]).filter(
    (f) => num(getValues(f)) !== savedValues[f]
  );
  const busy = disabled || isFetching || isUpdating || isResetting;

  const onUpdateClick = async () => {
    if (!changedFields.length) {
      showToastMessage('info', 'Nothing to update.');
      return;
    }
    if (await trigger()) setShowUpdateConfirm(true);
  };

  const onConfirmUpdate = async () => {
    // Editing any stake means the saved stakes override the live feed from now on
    const stakesChanged = changedFields.some((f) => STAKE_FIELDS.includes(f));
    try {
      await updateConfig(
        buildBetConfigBody(scope, getValues(), stakesChanged || Boolean(config?.stakeOverride))
      ).unwrap();
      showToastMessage('success', 'Bet config updated!');
      onSuccess?.();
    } catch (err) {
      showToastMessage('error', getErrorMessage(err));
    } finally {
      setShowUpdateConfirm(false);
    }
  };

  const onConfirmResetStakes = async () => {
    try {
      await resetStake(scope).unwrap();
      showToastMessage('success', 'Stakes reset. Other settings are unchanged.');
    } catch (err) {
      showToastMessage('error', getErrorMessage(err));
    } finally {
      setShowResetConfirm(false);
    }
  };

  return {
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
  };
}
