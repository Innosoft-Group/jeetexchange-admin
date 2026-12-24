import { useState, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Loader2 } from 'lucide-react';
import CustomSelect from './CustomSelect';
import CustomDatePicker from './CustomDatePicker';
import CustomTimePicker from './CustomTimePicker';
import Toggle from './Toggle';
import MultiSelectChips from './MultiSelectChips';
import CategoryAccordion, { GameCategory } from './CategoryAccordion';
import CustomInput from './CustomInput';
import {
  approvalOptions,
  betTypeOptions,
  bonusEligibleRolesOptions,
  categoryOptions,
  daysOfWeek,
  frequencyOptions,
  months,
  referralTypeOptions,
  releaseTypeOptions,
  statusOptions,
  turnoverFormulaOptions,
  turnoverMultiplierOptions,
} from '../utils/constants';
import { BonusFormData, bonusSchema } from '../utils/validationSchema';
import { shouldShowField, transformApiToForm, transformFormToApi } from '../utils/helper';
import toast from 'react-hot-toast';
import { BonusResponse } from '@/types/bonus';
import { useUpsertBonusMutation } from '@/store/api/bonsuApi';
import { getErrorMessage } from '@/utils';
import { Button } from '@/components/ui/button';

const initialValues: BonusFormData = {
  bonusCategory: 'joining',
  bonusName: '',
  description: '',
  bonusStatus: 'inactive',
  fromDate: '',
  toDate: '',
  approvalMethod: 'auto',
  limitMaxApplicants: '',
  limitSingleApplicant: '1',
  frequency: 'every',
  minimumDeposit: '',
  maximumBonus: '',
  releaseType: 'fixed',
  percentageGiven: '',
  turnoverFormula: 'bonus_multiplier',
  turnoverMultiplier: '1',
  minimumOdd: '',
  maximumOdd: '',
  betType: 'all',
  installments: '',
  expireInDays: '',
  claimPeriodFrom: '00:00',
  claimPeriodTo: '23:59',

  bonusEligibleRoles: 'both',
  referralType: 'signup',
  referrerBonus: '',
  refereeBonus: '',

  refereeMinimumDepositAmount: '',
  refereeReleaseType: 'fixed',
  refereeMaximumBonus: '',
  refereeBonusPercentage: '',

  referrerReleaseType: 'fixed',
  referrerMinimumBonus: '',
  referrerBonusPercentage: '',
};

interface FormProps {
  onClose: () => void;
  mode?: 'create' | 'view';
  bonusData?: BonusResponse;
}

