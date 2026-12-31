# JeetExchange Admin – Project Updates

Running log of what is enabled, what is disabled and what changed.
Add a new entry at the top of the **Change log** for every change, and keep **Current status** up to date.

## Current status

| Area                               | Status   | Notes                                                 |
| ---------------------------------- | -------- | ----------------------------------------------------- |
| Commission on user Account Summary | Removed  | Display and edit controls removed                     |
| Activity Log eye button            | Disabled | ISP and City / State / Country always show as `*****` |

## Change log

### 2026-12-31

- Account Summary: removed the Commission row and its edit controls (`src/pages/Downline/AccountDetails/AccountSummary.tsx`). The API hook is kept.
- Sidebar: the collapsed sidebar shows a J icon instead of a cut-off logo (`src/components/common/EnhancedSidebar.tsx`, `public/images/jeetexchange-icon.png`).
- Activity Log tables: eye button disabled, and ISP and location always masked (IP Address stays visible) (`src/pages/ActivityLogs/index.tsx`, `src/pages/Downline/AccountDetails/ActivityLog.tsx`). Exports are unchanged.
