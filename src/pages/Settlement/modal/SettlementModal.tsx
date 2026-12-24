import { Button } from '@/components/ui/button';
import { useAppSelector } from '@/hooks';
import { useGetWalletQuery } from '@/store/api/authApi';
import { useBulkSettlementMutation, useSettlementMutation } from '@/store/api/DownlineApi';
import { formatNumberWithCommas, showToastMessage } from '@/utils';
import { getSettlementAmountSchema } from '@/utils/validation';
import { useEffect, useMemo, useState } from 'react';
interface Data {
  id: string;
  balance: string;
  points: number;
  name: string;
}

type SettlementModalProps = {
  isOpen: boolean;
  onClose: () => void;
  data: Data | null;

  isBulk?: boolean;
  bulkEntries?: {
    userId: string;
    amount: number;
  }[];
  bulkAmount?: number;
};

// Display helper: rounds to at most 2 decimals (e.g. 2652.3456 -> "2652.35", 2652 -> "2652")
const toTwoDecimals = (value: number) => String(parseFloat(value.toFixed(2)));

const SettlementModal: React.FC<SettlementModalProps> = ({
  data,
  isOpen,
  onClose,
  isBulk,
  bulkEntries = [],
  bulkAmount = 0,
}) => {
  const { data: balanceData } = useGetWalletQuery();
  const user = useAppSelector((state) => state.user);

  const mainAmount = useMemo(() => {
    return balanceData?.find((w) => w.type === 'Main')?.amount ?? '0';
  }, [balanceData]);

  // const [transactionCode, setTransactionCode] = useState('');
  const [remark, setRemark] = useState('');
  const [amount, setAmount] = useState('');
  const [amountError, setAmountError] = useState('');
  // Tracks whether the user edited the amount; if not, the full (unrounded) amount is submitted
  const [isAmountEdited, setIsAmountEdited] = useState(false);

  const [settlementMutation, { isLoading }] = useSettlementMutation();
  const [bulkSettlementMutation, { isLoading: isBulkLoading }] = useBulkSettlementMutation();
  const submitting = isLoading || isBulkLoading;
  const getSettlementType = (value: number): 'deposit' | 'withdraw' =>
    value < 0 ? 'deposit' : 'withdraw';
  const settlementType = getSettlementType(Number(isBulk ? bulkAmount : (data?.points ?? 0)));
  const amountColorClass = settlementType === 'deposit' ? 'text-green2' : 'text-red-600';
  const maxAmount = Math.abs(Number(data?.points || 0));
  const settlementAmountSchema = useMemo(() => getSettlementAmountSchema(maxAmount), [maxAmount]);

  useEffect(() => {
    if (!isOpen) return;
    setAmount(
      toTwoDecimals(
        isBulk ? Math.abs(Number(bulkAmount || 0)) : Math.abs(Number(data?.points || 0))
      )
    );
    setIsAmountEdited(false);
    setAmountError('');
  }, [bulkAmount, data?.points, isBulk, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Field shows the amount rounded to 2 decimals; send the full amount if it wasn't changed
    const numericAmount = isAmountEdited ? Number(amount) : maxAmount;
    if (!isBulk) {
      const result = settlementAmountSchema.safeParse(numericAmount);
      if (!result.success) {
        setAmountError(result.error.issues[0]?.message || 'Please enter a valid amount.');
        return;
      }
    }

    try {
      const res = isBulk
        ? await bulkSettlementMutation({
            userId: String(user?.data?.id),
            entries: bulkEntries.map((entry) => ({
              userId: Number(entry.userId),
              type: getSettlementType(Number(entry.amount)),
              amount: Math.abs(Number(entry.amount)),
              ...(remark.trim() ? { remark: remark.trim() } : {}),
            })),
            // transactionCode,
          }).unwrap()
        : await settlementMutation({
            userId: String(data?.id),
            type: getSettlementType(Number(data?.points || 0)),
            amount: numericAmount,
            remark: remark.trim(),
            // transactionCode,
          }).unwrap();
      showToastMessage('success', res.message);
      // setTransactionCode('');
      setRemark('');
      setAmount('');
      onClose();
    } catch (error: any) {
      showToastMessage('error', error.data.message || 'something went wrong');
    }
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="w-full max-w-md rounded-xl text-black bg-white shadow-lg">
        {/* HEADER */}
        <div className="flex justify-between border-b px-5 py-3">
          <h2 className="text-lg font-semibold">
            {isBulk
              ? `Bulk Transfer (${bulkEntries.length} Users)`
              : `Transfer for (${data?.name})`}
          </h2>

          <button onClick={onClose}>✕</button>
        </div>

        <div className="px-5 py-3 text-sm space-y-1">
          <p>
            Your Balance: <span className="text-green2">{formatNumberWithCommas(mainAmount)}</span>
          </p>

          {isBulk ? (
            <p>
              Total P/L:{' '}
              <span className={amountColorClass}>{formatNumberWithCommas(bulkAmount)}</span>
            </p>
          ) : (
            <>
              <p>User Balance: {formatNumberWithCommas(data?.balance)}</p>
              <p>
                Total P/L:{' '}
                <span className={amountColorClass}>{formatNumberWithCommas(data?.points)}</span>
              </p>
            </>
          )}
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Amount */}
          <input
            type="text"
            required
            inputMode="decimal"
            value={isBulk ? toTwoDecimals(Math.abs(Number(bulkAmount || 0))) : amount}
            onChange={(e) => {
              const numericValue = e.target.value.replace(/[^\d.]/g, '').replace(/(\..*)\./g, '$1');
              setAmount(numericValue);
              setIsAmountEdited(true);
              if (!isBulk) {
                const result = settlementAmountSchema.safeParse(Number(numericValue));
                setAmountError(result.success ? '' : result.error.issues[0]?.message || '');
              }
            }}
            readOnly={isBulk}
            placeholder="Amount"
            className={`w-full border rounded px-3 py-2 ${amountColorClass} ${
              amountError ? 'border-red-600' : 'border-black'
            } ${isBulk ? 'bg-gray-100' : ''}`}
          />
          {!isBulk && amountError && <p className="text-red-600 text-xs">{amountError}</p>}

          {/* Remark */}
          <textarea
            value={remark}
            onChange={(e) => setRemark(e.target.value)}
            placeholder="Remark"
            rows={4}
            className="resize-none w-full border border-black rounded px-3 py-2"
          />

          {/* Transaction */}
          {/* <input
            type="text"
            required
            value={transactionCode}
            onChange={(e) => {
              // allow only digits 0-9
              const numericValue = e.target.value.replace(/\D/g, '');
              setTransactionCode(numericValue);
            }}
            placeholder="Transaction Code"
            className="w-full border border-black rounded px-3 py-2"
          /> */}

          <div className="flex justify-end gap-3">
            <Button type="button" onClick={onClose} variant="destructive">
              Cancel
            </Button>

            <Button type="submit" variant="green" disabled={submitting}>
              Submit
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SettlementModal;