const Form = ({ onClose, mode = 'create', bonusData }: FormProps) => {
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [limitMaxApplicants, setLimitMaxApplicants] = useState(false);
  const [limitSingleApplicants, setLimitSingleApplicants] = useState(false);
  const [selectedDays, setSelectedDays] = useState<number[]>([1, 2, 3, 4, 5, 6, 7]);
  const [selectedMonths, setSelectedMonths] = useState<number[]>([
    1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12,
  ]);
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<number[]>([]);
  const [filteredCategoryIds, setFilteredCategoryIds] = useState<number[]>([]);
  const [gamingMenu, setGamingMenu] = useState<GameCategory[]>([]);

  const isViewMode = mode === 'view';

  const { control, watch, handleSubmit, reset } = useForm<BonusFormData>({
    resolver: zodResolver(bonusSchema),
    defaultValues: initialValues,
  });

  const [upsertBonus, { isLoading: bonusLoading }] = useUpsertBonusMutation();

  const {
    releaseType,
    bonusCategory,
    bonusEligibleRoles,
    referralType,
    refereeReleaseType,
    referrerReleaseType,
    fromDate,
    toDate,
  } = watch();

  const collectDescendants = useCallback((data: GameCategory[], targetIds: number[]): number[] => {
    const result: number[] = [];
    const visited = new Set<number>();

    function dfs(currentId: number) {
      if (visited.has(currentId)) return;
      visited.add(currentId);

      for (const item of data) {
        if (item.id === currentId) {
          // result.push(item.id ? item.id : item.parentId);
          result.push(item.id);
        }
        if (item.parentId === currentId) {
          dfs(item.id);
        }
      }
    }

    for (const id of targetIds) {
      dfs(id);
    }

    return result;
  }, []);

  // Callback to receive gaming menu from CategoryAccordion
  const handleGamingMenuLoad = useCallback((loadedGamingMenu: GameCategory[]) => {
    setGamingMenu(loadedGamingMenu);
  }, []);

  // Callback to receive filtered selections from CategoryAccordion
  const handleFilteredSelectionChange = useCallback((filteredIds: number[]) => {
    setFilteredCategoryIds(filteredIds);
  }, []);

  // Load existing bonus data in view mode
  useEffect(() => {
    if (isViewMode && bonusData && gamingMenu.length > 0) {
      const { formData, selectedDays, selectedMonths, selectedCategories } =
        transformApiToForm(bonusData);
      const selectedIds = selectedCategories.map((category) => category.categoryId);

      reset(formData);

      // Set toggle states based on existing data
      if (formData.limitMaxApplicants) {
        setLimitMaxApplicants(true);
      }
      if (formData.limitSingleApplicant) {
        setLimitSingleApplicants(true);
      }

      setSelectedDays(selectedDays);
      setSelectedMonths(selectedMonths);

      // Handle category selection if bonus data has categories
      if (selectedIds && selectedIds.length > 0) {
        const categoryIds = collectDescendants(gamingMenu, selectedIds);
        setSelectedCategoryIds(categoryIds);
      }
    }
  }, [isViewMode, reset, bonusData, gamingMenu, collectDescendants]);

  // Reset form when category changes
  useEffect(() => {
    // Skip on initial mount
    if (isInitialLoad) {
      setIsInitialLoad(false);
      return;
    }
    if (isViewMode) return;

    // Reset form to initial values while preserving the selected bonusCategory
    const { bonusCategory: _, ...remainingInitialValues } = initialValues;
    reset({
      ...remainingInitialValues,
      bonusCategory,
    });

    // Reset toggles and selections to default
    setLimitMaxApplicants(false);
    setLimitSingleApplicants(false);
    setSelectedDays([1, 2, 3, 4, 5, 6, 7]);
    setSelectedMonths([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    setSelectedCategoryIds([]);
  }, [bonusCategory, reset, isViewMode, isInitialLoad]);

  const onSubmit = async (data: BonusFormData) => {
    try {
      const apiPayload = transformFormToApi(data, selectedDays, selectedMonths);

      // Validate that at least one category is selected
      if (filteredCategoryIds.length === 0) {
        toast.error('Please select at least one category before submitting.');
        return;
      }

      // Add categories to payload
      apiPayload.categories = filteredCategoryIds;
      // console.log(apiPayload);

      await upsertBonus(apiPayload).unwrap();
      toast.success('Bonus saved successfully!');
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err) || 'Failed to save bonus');
    }
  };
  const filteredTurnoverOptions =
    bonusCategory === 'referral'
      ? turnoverFormulaOptions.filter((opt) => opt.value === 'bonus_multiplier')
      : turnoverFormulaOptions;

  return (
    <div className="bg-gray-50 px-6">
      <div className="">
        {/* Header */}
        <div className="mb-6 flex items-center gap-4 pb-4 border-b-2 border-green3">
          <button
            onClick={onClose}
            className="p-2 bg-gray text-white rounded-lg transition-colors hover:opacity-90"
          >
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-2xl font-bold">{isViewMode ? 'View Bonus' : 'Create New Bonus'}</h1>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 text-textcolor">
          {/* Category */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <CustomSelect
              name="bonusCategory"
              control={control}
              label="Select Category"
              placeholder="Select category"
              options={categoryOptions}
              required
              disabled={isViewMode}
            />
          </div>

          {/* Bonus Name, Description, Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <CustomInput
              name="bonusName"
              control={control}
              label="Bonus Name"
              placeholder="Enter bonus name"
              required
              disabled={isViewMode}
            />
            <CustomInput
              name="description"
              control={control}
              label="Description"
              placeholder="Enter description"
              required
              disabled={isViewMode}
            />
            <CustomSelect
              name="bonusStatus"
              control={control}
              label="Status"
              placeholder="Select status"
              options={statusOptions}
              required
              disabled={isViewMode}
            />
          </div>

          {/* From & To Dates */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <CustomDatePicker
              name="fromDate"
              control={control}
              label="From"
              required
              disabled={isViewMode}
              disablePastDates={true}
              maxDate={toDate || undefined}
            />
            <CustomDatePicker
              name="toDate"
              control={control}
              label="To"
              required
              disabled={isViewMode}
              minDate={fromDate || undefined}
              disablePastDates={true}
            />
          </div>

          {/* Approval Method */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <CustomSelect
              name="approvalMethod"
              control={control}
              label="Approval Method"
              placeholder="Select approval method"
              options={approvalOptions}
              required
              disabled={isViewMode}
            />
          </div>

          {/* Limit Maximum Applicants */}
          {shouldShowField('limitMaxApplicants', bonusCategory) && (
            <div className="w-full max-w-[620px]  gap-3 py-2  rounded-lg">
              <div className="flex items-center gap-4 flex-wrap mb-2">
                <p className="font-medium text-sm ">Limit Maximum Applicants</p>
                <Toggle
                  value={limitMaxApplicants}
                  onChange={setLimitMaxApplicants}
                  disabled={isViewMode}
                />
              </div>
              <CustomInput
                name="limitMaxApplicants"
                disabled={!limitMaxApplicants || isViewMode}
                control={control}
                placeholder="Applicant Limit"
                inputType="numeric"
                className="max-w-xs"
              />
            </div>
          )}

          {/* Limit Single Applicant */}
          {shouldShowField('limitSingleApplicant', bonusCategory) && (
            <div className="w-full max-w-[620px]  gap-3 py-2  rounded-lg">
              <div className="flex items-center gap-4 flex-wrap mb-2">
                <p className="font-medium text-sm">Limit Single Applicant</p>
                <Toggle
                  value={limitSingleApplicants}
                  onChange={setLimitSingleApplicants}
                  disabled={isViewMode}
                />
              </div>
              <CustomInput
                name="limitSingleApplicant"
                disabled={!limitSingleApplicants || isViewMode}
                control={control}
                placeholder="Limit per Applicant"
                inputType="numeric"
                className="max-w-xs"
              />
            </div>
          )}

          {/* Frequency: Every, Daily, Weekly, Monthly */}
          {shouldShowField('frequency', bonusCategory) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <CustomSelect
                name="frequency"
                control={control}
                label="Frequency"
                placeholder="Select frequency"
                options={frequencyOptions}
                required
                disabled={isViewMode}
              />
            </div>
          )}

          {/* Minimum Deposit, Maximum Bonus, Release Type */}
          {shouldShowField('minimumDeposit', bonusCategory) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <CustomInput
                name="minimumDeposit"
                control={control}
                label="Minimum Deposit Amount"
                placeholder="Enter amount"
                inputType="decimal"
                required
                disabled={isViewMode}
              />
              <CustomInput
                name="maximumBonus"
                control={control}
                label="Maximum Bonus Amount"
                placeholder="Enter amount"
                inputType="decimal"
                required
                disabled={isViewMode}
              />
              <CustomSelect
                name="releaseType"
                control={control}
                label="Release Type"
                placeholder="Select type"
                options={releaseTypeOptions}
                required
                disabled={isViewMode}
              />
              {releaseType === 'percentage' && (
                <CustomInput
                  name="percentageGiven"
                  control={control}
                  label="Percentage Given"
                  placeholder="Enter percentage"
                  inputType="decimal"
                  required
                  disabled={isViewMode}
                />
              )}
            </div>
          )}

          {shouldShowField('bonusEligibleRoles', bonusCategory) && (
            <>
              {/* Bonus Eligible Roles, Referral Type, Referrer Bonus, Referee Bonus */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <CustomSelect
                  name="bonusEligibleRoles"
                  control={control}
                  label="Bonus Eligible Roles"
                  placeholder="Select roles"
                  options={bonusEligibleRolesOptions}
                  required
                  disabled={isViewMode}
                />
                <CustomSelect
                  name="referralType"
                  control={control}
                  label="Referral Type"
                  placeholder="Select type"
                  options={referralTypeOptions}
                  required
                  disabled={isViewMode}
                />
                {bonusEligibleRoles !== 'referee' && referralType === 'signup' && (
                  <CustomInput
                    name="referrerBonus"
                    control={control}
                    label="Referrer Bonus"
                    placeholder="Enter amount"
                    inputType="decimal"
                    required
                    disabled={isViewMode}
                  />
                )}
                {bonusEligibleRoles !== 'referrer' && referralType === 'signup' && (
                  <CustomInput
                    name="refereeBonus"
                    control={control}
                    label="Referee Bonus"
                    placeholder="Enter amount"
                    inputType="decimal"
                    required
                    disabled={isViewMode}
                  />
                )}
                {referralType === 'first_deposit' && (
                  <CustomInput
                    name="refereeMinimumDepositAmount"
                    control={control}
                    label="Minimum Deposit Amount"
                    placeholder="Enter amount"
                    inputType="decimal"
                    required
                    disabled={isViewMode}
                  />
                )}
              </div>

              {referralType === 'first_deposit' && (
                <>
                  {/* Referee Release Type, Maximum Bonus Amount, Referee Bonus (%) */}
                  {bonusEligibleRoles !== 'referrer' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      <CustomSelect
                        name="refereeReleaseType"
                        control={control}
                        label="Referee Release Type"
                        placeholder="Select type"
                        options={releaseTypeOptions}
                        required
                        disabled={isViewMode}
                      />
                      <CustomInput
                        name="refereeMaximumBonus"
                        control={control}
                        label="Maximum Bonus Amount"
                        placeholder="Enter amount"
                        inputType="decimal"
                        required
                        disabled={isViewMode}
                      />
                      {refereeReleaseType === 'percentage' && (
                        <CustomInput
                          name="refereeBonusPercentage"
                          control={control}
                          label="Referee Bonus (%)"
                          placeholder="Enter percentage"
                          inputType="decimal"
                          required
                          disabled={isViewMode}
                        />
                      )}
                    </div>
                  )}

                  {/* Referrer Release Type, Minimum Bonus Amount, Referrer Bonus (%) */}
                  {bonusEligibleRoles !== 'referee' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      <CustomSelect
                        name="referrerReleaseType"
                        control={control}
                        label="Referrer Release Type"
                        placeholder="Select type"
                        options={releaseTypeOptions}
                        required
                        disabled={isViewMode}
                      />
                      <CustomInput
                        name="referrerMinimumBonus"
                        control={control}
                        label="Minimum Bonus Amount"
                        placeholder="Enter amount"
                        inputType="decimal"
                        required
                        disabled={isViewMode}
                      />
                      {referrerReleaseType === 'percentage' && (
                        <CustomInput
                          name="referrerBonusPercentage"
                          control={control}
                          label="Referrer Bonus (%)"
                          placeholder="Enter percentage"
                          inputType="decimal"
                          required
                          disabled={isViewMode}
                        />
                      )}
                    </div>
                  )}
                </>
              )}
            </>
          )}

          {/* Turnover Formula & Multiplier */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <CustomSelect
              name="turnoverFormula"
              control={control}
              label="Turnover Formula"
              placeholder="Select formula"
              options={filteredTurnoverOptions}
              required
              disabled={isViewMode}
            />
            <CustomSelect
              name="turnoverMultiplier"
              control={control}
              label="Turnover Multiplier"
              placeholder="Select multiplier"
              options={turnoverMultiplierOptions}
              required
              disabled={isViewMode}
            />
          </div>

          {/* Minimum Odd, Maximum Odd, Bet Type */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <CustomInput
              name="minimumOdd"
              control={control}
              label="Minimum Odd"
              placeholder="Enter minimum odd"
              inputType="decimal"
              disabled={isViewMode}
            />
            <CustomInput
              name="maximumOdd"
              control={control}
              label="Maximum Odd"
              placeholder="Enter maximum odd"
              inputType="decimal"
              disabled={isViewMode}
            />
            <CustomSelect
              name="betType"
              control={control}
              label="Bet Type"
              placeholder="Select bet type"
              options={betTypeOptions}
              required
              disabled={isViewMode}
            />
          </div>

          {/* Select Categories */}
          <CategoryAccordion
            selectedIds={selectedCategoryIds}
            onSelectionChange={setSelectedCategoryIds}
            onFilteredSelectionChange={handleFilteredSelectionChange}
            onGamingMenuLoad={handleGamingMenuLoad}
            isDisabled={isViewMode}
          />

          {/* Installments & Expire in days */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <CustomInput
              name="installments"
              control={control}
              label="Installments"
              placeholder="Enter installments"
              inputType="numeric"
              disabled={isViewMode}
              required
            />
            <CustomInput
              name="expireInDays"
              control={control}
              label="Expire in days"
              placeholder="Enter days"
              inputType="numeric"
              disabled={isViewMode}
              required
            />
          </div>

          {/* Select Claim Period (Day) */}
          <MultiSelectChips
            label="Select Claim Period (Day)"
            selectedItems={selectedDays}
            availableItems={daysOfWeek}
            onChange={setSelectedDays}
            disabled={isViewMode}
          />

          {/* Select Claim Period (Month) */}
          <MultiSelectChips
            label="Select Claim Period (Month)"
            selectedItems={selectedMonths}
            availableItems={months}
            onChange={setSelectedMonths}
            disabled={isViewMode}
          />

          {/* Claim Period From & To */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <CustomTimePicker
              name="claimPeriodFrom"
              control={control}
              label="Claim Period From"
              disabled={isViewMode}
            />
            <CustomTimePicker
              name="claimPeriodTo"
              control={control}
              label="Claim Period To"
              disabled={isViewMode}
            />
          </div>

          {/* Submit/Action Buttons */}
          <div className="pt-4 flex gap-4">
            {!isViewMode && (
              <Button type="submit" disabled={bonusLoading} size="lg">
                {bonusLoading ? (
                  <span className="inline-flex gap-2 items-center">
                    <Loader2 className="animate-spin" />
                    Submitting...
                  </span>
                ) : (
                  'Submit'
                )}
              </Button>
            )}
            {isViewMode && (
              <Button type="button" onClick={onClose}>
                Close
              </Button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default Form;
