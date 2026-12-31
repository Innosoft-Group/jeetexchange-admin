# JeetExchange Admin – Project Updates

Running log of what is enabled, what is disabled and what changed.
Add a new entry at the top of the **Change log** for every change, and keep **Current status** up to date.

## Current status

| Area                                                 | Status   | Notes                                                 |
| ---------------------------------------------------- | -------- | ----------------------------------------------------- |
| Cricket                                              | Enabled  | Only live sport                                       |
| Soccer, Tennis                                       | Disabled | Options commented out                                 |
| Casino Control                                       | Disabled | Sidebar item and routes commented out                 |
| Other casino pages, tabs, filters and dashboard card | Disabled | Commented out                                         |
| Casino Partnership and Commission in Create Member   | Disabled | Fields, validation and payload values commented out   |
| Party Win Loss                                       | Disabled | Report and user details tab commented out             |
| Commission on user Account Summary                   | Removed  | Display and edit controls removed                     |
| Activity Log eye button                              | Disabled | ISP and City / State / Country always show as `*****` |

## Change log

### 2026-12-31

- Account Summary: removed the Commission row and its edit controls (`src/pages/Downline/AccountDetails/AccountSummary.tsx`). The API hook is kept.
- Sidebar: the collapsed sidebar shows a J icon instead of a cut-off logo (`src/components/common/EnhancedSidebar.tsx`, `public/images/jeetexchange-icon.png`).
- Activity Log tables: eye button disabled, and ISP and location always masked (IP Address stays visible) (`src/pages/ActivityLogs/index.tsx`, `src/pages/Downline/AccountDetails/ActivityLog.tsx`). Exports are unchanged.

### 2026-12-29

**Create Member: Casino Partnership and Commission removed**

- Fields and payload values: `src/pages/Downline/Modal/CreateMember.tsx`
- Validation (`addMemberSchema`): `src/utils/validation.tsx`
- Only `partnership` is sent now. `casinoPartnership` and `commission` are no longer in the payload.

**Remaining casino pages and options disabled**

- Casino Bet List, P/L by Casino Downline and P/L by Casino Players: `src/components/common/EnhancedSidebar.tsx`, `src/App.tsx`
- User details `casino-detail` route: `src/App.tsx`
- User Bet List and Betting Pnl casino tabs: `UserBetHistory.tsx`, `UserBettingPL.tsx` in `src/pages/Downline/AccountDetails/`
- User account statement "Casino" type: `src/pages/Downline/AccountDetails/AccontSatatementTransection/SportsTransection.tsx`
- Account Statement "CasinoBetRefund" filter: `src/pages/RoleWiseAccountStatement/index.tsx`
- P/L by Event casino tab (`EventTabs`) and Sport Permission casino row (`HIDDEN_SPORTS`): `src/utils/constent.ts`
- Downline list "Casino Partnership %" column: `src/pages/Downline/AllDownlineListing.tsx`
- Dashboard casino card and its API call, "CASINO" top user filter, casino in Top Categories: `src/pages/dashboard/DashboardPage.tsx`
- Page, hook and API files are kept.

**Live scorecard resizes to fit its content**

- New hook `src/hooks/useScorecardAutoHeight.ts`, used by `src/components/common/EventMediaFrame.tsx` on the Sport Analysis event page.
- If the scorecard provider doesn't report a height, the old fixed height and arrow button are used.

**Party Win Loss disabled**

- Sidebar item under My Reports: `src/components/common/EnhancedSidebar.tsx` (two places)
- `/party-win-loss` route, user details route and imports: `src/App.tsx`
- User details tab: `src/pages/Downline/AccountDetails/AccountDetails.tsx`
- Page, hook and API files are kept.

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
- **Party Win Loss:** uncomment the code in the three files listed under "Party Win Loss disabled".
- **Other casino items:** uncomment the code in the files listed under "Remaining casino pages and options disabled", remove Casino from `HIDDEN_SPORTS`, and remove the casino filter in the dashboard Top Categories data.
- **Casino Partnership and Commission in Create Member:** uncomment the code in the two files listed under that entry.
