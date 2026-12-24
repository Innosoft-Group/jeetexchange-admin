import CustomInput from '@/components/common/CustomInput';
import { useCryptoAddMutation, useGetCryptoNetworkQuery } from '@/store/api/bankerApi';
import { getErrorMessage, showToastMessage } from '@/utils';
import { cryptoSchema } from '@/utils/validation';
import { zodResolver } from '@hookform/resolvers/zod';
import React, { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { UploadCloud } from 'lucide-react';
import { useUploadFileMutation } from '@/store/api/commonApi';
import SubmitButton from '@/components/ui/SubmitButton';
import { CryptoNetwork } from '@/types';
import MinMaxAmountInputs, { AmountFieldConfig } from '../MinMaxAmountInputs';

interface WalletFormValues {
  walletAddress: string;
  qrImage?: string | null;
  networkId: number;
  minAmount: number;
  maxAmount: number;
}

interface AddCryptoProps {
  onCancel: () => void;
}

const AddCrypto = ({ onCancel }: AddCryptoProps) => {
  const {
    control,
    handleSubmit,
    formState: { errors },
    setValue,
    reset,
  } = useForm<WalletFormValues>({
    resolver: zodResolver(cryptoSchema),
    defaultValues: {
      walletAddress: '',
      qrImage: null,
      maxAmount: 0,
      minAmount: 0,
    },

    mode: 'onChange',
  });

  const [cryptoAdd, { isLoading }] = useCryptoAddMutation();

  // Image upload states
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const [uploadFile] = useUploadFileMutation();
  const { data: networkData, isLoading: cryptoLoading } = useGetCryptoNetworkQuery();
  const networks = (networkData?.data ?? []) as CryptoNetwork[];
  type PaymentOption = {
    displayName: string;
    networkId: number;
  };

  const allPaymentOptions: PaymentOption[] = [];

  networks?.forEach((network) => {
    allPaymentOptions.push(
      ...(network.paymentOptions ?? []).map((option) => ({
        displayName: option.displayName,
        networkId: option.networkId,
      }))
    );
  });

  const paymentOptionList = allPaymentOptions.map((option) => ({
    label: option.displayName,
    value: option.networkId,
  }));

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);

    try {
      const localPreview = URL.createObjectURL(file);
      setPreview(localPreview);
      const response = await uploadFile(file).unwrap();
      const imageUrl = response.url;
      const fileName = response.meta?.filename;
      if (!imageUrl) throw new Error('No URL returned from server');
      setValue('qrImage', imageUrl, { shouldValidate: true });
      showToastMessage('success', 'Image uploaded successfully!');
    } catch (err) {
      console.error(err);
      showToastMessage('error', 'Image upload failed');
      setPreview(null);
      e.target.value = '';
    } finally {
      setIsUploading(false);
    }
  };

  const onSubmit = async (data: WalletFormValues) => {
    if (!data.qrImage) {
      showToastMessage('error', 'QR Image is required');
      return;
    }
    try {
      await cryptoAdd({
        walletAddress: data.walletAddress,
        qrImage: data.qrImage,
        networkId: data.networkId,
        minAmount: Number(data.minAmount),
        maxAmount: Number(data.maxAmount),
      }).unwrap();
      showToastMessage('success', 'Wallet Added Successfully');

      reset();
      setPreview(null);
      onCancel();
    } catch (error) {
      showToastMessage('error', getErrorMessage(error));
    }
  };
  const depositFields: AmountFieldConfig[] = [
    {
      name: 'minAmount',
      label: 'Minimum Deposit Amount',
      min: 0,
      max: 0,
    },
    {
      name: 'maxAmount',
      label: 'Maximum Deposit Amount',
      min: 0,
      max: 0,
    },
  ];

  return (
    <div className=" p-4 rounded-md">
      <form onSubmit={handleSubmit(onSubmit)} className="mt-2">
        <div className="w-full mb-4">
          <label className="font-medium text-sm mb-2 block text-textcolor">
            QR Image <span className="text-red-500">*</span>
          </label>

          <div
            className="border-2 border-dashed border-green bg-white rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer hover:bg-green-100 transition"
            onClick={() => fileInputRef.current?.click()}
          >
            {preview ? (
              <img src={preview} alt="QR Preview" className="h-40 object-contain rounded-md" />
            ) : (
              <>
                <UploadCloud className="h-12 w-12 text-gray mb-4" />
                <button type="button" className="bg-green text-black px-6 py-1 rounded-lg text-sm">
                  {isUploading ? 'Uploading...' : 'Upload'}
                </button>
              </>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileSelect}
            />
          </div>

          {errors.qrImage && <p className="text-red-500 text-xs mt-1">{errors.qrImage.message}</p>}
        </div>

        {/* Wallet Address */}
        <CustomInput
          control={control}
          name="walletAddress"
          type="text"
          label="Wallet Address"
          placeholder="Enter Wallet Address"
          inputClassName="pr-10 text-grayish-blue !border-green bg-white"
          labelClassName=" font-medium"
          error={errors.walletAddress}
          maxLength={200}
        />
        <CustomInput
          control={control}
          name="networkId"
          type="select"
          label="Network ID"
          placeholder="Enter Network Id"
          inputClassName="pr-10 text-grayish-blue !border-green bg-white"
          labelClassName=" font-medium text-textcolor"
          options={paymentOptionList}
          error={errors.networkId}
          maxLength={200}
        />

        {/* Min/Max */}
        <MinMaxAmountInputs control={control} errors={errors} fields={depositFields} />

        {/* Buttons */}
        <div className="flex justify-end gap-4 mt-1 border-t border-green3 pt-2">
          <button
            type="button"
            onClick={() => {
              reset();
              setPreview(null);
              onCancel();
            }}
            className="px-6 py-2 rounded-lg border border-green text-textcolor"
          >
            Cancel
          </button>

          <SubmitButton type="submit" disabled={isLoading}>
            {isLoading ? 'Submitting...' : 'Submit'}
          </SubmitButton>
        </div>
      </form>
    </div>
  );
};

export default AddCrypto;
