import dayjs from 'dayjs';
import React from 'react';

export interface InstallmentData {
  id: number;
  installmentNo: number;
  amount: number;
  releaseDate: string | null;
  status: string;
  rejectReason: string | null;
}

interface InstallmentRowsProps {
  installments: InstallmentData[];
  turnoverRequired: number;
  bonusId: number;
  handleApproval: (
    action: 'approve' | 'reject',
    applicantId: number,
    installmentId?: number
  ) => void;
  handleRejectClick: (applicantId: number, installmentId?: number) => void;
  loadingApplicantId: number | null;
}

export const InstallmentRows: React.FC<InstallmentRowsProps> = ({
  installments,
  turnoverRequired,
  bonusId,
  handleApproval,
  handleRejectClick,
  loadingApplicantId,
}) => {
  const getStatusColor = (status: string) => {
    switch (status?.toUpperCase()) {
      case 'CLAIMED':
        return 'text-blue bg-blue/30';
      case 'PENDING':
        return 'text-yellow-600 bg-yellow-100';
      case 'EXPIRED':
        return 'text-red-500 bg-red-100';
      case 'APPROVED':
        return 'text-green-700 bg-green-100';
      case 'REJECTED':
        return 'text-red-600 bg-red-100';
      case 'COMPLETED':
        return 'text-emerald-700 bg-emerald-100';
      default:
        return 'text-gray bg-gray/30';
    }
  };

  const installmentTurnovers = new Array(installments.length).fill(
    turnoverRequired / installments.length
  );
  let runningTotal = 0;
  const cumulativeTurnovers = installmentTurnovers.map((amount) => {
    runningTotal += amount;
    return runningTotal.toFixed(2);
  });

  return (
    <div className="space-y-3">
      {installments.map((installment, index) => (
        <div
          key={installment.id}
          className="flex flex-wrap gap-4 sm:gap-12 items-center text-sm text-black/90 shadow-md border border-green px-4 py-2 rounded-md"
        >
          <div className="flex flex-wrap items-center gap-x-12 gap-y-3 flex-1">
            {/* Installment No */}
            <div>
              <div className=" text-xs mb-1 font-medium">Installment No</div>
              <div className="font-bold text-base">{installment.installmentNo}</div>
            </div>

            {/* Amount */}
            <div>
              <div className="text-xs mb-1 font-medium">Amount</div>
              <div className="font-semibold">₹{Number(installment.amount).toFixed(2)}</div>
            </div>

            {/* Total Turnover Required */}
            <div>
              <div className="text-xs mb-1 font-medium">Total Turnover Required</div>
              <div className="font-semibold w-full inline-flex justify-center">
                {cumulativeTurnovers[index] || '-'}
              </div>
            </div>

            {/* Release Date */}
            <div>
              <div className="text-gray-100 text-xs mb-1 font-medium">Release Date</div>
              <div className="text-black/90 font-semibold text-xs w-full inline-flex gap-x-1.5 items-center justify-center">
                <span className="text-sm">
                  {installment?.releaseDate
                    ? dayjs(installment?.releaseDate).format('DD/MM/YYYY')
                    : '-'}
                </span>
                <span>
                  {installment?.releaseDate
                    ? dayjs(installment?.releaseDate).format('hh:mm A')
                    : '-'}
                </span>
              </div>
            </div>

            {/* Status Badge */}
            <div className="flex justify-end">
              <span
                className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase shadow-md ${getStatusColor(installment.status)}`}
              >
                {installment.status}
              </span>
            </div>
          </div>

          {/* Action Buttons - Only show for COMPLETED status */}
          {installment?.status === 'COMPLETED' ? (
            <div className="flex space-x-2 sm:ml-4">
              <button
                onClick={() => handleApproval('approve', bonusId, installment.id)}
                disabled={loadingApplicantId === bonusId}
                className={`flex items-center gap-x-1 px-3 py-1.5 rounded-lg font-medium transition-all bg-green-500 hover:bg-green-600 text-black/90 ${
                  loadingApplicantId === bonusId ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                <span>{loadingApplicantId === bonusId ? 'Loading...' : 'Approve'}</span>
              </button>

              <button
                onClick={() => handleRejectClick(bonusId, installment.id)}
                disabled={loadingApplicantId === bonusId}
                className={`flex gap-x-2 items-center px-3 py-1.5 rounded-lg font-medium transition-all bg-red-500 hover:bg-red-600 text-black/90 ${
                  loadingApplicantId === bonusId ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                Reject
              </button>
            </div>
          ) : (
            <div className="w-[150px]">-</div>
          )}
        </div>
      ))}
    </div>
  );
};
