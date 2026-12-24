import { X } from 'lucide-react';
import { Modal } from '@/components/common/Modal';
import { Button } from '@/components/ui/button';
import { OpenBet, VoidPreviewResponse } from '../types';
import { formatAmount } from '../utils';
import { cn } from '@/utils';
import ResponsiveDataTable from '@/components/mobileCards/ResponsiveDataTable';

interface VoidPreviewModalProps {
  open: boolean;
  bet?: OpenBet | null;
  preview?: VoidPreviewResponse;
  isLoading?: boolean;
  onClose: () => void;
  onVoid: () => void;
}

const VoidPreviewModal = ({
  open,
  bet,
  preview,
  isLoading,
  onClose,
  onVoid,
}: VoidPreviewModalProps) => {
  const exposureRows = preview?.data ?? [];
  const remarks = bet?.remark ?? [];

  return (
    <Modal
      open={open}
      onOpenChange={onClose}
      title="Void Impact Preview"
      closeBtn={<X />}
      style="!w-full !max-w-[90vw]"
    >
      <div className="space-y-4 pt-3">
        {isLoading ? (
          <div className="rounded-lg bg-white p-6 text-center text-sm text-gray">
            Loading preview...
          </div>
        ) : preview ? (
          <>
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-lg bg-light-green p-3 space-y-2">
                <div>
                  <p className="text-xs text-gray">User</p>
                  <p className="text-sm font-semibold">{bet?.username || preview.bet.userId}</p>
                </div>
                <div>
                  <p className="text-xs text-gray">Bet Type</p>
                  <p className="text-sm font-semibold">{String(preview.bet.betOn).toUpperCase()}</p>
                </div>
                <div>
                  <p className="text-xs text-gray">Stake / Odds</p>
                  <p className="text-sm font-semibold">
                    {formatAmount(preview.bet.stake)} / {formatAmount(preview.bet.odds)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray">Market</p>
                  <p className="text-sm font-semibold">
                    {preview.bet.marketName || preview.bet.marketId}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray">Selection</p>
                  <p className="text-sm font-semibold">
                    {preview.bet.selection || preview.bet.selectionId}
                  </p>
                </div>
              </div>

              <div className="col-span-2 space-y-4">
                <div className="space-y-2">
                  <p className="text-sm font-medium text-dark-gray">Remarks</p>
                  {remarks.length > 0 ? (
                    <ul className="space-y-2 rounded-lg bg-white p-3 max-h-40 overflow-y-auto list-disc pl-5">
                      {remarks.map((remark, index) => (
                        <li key={index} className="text-sm text-dark-gray">
                          {remark}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="rounded-lg bg-white p-3 text-sm text-gray">
                      No remarks available.
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <p className="text-sm font-medium text-dark-gray">Result</p>
                  <div className="rounded-lg bg-white p-3 text-sm font-semibold text-dark-gray">
                    {bet?.result ?? '-'}
                  </div>
                </div>
              </div>
            </div>

            <ResponsiveDataTable
              data={exposureRows}
              variant="default"
              columns={[
                {
                  accessorKey: 'sno',
                  header: 'Selection ID',
                  cell: ({ row }) => row.original.selectionId,
                },
                { accessorKey: 'selectionName', header: 'Selection Name' },
                {
                  accessorKey: 'currentExposure',
                  header: 'Current Exposure',
                  cell: ({ row }) => (
                    <div
                      className={cn(
                        row.original.currentExposure < 0 ? 'text-red-text' : 'text-green-600'
                      )}
                    >
                      {formatAmount(row.original.currentExposure)}
                    </div>
                  ),
                },
                {
                  accessorKey: 'exposureAfterVoid',
                  header: 'After Void',
                  cell: ({ row }) => (
                    <span
                      className={
                        row.original.exposureAfterVoid < 0 ? 'text-red-text' : 'text-green-600'
                      }
                    >
                      {formatAmount(row.original.exposureAfterVoid)}
                    </span>
                  ),
                },
                {
                  accessorKey: 'difference',
                  header: 'Difference',
                  cell: ({ row }) => (
                    <span
                      className={row.original.difference < 0 ? 'text-red-text' : 'text-green-600'}
                    >
                      {formatAmount(row.original.difference)}
                    </span>
                  ),
                },
              ]}
              pinnedKeys={['selectionName', 'currentExposure', 'exposureAfterVoid', 'difference']}
            />

            <div className="flex justify-end gap-2 border-t border-purple3 pt-3">
              <Button variant="outline" onClick={onClose}>
                Close
              </Button>
              <Button className="bg-danger hover:bg-danger/90" onClick={onVoid}>
                Void Bet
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

export default VoidPreviewModal;
