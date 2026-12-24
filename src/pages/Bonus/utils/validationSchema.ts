import z from 'zod';

const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;
const isPercentageMax100 = (value?: string) => {
  if (value === undefined || value === null) return true;
  const trimmed = value.trim();
  if (trimmed === '') return true;
  const numberValue = Number(trimmed);
  return !Number.isNaN(numberValue) && numberValue <= 100;
};
const isNumberMinOne = (value?: string) => {
  if (value === undefined || value === null) return true;
  const trimmed = value.trim();
  if (trimmed === '') return true;
  const numberValue = Number(trimmed);
  return !Number.isNaN(numberValue) && numberValue >= 1;
};

export const bonusSchema = z
  .object({
    bonusCategory: z.union([z.literal('joining'), z.literal('deposit'), z.literal('referral')]),
    bonusName: z
      .string()
      .min(1, 'Bonus name is required')
      .max(25, 'Bonus name must be at most 25 characters'),

    description: z
      .string()
      .min(1, 'Description is required')
      .max(50, 'Description must be at most 50 characters'),
    bonusStatus: z.union([z.literal('active'), z.literal('inactive')]),
    fromDate: z.string().min(1, 'From date is required'),
    toDate: z.string().min(1, 'To date is required'),
    approvalMethod: z.union([z.literal('auto'), z.literal('manual')]),
    limitMaxApplicants: z.string().optional(),
    limitSingleApplicant: z.string().min(1, 'Limit per Applicant is required'),

    frequency: z.union([
      z.literal('every'),
      z.literal('daily'),
      z.literal('weekly'),
      z.literal('monthly'),
    ]),
    minimumDeposit: z.string().optional(),
    maximumBonus: z.string().optional(),
    releaseType: z.union([z.literal('fixed'), z.literal('percentage')]),
    percentageGiven: z.string().optional(),

    bonusEligibleRoles: z
      .union([z.literal('both'), z.literal('referrer'), z.literal('referee')])
      .optional(),
    referralType: z.union([z.literal('signup'), z.literal('first_deposit')]).optional(),
    referrerBonus: z.string().optional(),
    refereeBonus: z.string().optional(),

    refereeMinimumDepositAmount: z.string().optional(),

    refereeReleaseType: z.union([z.literal('fixed'), z.literal('percentage')]),
    refereeMaximumBonus: z.string().optional(),
    refereeBonusPercentage: z.string().optional(),

    referrerReleaseType: z.union([z.literal('fixed'), z.literal('percentage')]),
    referrerMinimumBonus: z.string().optional(),
    referrerBonusPercentage: z.string().optional(),

    turnoverFormula: z.union([z.literal('bonus_multiplier'), z.literal('deposit_multiplier')]),
    turnoverMultiplier: z.string().min(1, 'Turnover multiplier is required'),

    minimumOdd: z.string().optional(),
    maximumOdd: z.string().optional(),
    betType: z.union([z.literal('all'), z.literal('back'), z.literal('lay')]),
    installments: z.string().min(1, 'Installments is required'),
    expireInDays: z.string().min(1, 'Expire in days is required'),
    claimPeriodFrom: z
      .string()
      .min(1, 'Claim Period From is required')
      .regex(timeRegex, 'Invalid time format (HH:mm)'),

    claimPeriodTo: z
      .string()
      .min(1, 'Claim Period To is required')
      .regex(timeRegex, 'Invalid time format (HH:mm)'),
  })
  .refine(
    (data) => {
      return data.claimPeriodTo > data.claimPeriodFrom;
    },
    {
      message: 'Claim Period To must be after Claim Period From',
      path: ['claimPeriodTo'],
    }
  )
  .refine(
    (data) => {
      // Only validate percentageGiven when releaseType is 'percentage'
      if (data.bonusCategory !== 'referral' && data.releaseType === 'percentage') {
        return data.percentageGiven && data.percentageGiven.trim() !== '';
      }
      return true;
    },
    {
      message: 'Percentage is required when release type is percentage',
      path: ['percentageGiven'],
    }
  )
  .refine(
    (data) => {
      if (data.bonusCategory !== 'referral' && data.releaseType === 'percentage') {
        return isPercentageMax100(data.percentageGiven);
      }
      return true;
    },
    {
      message: 'Percentage must be at most 100',
      path: ['percentageGiven'],
    }
  )
  .refine(
    (data) => {
      return isNumberMinOne(data.minimumOdd);
    },
    {
      message: 'Minimum odd must be at least 1',
      path: ['minimumOdd'],
    }
  )
  .refine(
    (data) => {
      return isNumberMinOne(data.maximumOdd);
    },
    {
      message: 'Maximum odd must be at least 1',
      path: ['maximumOdd'],
    }
  )
  .refine(
    (data) => {
      if (data.bonusCategory !== 'referral') {
        return data.minimumDeposit?.trim() !== '';
      }
      return true;
    },
    {
      message: 'Minimum deposit is required',
      path: ['minimumDeposit'],
    }
  )
  .refine(
    (data) => {
      if (data.bonusCategory !== 'referral') {
        return data.maximumBonus?.trim() !== '';
      }
      return true;
    },
    {
      message: 'Maximum bonus is required',
      path: ['maximumBonus'],
    }
  )
  // Referral bonus validations
  .refine(
    (data) => {
      // Only apply these validations if bonusCategory is 'referral'
      if (data.bonusCategory !== 'referral') return true;

      // If bonusEligibleRoles is 'both', both referrer and referee bonus are required
      if (data.bonusEligibleRoles === 'both' && data.referralType === 'signup') {
        return data.referrerBonus && data.referrerBonus.trim() !== '';
      }
      return true;
    },
    {
      message: 'Referrer Bonus is required when eligible roles is Both',
      path: ['referrerBonus'],
    }
  )
  .refine(
    (data) => {
      if (data.bonusCategory !== 'referral') return true;

      if (data.bonusEligibleRoles === 'both' && data.referralType === 'signup') {
        return data.refereeBonus && data.refereeBonus.trim() !== '';
      }
      return true;
    },
    {
      message: 'Referee Bonus is required when eligible roles is Both',
      path: ['refereeBonus'],
    }
  )
  .refine(
    (data) => {
      if (data.bonusCategory !== 'referral') return true;

      if (
        (data.bonusEligibleRoles === 'both' || data.bonusEligibleRoles === 'referee') &&
        data.refereeReleaseType === 'percentage' &&
        data.referralType === 'first_deposit'
      ) {
        return isPercentageMax100(data.refereeBonusPercentage);
      }
      return true;
    },
    {
      message: 'Referee Bonus Percentage must be at most 100',
      path: ['refereeBonusPercentage'],
    }
  )
  .refine(
    (data) => {
      if (data.bonusCategory !== 'referral') return true;

      // If bonusEligibleRoles is 'referee', only referee bonus is required
      if (data.bonusEligibleRoles === 'referee' && data.referralType === 'signup') {
        return data.refereeBonus && data.refereeBonus.trim() !== '';
      }
      return true;
    },
    {
      message: 'Referee Bonus is required',
      path: ['refereeBonus'],
    }
  )
  .refine(
    (data) => {
      if (data.bonusCategory !== 'referral') return true;

      if (
        (data.bonusEligibleRoles === 'both' || data.bonusEligibleRoles === 'referrer') &&
        data.referrerReleaseType === 'percentage' &&
        data.referralType === 'first_deposit'
      ) {
        return isPercentageMax100(data.referrerBonusPercentage);
      }
      return true;
    },
    {
      message: 'Referrer Bonus Percentage must be at most 100',
      path: ['referrerBonusPercentage'],
    }
  )
  .refine(
    (data) => {
      if (data.bonusCategory !== 'referral') return true;

      // If bonusEligibleRoles is 'referrer', only referrer bonus is required
      if (data.bonusEligibleRoles === 'referrer' && data.referralType === 'signup') {
        return data.referrerBonus && data.referrerBonus.trim() !== '';
      }
      return true;
    },
    {
      message: 'Referrer Bonus is required',
      path: ['referrerBonus'],
    }
  )
  // Minimum deposit validation for On First Deposit
  .refine(
    (data) => {
      if (data.bonusCategory !== 'referral') return true;
      // If referralType is 'first_deposit', minimum deposit is required
      if (data.referralType === 'first_deposit') {
        return data.refereeMinimumDepositAmount && data.refereeMinimumDepositAmount.trim() !== '';
      }
      return true;
    },
    {
      message: 'Minimum Deposit is required for On First Deposit',
      path: ['refereeMinimumDepositAmount'],
    }
  )
  // Referee release type validations
  .refine(
    (data) => {
      if (data.bonusCategory !== 'referral') return true;

      // If bonusEligibleRoles is 'both' or 'referee', referee release type fields are required
      if (
        (data.bonusEligibleRoles === 'both' || data.bonusEligibleRoles === 'referee') &&
        data.referralType === 'first_deposit'
      ) {
        return data.refereeReleaseType && data.refereeReleaseType.trim() !== '';
      }
      return true;
    },
    {
      message: 'Referee Release Type is required',
      path: ['refereeReleaseType'],
    }
  )
  .refine(
    (data) => {
      if (data.bonusCategory !== 'referral') return true;

      if (
        (data.bonusEligibleRoles === 'both' || data.bonusEligibleRoles === 'referee') &&
        data.referralType === 'first_deposit'
      ) {
        return data.refereeMaximumBonus && data.refereeMaximumBonus.trim() !== '';
      }
      return true;
    },
    {
      message: 'Maximum Bonus Amount is required',
      path: ['refereeMaximumBonus'],
    }
  )
  .refine(
    (data) => {
      if (data.bonusCategory !== 'referral') return true;

      // If referee release type is 'percentage', percentage is required
      if (
        (data.bonusEligibleRoles === 'both' || data.bonusEligibleRoles === 'referee') &&
        data.refereeReleaseType === 'percentage' &&
        data.referralType === 'first_deposit'
      ) {
        return data.refereeBonusPercentage && data.refereeBonusPercentage.trim() !== '';
      }
      return true;
    },
    {
      message: 'Referee Bonus Percentage is required when release type is percentage',
      path: ['refereeBonusPercentage'],
    }
  )
  // Referrer release type validations
  .refine(
    (data) => {
      if (data.bonusCategory !== 'referral') return true;

      // If bonusEligibleRoles is 'both' or 'referrer', referrer release type fields are required
      if (
        (data.bonusEligibleRoles === 'both' || data.bonusEligibleRoles === 'referrer') &&
        data.referralType === 'first_deposit'
      ) {
        return data.referrerReleaseType && data.referrerReleaseType.trim() !== '';
      }
      return true;
    },
    {
      message: 'Referrer Release Type is required',
      path: ['referrerReleaseType'],
    }
  )
  .refine(
    (data) => {
      if (data.bonusCategory !== 'referral') return true;

      if (
        (data.bonusEligibleRoles === 'both' || data.bonusEligibleRoles === 'referrer') &&
        data.referralType === 'first_deposit'
      ) {
        return data.referrerMinimumBonus && data.referrerMinimumBonus.trim() !== '';
      }
      return true;
    },
    {
      message: 'Minimum Bonus Amount is required',
      path: ['referrerMinimumBonus'],
    }
  )
  .refine(
    (data) => {
      if (data.bonusCategory !== 'referral') return true;

      // If referrer release type is 'percentage', percentage is required
      if (
        (data.bonusEligibleRoles === 'both' || data.bonusEligibleRoles === 'referrer') &&
        data.referrerReleaseType === 'percentage' &&
        data.referralType === 'first_deposit'
      ) {
        return data.referrerBonusPercentage && data.referrerBonusPercentage.trim() !== '';
      }
      return true;
    },
    {
      message: 'Referrer Bonus Percentage is required when release type is percentage',
      path: ['referrerBonusPercentage'],
    }
  );

export type BonusFormData = z.infer<typeof bonusSchema>;
