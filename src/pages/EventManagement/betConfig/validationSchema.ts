import { z } from 'zod';
import { MAX_BET_DELAY_SECONDS } from './constants';

const numberField = (label: string) =>
  z.preprocess(
    (val) => {
      if (val === '' || val === null || val === undefined) return undefined;
      const num = Number(val);
      return isNaN(num) ? val : num;
    },
    z
      .number({
        required_error: `${label} is required`,
        invalid_type_error: `${label} must be a number`,
      })
      .min(0, `${label} cannot be negative`)
      .refine((val) => val <= 9999999999, `${label} must be max 10 digits`)
  );

const validateMinMax = (
  data: Record<string, number | undefined>,
  ctx: z.RefinementCtx,
  minKey: string,
  maxKey: string,
  label: string
) => {
  const min = data[minKey];
  const max = data[maxKey];

  if (min !== undefined && max !== undefined && min > max) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: [minKey],
      message: `${label} Min cannot be greater than Max`,
    });

    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: [maxKey],
      message: `${label} Max must be greater than or equal to Min`,
    });
  }
};

const betConfigBaseSchema = z.object({
  inPlayMinStake: numberField('In-play Min Stake'),
  inPlayMaxStake: numberField('In-play Max Stake'),
  offPlayMinStake: numberField('Off-play Min Stake'),
  offPlayMaxStake: numberField('Off-play Max Stake'),
  minOdd: numberField('Min Odds'),
  maxOdd: numberField('Max Odds'),
  maxProfitPerBet: numberField('Max Profit per Bet'),
  maxProfit: numberField('Max Profit per Market'),
  overallExposure: numberField('Exposure Limit'),
  betTiming: numberField('Bet Delay')
    .refine((val) => Number.isInteger(val), 'Bet Delay must be a whole number of seconds')
    .refine(
      (val) => val <= MAX_BET_DELAY_SECONDS,
      `Bet Delay cannot be more than ${MAX_BET_DELAY_SECONDS} seconds`
    ),
});

export const betConfigSchema = betConfigBaseSchema.superRefine((data, ctx) => {
  validateMinMax(data, ctx, 'inPlayMinStake', 'inPlayMaxStake', 'In-play Stake');
  validateMinMax(data, ctx, 'offPlayMinStake', 'offPlayMaxStake', 'Off-play Stake');
  validateMinMax(data, ctx, 'minOdd', 'maxOdd', 'Odds');

  // 0 means "no per-bet limit"; otherwise one bet cannot out-win the whole market
  if (data.maxProfitPerBet > 0 && data.maxProfit > 0 && data.maxProfitPerBet > data.maxProfit) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['maxProfitPerBet'],
      message: 'Max Profit per Bet cannot be greater than Max Profit per Market',
    });
  }
});

export type BetConfigFormValues = z.infer<typeof betConfigBaseSchema>;
