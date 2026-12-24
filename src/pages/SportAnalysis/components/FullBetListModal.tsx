import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import Pagination from '@/components/common/Pagination';
import TooltipTruncate from '@/components/TooltipTruncate';
import LoaderSpinner from '@/components/ui/LoaderSpinner';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import useGetBets, { ALL_STATUS } from '../hooks/useGetBets';
import { formatNumberWithCommas } from '@/utils';

interface FullBetListModalProps {
  eventId: number;
  marketId?: string;
}

const BET_LIST_GRID =
  'grid min-w-[680px] grid-cols-[minmax(0,1.4fr)_80px_100px_minmax(0,1fr)_90px_90px]';

const STATUS_OPTIONS = [
  { label: 'All', value: ALL_STATUS },
  { label: 'Pending', value: 'Pending' },
  { label: 'Won', value: 'Won' },
  { label: 'Lost', value: 'Lost' },
  { label: 'Voided', value: 'Voided' },
  { label: 'Cancelled', value: 'Cancelled' },
  { label: 'Rollback', value: 'Rollback' },
];

const FullBetListModal = ({ eventId, marketId }: FullBetListModalProps) => {
  const {
    bets,
    isLoading,
    currentPage,
    pageSize,
    setPageSize,
    setCurrentPage,
    total,
    search,
    setSearch,
    status,
    setStatus,
  } = useGetBets(eventId, marketId ?? '');

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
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

        <Select
          value={status}
          onValueChange={(value) => {
            setStatus(value);
            setCurrentPage(1);
          }}
        >
          <SelectTrigger className="w-full border-green bg-transparent focus:ring-green sm:w-40">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            {STATUS_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="overflow-x-auto rounded-md border border-green3">
        <div
          className={`${BET_LIST_GRID} border-b border-green3 bg-tableHead text-[10px] font-semibold uppercase tracking-wide text-white`}
        >
          <div className="border-r border-white/20 px-3 py-2">Runner</div>
          <div className="border-r border-white/20 px-2 py-2 text-center">Odds</div>
          <div className="border-r border-white/20 px-2 py-2 text-right">Stake</div>
          <div className="border-r border-white/20 px-3 py-2">Bettor</div>
          <div className="border-r border-white/20 px-2 py-2 text-center">AD</div>
          <div className="px-2 py-2 text-center">MA</div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-10">
            <LoaderSpinner />
          </div>
        ) : (bets ?? []).length === 0 ? (
          <div className="py-10 text-center text-xs text-grayish-blue">No bets found.</div>
        ) : (
          (bets ?? []).map((bet) => (
            <div
              key={bet.id}
              className={`${BET_LIST_GRID} border-b border-green3/30 text-xs last:border-b-0`}
            >
              <div className="truncate border-r border-green3/20 px-3 py-1.5">{bet.selection}</div>
              <div
                className={`border-r border-green3/20 px-2 py-1.5 text-center font-semibold tabular-nums ${
                  bet.betOn?.toLowerCase() === 'lay' ? 'text-pink-600' : 'text-blue'
                }`}
              >
                {bet.odds}
              </div>
              <div className="border-r border-green3/20 px-2 py-1.5 text-right tabular-nums">
                {formatNumberWithCommas(bet.stake)}
              </div>
              <div className="truncate border-r border-green3/20 px-3 py-1.5">{bet.username}</div>
              <div className="border-r border-green3/20 px-2 py-1.5 text-center">
                <TooltipTruncate
                  text={bet.uplineDetails?.ADMIN ?? '-'}
                  maxLength={14}
                  id={`ad-${bet.id}`}
                />
              </div>
              <div className="px-2 py-1.5 text-center">
                <TooltipTruncate
                  text={bet.uplineDetails?.MASTER ?? '-'}
                  maxLength={14}
                  id={`ma-${bet.id}`}
                />
              </div>
            </div>
          ))
        )}
      </div>

      <Pagination
        currentPage={currentPage}
        totalItems={total || 0}
        pageSize={pageSize}
        onPageChange={setCurrentPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setCurrentPage(1);
        }}
        pageSizeOptions={[10, 25, 50, 100]}
      />
    </div>
  );
};

export default FullBetListModal;
