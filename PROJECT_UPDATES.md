# JeetExchange Admin – Project Updates

Running log of what is enabled, what is disabled and what changed.
Add a new entry at the top of the **Change log** for every change, and keep **Current status** up to date.

## Current status

| Area                                                               | Status   | Notes                                 |
| ------------------------------------------------------------------ | -------- | ------------------------------------- |
| Cricket                                                            | Enabled  | Only live sport                       |
| Soccer, Tennis                                                     | Disabled | Options commented out                 |
| Casino Control                                                     | Disabled | Sidebar item and routes commented out |
| Casino reports, casino tabs in user details, casino dashboard card | Enabled  | Not part of the Casino Control change |

## Change log

### 2026-12-29

**Soccer and Tennis options disabled (Cricket only)**

These sports had no pages of their own, only tabs and filter options.

| Screen                             | File                                                                         |
| ---------------------------------- | ---------------------------------------------------------------------------- |
| Bet List, P/L by Event, Bet Config | `src/utils/constent.ts` (`Sports`, `SportsTabs`)                             |
| Sport Analysis                     | `src/pages/SportAnalysis/constants.ts`                                       |
| Fixtures                           | `src/pages/EventManagement/constants.ts`                                     |
| Events                             | `src/pages/EventManagement/EventManagement.tsx`                              |
| Dashboard game filter              | `src/pages/dashboard/DashboardPage.tsx`                                      |
| Live Events                        | `src/components/common/InPlay.tsx`                                           |
| User bet history                   | `src/pages/Downline/AccountDetails/BetHistoryDetails/UserSportsBets.tsx`     |
| User betting P/L bets              | `src/pages/Downline/AccountDetails/BettingPlDetails/ParticularSportBets.tsx` |
| Sport Permission modal             | `src/pages/Downline/Modal/SportPermission.tsx`                               |

The Sport Permission modal hides these sports through `HIDDEN_SPORTS` in `src/utils/constent.ts`. They stay in
`initialSports` because the modal submits the full list, and dropping them could lose saved permissions.

**Casino Control disabled**

- Sidebar item: `src/components/common/EnhancedSidebar.tsx`
- `/casino-management` routes and imports: `src/App.tsx`
- Default landing page lists: `src/components/ModuleRoute.tsx`, `src/utils/managePermission.ts`
- Page files in `src/pages/CasinoManagement/` are kept.

## How to re-enable

- **A sport:** uncomment it in the files above and remove it from `HIDDEN_SPORTS`.
- **Casino Control:** uncomment the code in the four files listed under "Casino Control disabled".
