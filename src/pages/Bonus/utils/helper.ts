import {
  ApprovalType,
  BetType,
  BonusCategory,
  BonusEligibleRole,
  BonusGameCategory,
  BonusResponse,
  BonusStatus,
  FormApprovalType,
  FormBetType,
  FormBonusCategory,
  FormBonusEligibleRole,
  FormBonusStatus,
  FormFrequency,
  FormReferralType,
  FormReleaseType,
  FormTurnoverFormula,
  Frequency,
  ReferralType,
  ReleaseType,
  TurnoverFormula,
  UpsertBonusRequest,
} from '@/types/bonus';
import { BonusFormData } from './validationSchema';
import dayjs from 'dayjs';

export interface FieldConfig {
  name: string;
  show: FormBonusCategory[];
}

export const fieldVisibilityConfig: Record<string, FormBonusCategory[]> = {
  // Example: These fields only show for specific bonus types
  limitMaxApplicants: ['joining', 'deposit'],
  limitSingleApplicant: ['deposit'],
  minimumDeposit: ['joining', 'deposit'],
  maximumBonus: ['joining', 'deposit'],
  releaseType: ['joining', 'deposit'],
  frequency: ['deposit'],
  bonusEligibleRoles: ['referral'],
};

export const shouldShowField = (
  fieldName: string,
  selectedCategory: FormBonusCategory
): boolean => {
  const allowedCategories = fieldVisibilityConfig[fieldName];
  if (!allowedCategories) return false; // hide by default if not in config
  return allowedCategories.includes(selectedCategory);
};

