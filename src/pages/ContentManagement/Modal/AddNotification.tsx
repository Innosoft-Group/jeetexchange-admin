import CustomInput from '@/components/common/CustomInput';
import { useAddNotificationMutation } from '@/store/api/contentManagementApi';
import { showToastMessage } from '@/utils';
import { addNotificationSchema } from '@/utils/validation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import z from 'zod';
import CustomSelect from '@/components/common/CustomSelect';
import { FormField } from '@/types';
import SubmitButton from '@/components/ui/SubmitButton';

type AddNotificationType = z.infer<typeof addNotificationSchema>;

const AddNotification = ({ setOpenModal }: { setOpenModal: (value: boolean) => void }) => {
  const [addNotification, { data, error, isLoading, isSuccess }] = useAddNotificationMutation();
  const { control, handleSubmit, reset } = useForm<AddNotificationType>({
    resolver: zodResolver(addNotificationSchema),
    defaultValues: {
      type: '',
      title: '',
      body: '',
      data: {},
    },
  });
  const handleClose = () => {
    setOpenModal(false);
    reset();
  };
  // Submit Handler
  const onSubmit = async (data: AddNotificationType) => {
    try {
      await addNotification({
        type: data.type,
        title: data.title,
        body: data.body,
        isActive: false,
        data: {},
      }).unwrap();
      showToastMessage('success', `${data.type} Notification Created Successfully!`);
      setOpenModal(false);
      reset();
    } catch (error) {
      showToastMessage('error', 'Failed to create Notification');
      console.error(error);
    }
  };
  const selectType = [
    // { id: 1, label: 'Information', value: 'Information' },
    { id: 2, label: 'Alert', value: 'Alert' },
  ];

  const fields: FormField[] = [
    {
      label: 'Notification Type *',
      type: 'select',
      name: 'type',
      placeholder: 'Select notification type',
      options: selectType,
    },
    {
      label: 'Notification Title *',
      type: 'text',
      name: 'title',
      placeholder: 'Enter notification title',
    },
    {
      label: 'Notification Message',
      type: 'text',
      name: 'body',
      placeholder: 'Enter notification message',
    },
  ];

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-1 text-textcolor">
      {fields.map((field) =>
        field.type === 'select' ? (
          <CustomSelect
            key={field.name}
            control={control}
            name={field.name}
            label={field.label}
            options={field.options}
            placeholder={field.placeholder}
            selectClassName="pr-10 text-grayish-blue !border-green !bg-green/10"
            labelClassName="font-medium"
          />
        ) : (
          <CustomInput
            key={field.name}
            control={control}
            name={field.name}
            type={field.type}
            label={field.label}
            placeholder={field.placeholder}
            inputClassName="pr-10 text-grayish-blue !border-green "
            labelClassName=" font-medium"
            maxLength={100}
          />
        )
      )}

      {/* Buttons */}
      <div className="flex justify-end gap-4 mt-1 border-t border-green3 pt-2">
        <button
          type="button"
          onClick={() => handleClose()}
          className="px-6 py-2 rounded-lg border border-green text-green"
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

export default AddNotification;
