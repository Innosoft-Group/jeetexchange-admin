interface BetSuspendedProps {
  onCancel: () => void;
  suspendedEvent: {
    id: string;
    name: string;
    isBetSuspended: boolean;
  };
  isSuspendLoading: boolean;
  onConfirm: (id: string, isBetSuspended: boolean) => void;
}

const BetSuspended = ({
  onCancel,
  onConfirm,
  suspendedEvent,
  isSuspendLoading,
}: BetSuspendedProps) => {
  const message = suspendedEvent?.isBetSuspended
    ? 'Are you sure you want to remove bet suspension for the '
    : 'Are you sure you want to suspend betting for the ';

  const buttonLabel = suspendedEvent?.isBetSuspended ? 'Remove' : 'Confirm';

  return (
    <div className="px-5 flex flex-col gap-5">
      <p>
        {message}
        <span className="font-semibold">{suspendedEvent?.name}</span> event?
      </p>

      <div className="flex justify-end gap-4 border-t pt-2 font-medium">
        <button
          type="button"
          className="px-6 py-2 rounded-xl border-green text-green3 hover:bg-gray-300"
          onClick={onCancel}
        >
          Cancel
        </button>

        <button
          onClick={() =>
            suspendedEvent?.id && onConfirm(suspendedEvent?.id, suspendedEvent?.isBetSuspended)
          }
          disabled={isSuspendLoading}
          className="px-6 py-2 rounded-lg border bg-brown1 text-white hover:bg-dark-gray transition"
        >
          {buttonLabel}
        </button>
      </div>
    </div>
  );
};

export default BetSuspended;
