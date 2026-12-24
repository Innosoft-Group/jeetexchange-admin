import CustomInput from '@/components/common/CustomInput';
import { useAddContactSupportMutation } from '@/store/api/contentManagementApi';
import { SocialCard } from '@/types';
import { showToastMessage } from '@/utils';
import { supportSchema } from '@/utils/validation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import z from 'zod';
import { handleApiError } from '@/store/api/apiErrorHandler';
import SubmitButton from '@/components/ui/SubmitButton';
interface AddSupportContactProps {
  onOpenChange: () => void;
  selectedCard: SocialCard | null;
}
type addSupport = z.infer<typeof supportSchema>;
const AddSuportContact = ({ onOpenChange, selectedCard }: AddSupportContactProps) => {
  const [addContactSupport, { data, error, isLoading, isSuccess }] = useAddContactSupportMutation();
  const { control, handleSubmit, reset } = useForm<addSupport>({
    resolver: zodResolver(supportSchema),
    defaultValues: {
      type: selectedCard?.type ?? '',
      label: selectedCard?.type ?? '',
      number: '',
    },
  });
  const social = {
    imo: {
      title: 'Imo ID',
      placeholder: 'Enter Imo ID',
      type: 'text',
    },
    Whatsapp: {
      title: 'Mobile Number',
      placeholder: 'Enter mobile number',
      type: 'phone',
    },
    Telegram: {
      title: 'Telegram Channel URL',
      placeholder: 'Enter telegram Channel URL',
      type: 'text',
    },
  };

  type SocialType = keyof typeof social;
  const key = selectedCard?.type as SocialType;
  const socialConfig = key ? social[key] : undefined;
  const onSubmit = async (data: addSupport) => {
    try {
      const res = await addContactSupport({
        type: data.type,
        label: data.label,
        number: data.number,
      }).unwrap();
      showToastMessage('success', `${socialConfig?.title} Created Successfully!`);
      onOpenChange();
      reset();
    } catch (error) {
      handleApiError(error, 'Failed to delete Contact support');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-1 min-h-[270px]">
      {socialConfig && (
        <CustomInput
          control={control}
          name="number"
          type={socialConfig?.type}
          label={socialConfig.title}
          placeholder={socialConfig.placeholder}
          inputClassName="pr-10 text-grayish-blue !border-green"
          labelClassName="font-medium"
          maxLength={100}
        />
      )}
      <div className="flex justify-end gap-4 mt-1 pt-2">
        <button
          type="button"
          onClick={() => {
            onOpenChange();
            reset();
          }}
          className="px-6 py-2 rounded-xl border-green text-green3 hover:bg-gray-300"
        >
          Cancel
        </button>

        <SubmitButton type="submit" disabled={isLoading}>
          {isLoading ? 'Creating...' : 'Create'}
        </SubmitButton>
      </div>
    </form>
  );
};

export default AddSuportContact;