export const transformFormToApi = (
  formData: BonusFormData,
  selectedDays: number[],
  selectedMonths: number[],
  selectedCategories: number[] = []
): UpsertBonusRequest => {
  // Map frontend category to API category
  const categoryMap: Record<FormBonusCategory, BonusCategory> = {
    joining: 'JoiningBonus',
    deposit: 'DepositBonus',
    referral: 'ReferralBonus',
  };

  // Map frontend status to API status
  const statusMap: Record<FormBonusStatus, BonusStatus> = {
    active: 'Active',
    inactive: 'Inactive',
  };

  // Map frontend approval to API approval
  const approvalMap: Record<FormApprovalType, ApprovalType> = {
    auto: 'AUTO',
    manual: 'MANUAL',
  };

  // Map frontend frequency to API frequency
  const frequencyMap: Record<FormFrequency, Frequency> = {
    every: 'EVERY',
    daily: 'DAILY',
    weekly: 'WEEKLY',
    monthly: 'MONTHLY',
  };

  // Map frontend release type to API release type
  const releaseTypeMap: Record<FormReleaseType, ReleaseType> = {
    fixed: 'FIXED',
    percentage: 'PERCENTAGE',
  };

  // Map frontend turnover formula to API turnover formula
  const turnoverFormulaMap: Record<FormTurnoverFormula, TurnoverFormula> = {
    bonus_multiplier: 'BONUS_MULTIPLIER',
    deposit_multiplier: 'DEPOSIT_PLUS_BONUS_MULTIPLIER',
  };

  // Map frontend bet type to API bet type
  const betTypeMap: Record<FormBetType, BetType> = {
    all: 'All',
    back: 'Back',
    lay: 'Lay',
  };

  // Map frontend eligible roles to API eligible roles
  const eligibleRolesMap: Record<FormBonusEligibleRole, BonusEligibleRole> = {
    both: 'BOTH',
    referrer: 'REFERRER',
    referee: 'REFEREE',
  };

  // Map frontend referral type to API referral type
  const referralTypeMap: Record<FormReferralType, ReferralType> = {
    first_deposit: 'FTD',
    signup: 'SIGNUP',
  };

  const combineTimeWithToday = (time: string) => {
    if (!time) return undefined;
    const dateTimeString = `${dayjs().format('YYYY-MM-DD')} ${time}`;
    const fullDate = dayjs(dateTimeString);
    if (!fullDate.isValid()) return undefined;

    return fullDate.toISOString();
  };

  const apiData: UpsertBonusRequest = {
    category: categoryMap[formData.bonusCategory],
    name: formData.bonusName,
    description: formData.description,
    status: statusMap[formData.bonusStatus],
    startDate: formData.fromDate ? dayjs(formData.fromDate).startOf('day').toISOString() : '',
    endDate: formData.toDate ? dayjs(formData.toDate).endOf('day').toISOString() : '',
    approvalType: approvalMap[formData.approvalMethod],
    maxApplicants: formData.limitMaxApplicants ? Number(formData.limitMaxApplicants) : undefined,
    maxPerUser: formData.limitSingleApplicant ? Number(formData.limitSingleApplicant) : undefined,

    percentage: formData.percentageGiven ? Number(formData.percentageGiven) : undefined,
    turnoverFormula: turnoverFormulaMap[formData.turnoverFormula],
    multiplier: Number(formData.turnoverMultiplier),
    minOdd: formData.minimumOdd ? Number(formData.minimumOdd) : undefined,
    maxOdd: formData.maximumOdd ? Number(formData.maximumOdd) : undefined,
    betType: betTypeMap[formData.betType],
    installments: formData.installments ? Number(formData.installments) : undefined,
    expireInDays: formData.expireInDays ? Number(formData.expireInDays) : undefined,
    claimDays: selectedDays.length > 0 ? selectedDays : undefined,
    claimMonths: selectedMonths.length > 0 ? selectedMonths : undefined,
    claimFrom: formData.claimPeriodFrom
      ? combineTimeWithToday(formData.claimPeriodFrom)
      : undefined,
    claimTo: formData.claimPeriodTo ? combineTimeWithToday(formData.claimPeriodTo) : undefined,
    categories: selectedCategories.length > 0 ? selectedCategories : undefined,
  };

  // Add frequency only if category is deposit
  if (formData.bonusCategory === 'deposit') {
    apiData.frequency = frequencyMap[formData.frequency];
  }

  if (formData.bonusCategory !== 'referral') {
    apiData.minDepositAmount = formData.minimumDeposit
      ? Number(formData.minimumDeposit)
      : undefined;
    apiData.maxBonusAmount = formData.maximumBonus ? Number(formData.maximumBonus) : undefined;
    apiData.releaseType = releaseTypeMap[formData.releaseType];
  }

  // Add referral-specific fields if category is referral
  if (formData.bonusCategory === 'referral') {
    apiData.bonusEligibleRole = formData.bonusEligibleRoles
      ? eligibleRolesMap[formData.bonusEligibleRoles]
      : undefined;
    apiData.referralType = formData.referralType
      ? referralTypeMap[formData.referralType]
      : undefined;

    // Referrer fields
    if (apiData.referralType === 'FTD') {
      if (formData.refereeMinimumDepositAmount) {
        apiData.minDepositAmount = Number(formData.refereeMinimumDepositAmount);
      }

      if (formData.referrerMinimumBonus) {
        apiData.referrerMinBonusAmount = Number(formData.referrerMinimumBonus);
      }
      if (formData.referrerReleaseType) {
        apiData.referrerReleaseType = releaseTypeMap[formData.referrerReleaseType];
      }
      if (formData.referrerBonusPercentage) {
        apiData.referrerPercentage = Number(formData.referrerBonusPercentage);
      }

      // Referee fields
      if (formData.refereeMaximumBonus) {
        apiData.maxBonusAmount = Number(formData.refereeMaximumBonus);
      }
      if (formData.refereeReleaseType) {
        apiData.releaseType = releaseTypeMap[formData.refereeReleaseType];
      }
      if (formData.refereeBonusPercentage) {
        apiData.percentage = Number(formData.refereeBonusPercentage);
      }
    } else if (apiData.referralType === 'SIGNUP') {
      // Referrer fields
      if (formData.refereeBonus) {
        apiData.maxBonusAmount = Number(formData.refereeBonus);
      }
      if (formData.referrerBonus) {
        apiData.referrerMinBonusAmount = Number(formData.referrerBonus);
      }
    }
  }

  const filteredPayload = Object.fromEntries(
    Object.entries(apiData).filter(([_, value]) => {
      if (Array.isArray(value)) return value.length > 0; // remove empty arrays
      return value !== '' && value !== null && value !== undefined;
    })
  );
  return filteredPayload as UpsertBonusRequest;
};

