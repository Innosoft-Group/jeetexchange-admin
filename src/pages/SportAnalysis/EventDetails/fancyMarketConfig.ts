export type FancySideDisplay = {
  label: string;
  side: 'back' | 'lay';
  // Overrides the back(blue)/lay(pink) shading for display only, without
  // affecting which odds ladder (back vs lay) the side reads its data from.
  color?: 'back' | 'lay';
};

export type FancyMarketDisplayConfig = {
  sides: FancySideDisplay[];
};

const yesNoSides: FancySideDisplay[] = [
  { label: 'No', side: 'lay' },
  { label: 'Yes', side: 'back' },
];

const FANCY_MARKET_DISPLAY_CONFIG: Record<string, FancyMarketDisplayConfig> = {
  session: { sides: yesNoSides },
  meter: { sides: yesNoSides },
  khado: { sides: yesNoSides },
  fancy1: { sides: yesNoSides },
  oddeven: {
    sides: [
      { label: 'Odd', side: 'back' },
      { label: 'Even', side: 'lay', color: 'back' },
    ],
  },
  cricketcasino: {
    sides: [{ label: 'Back', side: 'back' }],
  },
};

const DEFAULT_FANCY_MARKET_DISPLAY_CONFIG: FancyMarketDisplayConfig = { sides: yesNoSides };

export const getFancyMarketDisplayConfig = (gameType?: string): FancyMarketDisplayConfig => {
  const key = gameType?.trim().toLowerCase();
  return (key && FANCY_MARKET_DISPLAY_CONFIG[key]) || DEFAULT_FANCY_MARKET_DISPLAY_CONFIG;
};
