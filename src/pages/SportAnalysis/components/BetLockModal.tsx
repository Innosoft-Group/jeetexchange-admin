import { useState } from 'react';
import { useSelector } from 'react-redux';
import { Search } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import Pagination from '@/components/common/Pagination';
import { useDebounce } from '@/hooks/debounce';
import { getErrorMessage, showToastMessage } from '@/utils';
import { RootState } from '@/store';
import { useGetDownlineBetStatusQuery, useUpsertBetLockMutation } from '../api/sportAnalysisApi';
import { DownlineBetStatusUser } from '../types';

interface BetLockModalProps {
  eventId: number;
  marketId?: string;
  marketName?: string;
  onClose: () => void;
}

const BetLockModal = ({ eventId, marketId, marketName, onClose }: BetLockModalProps) => {
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [pendingIds, setPendingIds] = useState<Set<string>>(new Set());
  const [isAllPending, setIsAllPending] = useState(false);

  // Exact same rollId + level combo AllDownlineListing uses to scope its
  // table to a specific role within the logged-in admin's own downline:
  // resolve the USER role's id from state.roles.availableRoles and pass it
  // as rollId alongside level: 1. The API does the "my downline, USER role
  // only" filtering itself, so there's no client-side role filter needed.
  const availableRoles = useSelector((state: RootState) => state.roles.availableRoles);
  const userRoleId = availableRoles.find((role) => role.name.toUpperCase() === 'USER')?.id;

  const { data, isLoading } = useGetDownlineBetStatusQuery({
    search: debouncedSearch.trim(),
    page: currentPage,
    limit: pageSize,
    rollId: userRoleId,
    level: 1,
    eventId,
    marketId,
  });

  const [upsertBetLock] = useUpsertBetLockMutation();

  const users = data?.users ?? [];
  const total = data?.pagination?.totalItems ?? 0;
  const totals = data?.totals;
  const allLocked = !!totals && totals.totalUsers > 0 && totals.totalLocked === totals.totalUsers;

  const handleToggle = async (user: DownlineBetStatusUser) => {
    if (!marketId) {
      showToastMessage('error', 'Market ID is required to lock bets');
      return;
    }

    const nextIsLocked = !user.isLocked;
    setPendingIds((prev) => new Set(prev).add(user.userId));
    try {
      await upsertBetLock({
        userId: Number(user.userId),
        eventId,
        marketId,
        marketName,
      }).unwrap();
      showToastMessage(
        'success',
        `Bet ${nextIsLocked ? 'locked' : 'unlocked'} for ${user.username} on ${marketName ?? 'this market'}`
      );
    } catch (error) {
      showToastMessage('error', getErrorMessage(error));
    } finally {
      setPendingIds((prev) => {
        const next = new Set(prev);
        next.delete(user.userId);
        return next;
      });
    }
  };

  const handleToggleAll = async () => {
    if (!marketId) {
      showToastMessage('error', 'Market ID is required to lock bets');
      return;
    }

    const nextIsLocked = !allLocked;
    setIsAllPending(true);
    try {
      await upsertBetLock({
        eventId,
        marketId,
        marketName,
        isAll: true,
        isLocked: nextIsLocked,
      }).unwrap();
      showToastMessage(
        'success',
        `Bet ${nextIsLocked ? 'locked' : 'unlocked'} for all users on ${marketName ?? 'this market'}`
      );
    } catch (error) {
      showToastMessage('error', getErrorMessage(error));
    } finally {
      setIsAllPending(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-x-3 gap-y-1 rounded-md border border-green3 bg-green/5 px-3 py-2 text-xs text-grayish-blue">
        <span className="break-all">
          Event ID: <span className="font-semibold text-textcolor">{eventId}</span>
        </span>
        {marketId && (
          <span className="break-all">
            Market ID: <span className="font-semibold text-textcolor">{marketId}</span>
          </span>
        )}
        {marketName && (
          <span className="break-words">
            Market: <span className="font-semibold text-textcolor">{marketName}</span>
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search by username..."
            className="w-full border-green bg-transparent pl-9 focus-visible:ring-green"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>

        <div className="ml-auto flex items-center gap-2 text-xs font-medium text-grayish-blue">
          <span>Lock All</span>
          <Switch
            checked={allLocked}
            onCheckedChange={handleToggleAll}
            disabled={isAllPending || !marketId}
            className="data-[state=checked]:bg-green2"
          />
        </div>
      </div>

      <div className="max-h-[360px] overflow-y-auto rounded-md border border-green3">
        <div className="flex items-center gap-2 border-b border-green3 bg-green/10 px-3 py-2 text-xs font-semibold uppercase text-grayish-blue">
          <span>Username</span>
          <span className="ml-auto normal-case tracking-normal">Bet Lock</span>
        </div>

        {isLoading ? (
          <div className="py-8 text-center text-xs text-grayish-blue">Loading users...</div>
        ) : users.length === 0 ? (
          <div className="py-8 text-center text-xs text-grayish-blue">No users found.</div>
        ) : (
          users.map((user) => (
            <label
              key={user.userId}
              className="flex cursor-pointer items-center gap-2 border-b border-green3/40 px-3 py-2 text-xs last:border-b-0 hover:bg-green/5"
            >
              <span className="min-w-0 truncate font-medium text-textcolor">{user.username}</span>
              <Checkbox
                checked={user.isLocked}
                onCheckedChange={() => handleToggle(user)}
                disabled={pendingIds.has(user.userId)}
                className="ml-auto border-2 border-grayish-blue data-[state=checked]:border-green2 data-[state=checked]:bg-green2 data-[state=checked]:text-white"
              />
            </label>
          ))
        )}
      </div>

      <Pagination
        currentPage={currentPage}
        totalItems={total}
        pageSize={pageSize}
        onPageChange={setCurrentPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setCurrentPage(1);
        }}
        pageSizeOptions={[10, 25, 50, 100]}
      />

      <div className="flex justify-end gap-2 border-t border-green3 pt-3">
        <Button variant="outline" onClick={onClose}>
          Close
        </Button>
      </div>
    </div>
  );
};

export default BetLockModal;
