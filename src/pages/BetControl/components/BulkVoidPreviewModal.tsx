import { FileText, Users, X } from 'lucide-react';
import { Modal } from '@/components/common/Modal';
import { Button } from '@/components/ui/button';
import { BulkVoidPreviewResponse } from '../types';
import { formatAmount, formatDateTime } from '../utils';
import ResponsiveDataTable from '@/components/mobileCards/ResponsiveDataTable';

interface BulkVoidPreviewModalProps {
  open: boolean;
  preview?: BulkVoidPreviewResponse;
  isLoading?: boolean;
  onClose: () => void;
  onProceed: () => void;
}

const BulkVoidPreviewModal = ({
  open,
  preview,
  isLoading,
  onClose,
  onProceed,
}: BulkVoidPreviewModalProps) => {
  return (
    <Modal
      open={open}
      onOpenChange={onClose}
      title="Bulk Void Preview"
      closeBtn={<X />}
      style="max-w-5xl"
    >
      <div className="space-y-4 pt-3">
        {isLoading ? (
          <div className="rounded-lg bg-white p-6 text-center text-sm text-gray">
            Calculating impact...
          </div>
        ) : preview ? (
          <>
            <div className="grid gap-3 grid-cols-2 md:grid-cols-4">
              <div className="rounded-lg border border-purple3 bg-light-green p-2 md:p-4">
                <FileText className="mb-2 h-5 w-5 text-danger" />
                <p className="text-xs text-gray">Selected Bets</p>
                <p className="text-xl md:text-2xl font-semibold text-dark-gray">
                  {preview.totalSelected}
                </p>
              </div>

              <div className="rounded-lg border border-purple3 bg-light-green p-2 md:p-4">
                <FileText className="mb-2 h-5 w-5 text-danger" />
                <p className="text-xs text-gray">Voidable Bets</p>
                <p className="text-xl md:text-2xl font-semibold text-dark-gray">
                  {preview.totalVoidable}
                </p>
              </div>

              <div className="rounded-lg border border-purple3 bg-light-green p-2 md:p-4">
                <Users className="mb-2 h-5 w-5 text-danger" />
                <p className="text-xs text-gray">Affected Users</p>
                <p className="text-xl md:text-2xl font-semibold text-dark-gray">
                  {preview.totalUsersAffected}
                </p>
              </div>

              <div className="rounded-lg border border-purple3 bg-light-green p-2 md:p-4">
                <p className="text-xs text-gray">Total Stake</p>
                <p className="text-xl md:text-2xl font-semibold text-dark-gray">
                  {formatAmount(preview.totalStake)}
                </p>
              </div>
            </div>

            <ResponsiveDataTable
              data={preview.bets}
              variant="default"
              rows={8}
              columns={[
                {
                  accessorKey: 'sno',
                  header: 'Bet ID',
                  cell: ({ row }) => row.original.id,
                },
                {
                  accessorKey: 'username',
                  header: 'User',
                },
                {
                  accessorKey: 'marketName',
                  header: 'Market',
                },
                {
                  accessorKey: 'selection',
                  header: 'Selection',
                },
                {
                  accessorKey: 'betOn',
                  header: 'Type',
                },
                {
                  accessorKey: 'odds',
                  header: 'Odds',
                  meta: { align: 'right' },
                  cell: ({ row }) => formatAmount(row.original.odds),
                },
                {
                  accessorKey: 'stake',
                  header: 'Stake',
                  meta: { align: 'right' },
                  cell: ({ row }) => formatAmount(row.original.stake),
                },
                {
                  accessorKey: 'status',
                  header: 'Status',
                  cell: ({ row }) => (
                    <span
                      className={`rounded-full px-2 py-1 text-xs font-medium ${
                        row.original.voidable
                          ? 'bg-green-100 text-green-700'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {row.original.voidable ? 'Voidable' : 'Not Voidable'}
                    </span>
                  ),
                },
                {
                  accessorKey: 'actions',
                  header: 'Placed Time',
                  cell: ({ row }) => formatDateTime(row.original.placedAt),
                },
              ]}
              pinnedKeys={['username', 'selection', 'stake', 'status']}
            />

            <div className="flex justify-end gap-2 border-t border-purple3 pt-3">
              <Button variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button
                className="bg-danger hover:bg-danger/90"
                onClick={onProceed}
                disabled={!preview.totalVoidable}
              >
                Proceed With Void
              </Button>
            </div>
          </>
        ) : (
          <div className="rounded-lg bg-white p-6 text-center text-sm text-gray">
            Preview details are unavailable.
          </div>
        )}
      </div>
    </Modal>
  );
};

export default BulkVoidPreviewModal;
