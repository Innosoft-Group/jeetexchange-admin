import CustomInput from '@/components/common/CustomInput';
import { Button } from '@/components/ui/button';
import { useUpiAddMutation } from '@/store/api/bankerApi';
import { useUploadFileMutation } from '@/store/api/commonApi';
import { getErrorMessage, showToastMessage } from '@/utils';
import { upiQrSchema } from '@/utils/validation';
import { zodResolver } from '@hookform/resolvers/zod';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';

interface WalletFormValues {
  upiId: string;
  minAmount: number;
  maxAmount: number;
  type: string;
  qrCode: string;
}

interface AddWalletProps {
  onCancel: () => void;
}

const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB

const AddQR = ({ onCancel }: AddWalletProps) => {
  const [previewName, setPreviewName] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const [upiAdd, { isLoading }] = useUpiAddMutation();
  const [uploadFile] = useUploadFileMutation();

  const {
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<WalletFormValues>({
    resolver: zodResolver(upiQrSchema),
    defaultValues: {
      upiId: '',
      minAmount: 0,
      maxAmount: 0,
      type: 'QR1',
      qrCode: '',
    },
    mode: 'onChange',
  });

  /* ----------------------------- QR Upload ----------------------------- */
  const handleQrUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_FILE_SIZE) {
      showToastMessage('error', 'QR image must be under 2MB');
      e.target.value = '';
      return;
    }

    setIsUploading(true);

    try {
      const res = await uploadFile(file).unwrap();
      if (!res?.url) throw new Error();

      setValue('qrCode', res.url, { shouldValidate: true });
      setPreviewName(file.name);

      showToastMessage('success', 'QR uploaded successfully');
    } catch {
      showToastMessage('error', 'Failed to upload QR');
      setValue('qrCode', '');
      setPreviewName('');
      e.target.value = '';
    } finally {
      setIsUploading(false);
    }
  };

  /* ----------------------------- Submit ----------------------------- */
  const onSubmit = async (data: WalletFormValues) => {
    try {
      await upiAdd({
        type: data.type,
        upiId: data.upiId,
        qrCode: data.qrCode,
        minAmount: data.minAmount,
        maxAmount: data.maxAmount,
      }).unwrap();

      showToastMessage('success', 'Wallet Added Successfully');
      reset();
      onCancel();
    } catch (error) {
      showToastMessage('error', getErrorMessage(error));
    }
  };
  const accountType = [
    { label: 'QR1', value: 'QR1' },
    { label: 'QR2', value: 'QR2' },
    { label: 'QR3', value: 'QR3' },
    // { label: 'QR4', value: 'QR4' },
    // { label: 'QR5', value: 'QR5' },
    // { label: 'QR6', value: 'QR6' },
  ];

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="bg-green/10 p-4 rounded-md">
      {/* UPI ID */}
      <div className="flex gap-3">
        <div className="w-full space-y-3.5">
          <CustomInput
            control={control}
            name="upiId"
            label="UPI ID"
            type="text"
            placeholder="example@upi"
            error={errors.upiId}
          />

          {/* Min / Max */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <CustomInput
              control={control}
              name="minAmount"
              type="number"
              label="Minimum Deposit Amount"
              placeholder="Enter amount"
              error={errors.minAmount}
            />
            <CustomInput
              control={control}
              name="maxAmount"
              type="number"
              label="Maximum Deposit Amount"
              placeholder="Enter amount"
              error={errors.maxAmount}
            />
          </div>

          {/* Account Type */}
          <CustomInput
            control={control}
            name="type"
            type="select"
            label="Type"
            placeholder="Account Type"
            options={accountType}
            error={errors.type}
            optionContainerClassName="max-h-32"
          />
        </div>

        {/* QR Upload */}
        <div className=" w-full">
          <label className="text-sm font-medium">
            Upload QR Code <span className="text-red-500">*</span>
          </label>

          <div className="border-2 border-dashed border-purple/40 rounded-xl h-[260px] flex flex-col items-center justify-center bg-purple/10 mt-2">
            <input
              type="file"
              id="qrInput"
              className="hidden"
              accept=".png,.jpg,.jpeg,.webp"
              onChange={handleQrUpload}
            />

            {previewName ? (
              <>
                <p className="text-sm text-purple font-medium">✓ {previewName}</p>
                <button
                  type="button"
                  onClick={() => {
                    setValue('qrCode', '');
                    setPreviewName('');
                    const input = document.getElementById('qrInput') as HTMLInputElement;
                    if (input) input.value = '';
                  }}
                  className="text-red-500 text-sm underline mt-2"
                >
                  Remove & Upload New
                </button>
              </>
            ) : (
              <div className="flex-center flex-col">
                <img src="/images/Banker/imageicon.svg" alt="drop" />
                <label
                  htmlFor="qrInput"
                  className="px-4 py-2 text-purple rounded-lg cursor-pointer underline"
                >
                  Upload QR
                </label>
                <p className="text-dark-gray2">Supports; PNG, JPG, JPEG, WEBP </p>
              </div>
            )}
          </div>

          {errors.qrCode && <p className="text-red-500 text-sm mt-1">{errors.qrCode.message}</p>}
        </div>
      </div>
      {/* Buttons */}
      <div className="flex justify-end gap-4 mt-4  border-t pt-4">
        <Button type="button" onClick={onCancel} variant="destructive">
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading || isUploading}>
          {isLoading ? 'Submitting...' : 'Submit'}
        </Button>
      </div>
    </form>
  );
};

export default AddQR;
