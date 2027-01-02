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
| Mobile Number in Create Member                       | Required | Must be a valid number, for every role                |
| First login without password change                  | Enabled  | Closing the tab ends the login                        |
| Several accounts in one browser                      | Enabled  | Each tab has its own login; a new tab asks for login  |
| Banking Management                                   | Enabled  | UPI and Bank only; needs backend APIs                 |
| Crypto (requests, accounts, conversion rates)        | Disabled | Commented out; only UPI and Bank are used             |
| Bet Config (event modal and Default Setting)         | Waiting  | Needs backend `/betconfig/dynamic` API                |

## Change log

### 2027-01-02

- Crypto disabled in Banking Management, leaving UPI and Bank: the Crypto tab and its API calls in Deposit/Withdraw Request and Manage Accounts, and the Crypto Conversion Settings page and menu items, are commented out. Old crypto links open the UPI tab. The crypto page, modal and API files are kept (`src/App.tsx`, `src/utils/constent.ts`, `src/hooks/Bankerhooks/`, `src/pages/Banker-management/`, `src/components/common/EnhancedSidebar.tsx`).
- Small UI movements, using the existing Tailwind animate plugin (no new package): dropdowns, date picker and row action menus fade and slide open and closed; the active tab highlight slides; table rows and mobile cards fade in when their records change; sidebar menus, table sub-rows, sports analysis markets and the downline tree slide open and closed; pages fade in on navigation; buttons and pagination react to press and hover. Turned down for users who set "reduce motion" in their system. Helpers: `src/hooks/usePresence.ts`, `useSlidingHighlight.ts`, `usePageTransition.ts`, `src/components/ui/collapse.tsx`, `src/utils/motion.ts`.
- Banking Management is enabled again: Deposit/Withdraw Request, Manage Accounts and Crypto Conversion Settings, in the owner/staff menu (with the `BankingManagement` permission) and the downline user menu (`src/App.tsx`, `src/components/common/EnhancedSidebar.tsx`).
- Deposit/Withdraw Request: exporting from the Bank tab now applies the bank filter (`src/hooks/Bankerhooks/useDwRequest.tsx`).
- Bet Config: Cricket now has a Tied market and no longer has Premium (`src/pages/EventManagement/betConfig/constants.ts`). Soccer and Tennis still list Premium. The backend must accept `TIEDMATCH` as a market type.

### 2026-12-31

- API errors sent as plain text (e.g. "Invalid Credentials" for a wrong MFA code) now show that text instead of "SyntaxError: Unexpected token...". Applies to every page (`src/store/api/apiSlice.ts`).
- Sport Analysis event page: odd/even markets show the Odd and Even results separately instead of adding them together (`src/pages/SportAnalysis/EventDetails/useEventCatalog.ts`, `components/InnerMarketRow.tsx`).
- Login is now per tab: the token moved from a cookie shared by all tabs to the tab's own `sessionStorage`, so Owner, Super Master and Master can be open side by side without mixing data. A refresh keeps the tab's account; a new or reopened tab asks for login. Logging in also clears the previous account's data, and a late 401 for an old account no longer logs out the new one (`src/utils/authToken.ts`, `src/store/slices/authSlice.ts`, `src/store/api/apiSlice.ts`, `src/store/index.ts`).
- Bet Config: the event Bet Config modal and the Default Setting page use the new per-market design (stakes, odds range, profit limits, exposure and bet delay, Premium market, confirm popup, stake-only reset), ported from Ninewicket/rsplay (`src/pages/EventManagement/betConfig/`). **Needs the backend `/betconfig/dynamic` API**; until it is live both screens show "Bet config could not be loaded" and nothing can be saved. The old modal (`modal/BetConfig.tsx`) and old API hooks are kept but unused.
- First login: if the tab is closed before the password is changed, opening the app again shows the login page instead of the change password modal. A refresh in the same tab keeps the modal (this comes from the per-tab login above). The modal's Cancel button is now "Login with another account" and works even if the logout API fails (`src/hooks/useEndSession.ts`, `src/components/common/ChangePassword.tsx`).
- Create Member: Mobile Number is now mandatory and must be a valid number, for every role (`src/utils/validation.tsx`, `src/pages/Downline/Modal/CreateMember.tsx`).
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
