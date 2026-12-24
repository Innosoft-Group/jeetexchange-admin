import SubmitButton from '@/components/ui/SubmitButton';
interface DeleteModalProps {
  onCancel: () => void;
  deleteId: string;
  onConfirm: (id: string) => void;
  text?: string;
  subText?: string;
  isDeleating?: boolean;
  phrase?: string;
}

const DeleteModal = ({
  onCancel,
  onConfirm,
  deleteId,
  text = ' Are you sure you want to permanently delete',
  subText = 'Account ?',
  isDeleating,
  phrase,
}: DeleteModalProps) => {
  return (
    <div className="px-5 flex flex-col gap-5">
      <p className="text-textcolor">
        {text} <span className="font-semibold">{subText}</span>{' '}
      </p>
      <div className="flex justify-end gap-4 border-t pt-2 font-medium">
        <button
          className="px-6 py-2 rounded-lg border border-green text-textcolor transition"
          onClick={onCancel}
        >
          Cancel
        </button>
        <SubmitButton disabled={isDeleating} onClick={() => deleteId && onConfirm(deleteId)}>
          Confirm
        </SubmitButton>
      </div>
    </div>
  );
};

export default DeleteModal;
