import z from 'zod';

const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;

export const bonusSchema = z
  .object({
    bonusCategory: z.string().min(1, 'Category is required'),
    bonusName: z.string().min(1, 'Bonus name is required'),
    description: z.string().min(1, 'Description is required'),
    bonusStatus: z.string().min(1, 'Status is required'),
    fromDate: z.string().min(1, 'From date is required'),
    toDate: z.string().min(1, 'To date is required'),
    approvalMethod: z.string().min(1, 'Approval method is required'),
    applicantLimit: z.string().optional(),
    limitSingleApplicant: z.string().optional(),
    minimumDeposit: z.string().min(1, 'Minimum deposit is required'),
    maximumBonus: z.string().min(1, 'Maximum bonus is required'),
    releaseType: z.string().min(1, 'Release type is required'),
    percentageGiven: z.string().min(1, 'Percentage given is required'),
    turnoverFormula: z.string().min(1, 'Turnover formula is required'),
    turnoverMultiplier: z.string().min(1, 'Turnover multiplier is required'),
    minimumOdd: z.string().min(1, 'Minimum odd is required'),
    maximumOdd: z.string().min(1, 'Maximum odd is required'),
    betType: z.string().min(1, 'Bet type is required'),
    installments: z.string().optional(),
    expireInDays: z.string().optional(),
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
      path: ['claimPeriodTo'], // show error under To field
    }
  );

export type BonusFormData = z.infer<typeof bonusSchema>;