// Transform API data back to form format
export const transformApiToForm = (
  apiData: BonusResponse
): {
  formData: Partial<BonusFormData>;
  selectedDays: number[];
  selectedMonths: number[];
  selectedCategories: BonusGameCategory[];
} => {
  // Reverse category mapping
  const categoryReverseMap: Record<BonusCategory, FormBonusCategory> = {
    JoiningBonus: 'joining',
    DepositBonus: 'deposit',
    ReferralBonus: 'referral',
  };

  // Reverse status mapping
  const statusReverseMap: Record<BonusStatus, FormBonusStatus> = {
    Active: 'active',
    Inactive: 'inactive',
  };

  // Reverse approval mapping
  const approvalReverseMap: Record<ApprovalType, FormApprovalType> = {
    AUTO: 'auto',
    MANUAL: 'manual',
  };

  // Reverse frequency mapping
  const frequencyReverseMap: Record<Frequency, FormFrequency> = {
    EVERY: 'every',
    DAILY: 'daily',
    WEEKLY: 'weekly',
    MONTHLY: 'monthly',
  };

  // Reverse release type mapping
  const releaseTypeReverseMap: Record<ReleaseType, FormReleaseType> = {
    FIXED: 'fixed',
    PERCENTAGE: 'percentage',
  };

  // Reverse turnover formula mapping
  const turnoverFormulaReverseMap: Record<TurnoverFormula, FormTurnoverFormula> = {
    BONUS_MULTIPLIER: 'bonus_multiplier',
    DEPOSIT_PLUS_BONUS_MULTIPLIER: 'deposit_multiplier',
  };

  // Reverse bet type mapping
  const betTypeReverseMap: Record<BetType, FormBetType> = {
    All: 'all',
    Back: 'back',
    Lay: 'lay',
  };

  // Reverse eligible roles mapping
  const eligibleRolesReverseMap: Record<BonusEligibleRole, FormBonusEligibleRole> = {
    BOTH: 'both',
    REFERRER: 'referrer',
    REFEREE: 'referee',
  };

  // Reverse referral type mapping
  const referralTypeReverseMap: Record<ReferralType, FormReferralType> = {
    FTD: 'first_deposit',
    SIGNUP: 'signup',
  };

  // Extract time from ISO date string (HH:mm format)
  const extractTime = (isoString: string | undefined): string => {
    if (!isoString) return '';
    const date = dayjs(isoString);
    if (!date.isValid()) return '';
    return date.format('HH:mm');
  };

  // Extract date from ISO string (YYYY-MM-DD format)
  const extractDate = (isoString: string | undefined): string => {
    if (!isoString) return '';
    const date = dayjs(isoString);
    if (!date.isValid()) return '';
    return date.format('YYYY-MM-DD');
  };

  const formData: Partial<BonusFormData> = {
    bonusCategory: categoryReverseMap[apiData.category],
    bonusName: apiData.name,
    description: apiData.description,
    bonusStatus: statusReverseMap[apiData.status],
    fromDate: extractDate(apiData.startDate),
    toDate: extractDate(apiData.endDate),
    approvalMethod: approvalReverseMap[apiData.approvalType],
    limitMaxApplicants: apiData.maxApplicants?.toString() || '',
    limitSingleApplicant: apiData.maxPerUser?.toString() || '1',
    turnoverFormula: apiData.turnoverFormula
      ? turnoverFormulaReverseMap[apiData.turnoverFormula]
      : 'bonus_multiplier',
    turnoverMultiplier: apiData.multiplier?.toString() || '1',
    minimumOdd: apiData.minOdd?.toString() || '',
    maximumOdd: apiData.maxOdd?.toString() || '',
    betType: apiData.betType ? betTypeReverseMap[apiData.betType] : 'all',
    installments: apiData.installments?.toString() || '',
    expireInDays: apiData.expireInDays?.toString() || '',
    claimPeriodFrom: extractTime(apiData.claimFrom) || '00:00',
    claimPeriodTo: extractTime(apiData.claimTo) || '00:00',
  };

  // Add frequency if present (for deposit bonus)
  if (apiData.frequency) {
    formData.frequency = frequencyReverseMap[apiData.frequency];
  } else {
    formData.frequency = 'every';
  }

  // Handle non-referral bonus fields
  if (apiData.category !== 'ReferralBonus') {
    formData.minimumDeposit = apiData.minDepositAmount?.toString() || '';
    formData.maximumBonus = apiData.maxBonusAmount?.toString() || '';
    formData.releaseType = apiData.releaseType
      ? releaseTypeReverseMap[apiData.releaseType]
      : 'fixed';
    formData.percentageGiven = apiData.percentage?.toString() || '';
  }

  // Handle referral bonus fields
  if (apiData.category === 'ReferralBonus') {
    formData.bonusEligibleRoles = apiData.bonusEligibleRole
      ? eligibleRolesReverseMap[apiData.bonusEligibleRole]
      : 'both';
    formData.referralType = apiData.referralType
      ? referralTypeReverseMap[apiData.referralType]
      : 'signup';

    // For FTD (First Deposit) referral type
    if (apiData.referralType === 'FTD') {
      formData.refereeMinimumDepositAmount = apiData.minDepositAmount?.toString() || '';

      // Referrer fields
      formData.referrerMinimumBonus = apiData.referrerMinBonusAmount?.toString() || '';
      formData.referrerReleaseType = apiData.referrerReleaseType
        ? releaseTypeReverseMap[apiData.referrerReleaseType]
        : 'fixed';
      formData.referrerBonusPercentage = apiData.referrerPercentage?.toString() || '';

      // Referee fields
      formData.refereeMaximumBonus = apiData.maxBonusAmount?.toString() || '';
      formData.refereeReleaseType = apiData.releaseType
        ? releaseTypeReverseMap[apiData.releaseType]
        : 'fixed';
      formData.refereeBonusPercentage = apiData.percentage?.toString() || '';
    }
    // For SIGNUP referral type
    else if (apiData.referralType === 'SIGNUP') {
      formData.referrerBonus = apiData.referrerMinBonusAmount?.toString() || '';
      formData.refereeBonus = apiData.maxBonusAmount?.toString() || '';
    }
  }

  return {
    formData,
    selectedDays: apiData.claimDays || [],
    selectedMonths: apiData.claimMonths || [],
    selectedCategories: apiData.bonusGameCategories || [],
  };
};
