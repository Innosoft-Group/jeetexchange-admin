import { ColumnDef } from '@tanstack/react-table';
import moment from 'moment';
import Toggle from '@/components/ui/toggle';
import { CHECKBOX_CLASS, FIXTURE_STATUS_BADGE, FIXTURE_STATUS_BADGE_FALLBACK } from '../constants';
import { FixtureItem } from '../types';
import { getFixtureBadges } from '../utils/fixtureBadges';

interface FixtureColumnsOptions {
  canUpdateFixture: boolean;
  serialOffset: number;
  selectAll: boolean;
  selectedIds: string[];
  pendingIds: string[];
  onSelectAll: (checked: boolean) => void;
  onRowSelect: (id: string, checked: boolean) => void;
  onToggle: (fixture: FixtureItem, turnOn: boolean) => void;
  onClose: (fixtures: FixtureItem[]) => void;
}

const isClosed = (f: FixtureItem) => f.status?.toUpperCase() === 'CLOSED';

export const getFixtureColumns = ({
  canUpdateFixture,
  serialOffset,
  selectAll,
  selectedIds,
  pendingIds,
  onSelectAll,
  onRowSelect,
  onToggle,
  onClose,
}: FixtureColumnsOptions): ColumnDef<FixtureItem>[] => [
  {
    accessorKey: 'select',
    header: () => (
      <input
        type="checkbox"
        checked={selectAll}
        disabled={!canUpdateFixture}
        onChange={(e) => onSelectAll(e.target.checked)}
        className={`${CHECKBOX_CLASS} border-white/70`}
      />
    ),
    cell: ({ row }) => (
      <input
        type="checkbox"
        checked={selectedIds.includes(row.original.id)}
        disabled={!canUpdateFixture || isClosed(row.original)}
        onChange={(e) => onRowSelect(row.original.id, e.target.checked)}
        className={`${CHECKBOX_CLASS} border-black/50`}
      />
    ),
  },
  {
    accessorKey: 'sno',
    header: 'S. No.',
    cell: ({ row }) => <span>{serialOffset + row.index + 1}</span>,
  },
  {
    accessorKey: 'id',
    header: 'Internal ID',
    cell: ({ row }) => <span>{row.original.id}</span>,
  },
  {
    accessorKey: 'externalId',
    header: 'External ID',
    cell: ({ row }) => <span>{row.original.externalId ?? '-'}</span>,
  },
  {
    accessorKey: 'name',
    header: 'Fixture',
    cell: ({ row }) => {
      const fixture = row.original;
      const badges = getFixtureBadges(fixture);
      return (
        <div className="flex flex-col items-start gap-2 font-medium">
          <span className="leading-3">{fixture.name}</span>
          <div className="flex items-center gap-2 flex-wrap">
            {fixture.competition?.name && (
              <span className="leading-3">[{fixture.competition.name}]</span>
            )}
            {badges.map((b) => (
              <img
                key={b.key}
                src={b.src}
                alt={b.title}
                title={b.title}
                className={b.cls ?? 'w-4 h-4 object-fill rounded'}
              />
            ))}
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: 'sport',
    header: 'Sport',
    cell: ({ row }) => <span>{row.original.sport}</span>,
  },
  {
    accessorKey: 'time',
    header: 'Time',
    cell: ({ row }) => (
      <span className="text-gray-400">
        {moment(row.original.startTime).format('DD MMM YYYY h:mm A')}
      </span>
    ),
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => {
      const { status } = row.original;
      if (!status) return <span>-</span>;
      const color = FIXTURE_STATUS_BADGE[status.toLowerCase()] ?? FIXTURE_STATUS_BADGE_FALLBACK;
      return (
        <div
          className={`flex items-center gap-2 px-2 py-1 w-fit rounded-full text-sm ${color.pill}`}
        >
          <div className={`w-2 h-2 rounded-full ${color.dot}`} />
          {status}
        </div>
      );
    },
  },
  {
    accessorKey: 'onOff',
    header: 'On / Off',
    cell: ({ row }) => {
      const fixture = row.original;
      const disabled = !canUpdateFixture || isClosed(fixture) || pendingIds.includes(fixture.id);
      return (
        <Toggle
          disabled={disabled}
          value={fixture.status?.toUpperCase() === 'ACTIVE'}
          onChange={(val) => !disabled && onToggle(fixture, val)}
        />
      );
    },
  },
  {
    id: 'actions',
    header: 'Close',
    cell: ({ row }) => {
      const fixture = row.original;
      return (
        <button
          type="button"
          disabled={!canUpdateFixture || isClosed(fixture) || pendingIds.includes(fixture.id)}
          onClick={() => onClose([fixture])}
          className="px-4 py-2 rounded-md bg-destructive text-white text-xs font-medium hover:bg-destructive/90 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isClosed(fixture) ? 'Closed' : 'Close'}
        </button>
      );
    },
  },
];
