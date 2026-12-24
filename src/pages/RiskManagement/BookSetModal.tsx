import { ColumnDef } from '@tanstack/react-table';
import { useGetFancyProfitLossQuery } from '@/store/api/riskApi';
import ResponsiveDataTable from '@/components/mobileCards/ResponsiveDataTable';
import { ProfitLossItem } from '@/types';
import { getProfitLossClass } from '@/utils';

interface BookListModalProps {
  selectionId: string | number | undefined;
  eventId: number | undefined;
  marketId: string | undefined;
}

const columns: ColumnDef<ProfitLossItem>[] = [
  {
    accessorKey: 'position',
    header: 'Runner Name',
    cell: ({ row }) => (
      <span className="capitalize text-textcolor">
        {Number(row.original.position ?? 0).toLocaleString('en-IN', {
          minimumFractionDigits: 0,
          maximumFractionDigits: 2,
        })}
      </span>
    ),
  },
  {
    accessorKey: 'profit_or_loss',
    header: 'Profit/Loss',
    meta: { align: 'center' },
    cell: ({ row }) => {
      const value = -Number(row.original.profit_or_loss ?? 0);
      return (
        <span className={`flex-center ${getProfitLossClass(value)}`}>
          {value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </span>
      );
    },
  },
];

function BookListModal({ selectionId, eventId, marketId }: BookListModalProps) {
  const { data, isLoading, isFetching, error } = useGetFancyProfitLossQuery(
    {
      eventId: Number(eventId),
      selectionId: selectionId ? String(selectionId) : '',
      marketId: marketId ? String(marketId) : '',
    },
    { skip: !selectionId || !eventId }
  );

  if (error) {
    return <div className="p-6 text-center text-red-500 font-semibold">Failed to fetch data</div>;
  }

  return (
    <ResponsiveDataTable
      data={data ?? []}
      columns={columns}
      pinnedKeys={['position', 'profit_or_loss']}
      variant="default"
      isLoading={isLoading || isFetching}
    />
  );
}

export default BookListModal;
