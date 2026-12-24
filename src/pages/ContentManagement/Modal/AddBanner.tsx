import CustomInput from '@/components/common/CustomInput';
import CustomSelect from '@/components/common/CustomSelect';
import SubmitButton from '@/components/ui/SubmitButton';
import { handleApiError } from '@/store/api/apiErrorHandler';
import { useUploadFileMutation } from '@/store/api/commonApi';
import { useAddBannersMutation } from '@/store/api/contentManagementApi';
import { FormField } from '@/types';
import { showToastMessage } from '@/utils';
import { addbannerSchema } from '@/utils/validation';
import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import z from 'zod';
type AddBanner = z.infer<typeof addbannerSchema>;
const AddBanner = ({ setOpenModal }: { setOpenModal: (value: boolean) => void }) => {
  const [previewName, setPreviewName] = useState('');
  const [uploadedImageUrl, setUploadedImageUrl] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [addBanners, { isLoading }] = useAddBannersMutation();
  const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

  const [uploadFile, { isLoading: isFileUploading }] = useUploadFileMutation();
  // Handle file upload
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setIsUploading(true);
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await uploadFile(file).unwrap();
      // Get the URL from response
      const imageUrl = res.url;
      const fileName = res.meta?.filename;

      if (!imageUrl) {
        throw new Error('No URL returned from upload');
      }

      // :white_check_mark: File size validation
      if (file.size > MAX_FILE_SIZE) {
        showToastMessage('error', 'File size must be less than or equal to 10 MB');
        e.target.value = '';
        setPreviewName('');
        setIsUploading(false);
        return;
      }
      setUploadedImageUrl(imageUrl);
      setValue('bannerImage', fileName, { shouldValidate: true });
      // setValue("fileName", fileName ?? file.name);
      setPreviewName(file.name);

      showToastMessage('success', 'Image uploaded successfully!');
    } catch (error: any) {
      console.error('Upload error:', error);
      showToastMessage('error', 'Upload failed, please try again.');
      e.target.value = '';
      setPreviewName('');
    } finally {
      setIsUploading(false);
    }
  };

  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<AddBanner>({
    resolver: zodResolver(addbannerSchema),
    defaultValues: {
      type: '',
      name: '',
      // heading: '',
      // description: '',
      platform: '',
      size: '',
      bannerImage: '',
    },
  });

  // Watch platform and type fields
  const platformType = watch('platform');
  const bannerTypeValue = watch('type');

  // Banner size mapping
  const bannerSize = {
    WebBanner: {
      WelcomeBanner: '746px × 536px',
      HomeBanner: '1664px × 540px',
      HomeBannerLogin: '1664px × 260px',
      MainBanner: '1200px × 400px',
      SideBanner: '300px × 600px',
      PromotionBanner: '746px × 536px',
      SecondaryBanner: '545px × 285px',
      SportBanner: '1656px × 258px',
    },
    AppBanner: {
      WelcomeBanner: '230px × 410px',
      HomeBanner: '400px × 210px',
      HomeBannerLogin: '400px × 156px',
      MainBanner: '375px × 230px',
      SideBanner: '300px × 250px',
      PromotionBanner: '230px × 410px',
      SecondaryBanner: '360px × 120px',
      SportBanner: '400px × 62px',
    },
  };

  // Auto-fill size when platform and type change
  // Auto-fill size when platform and type change
  useEffect(() => {
    if (platformType && bannerTypeValue) {
      const size =
        bannerSize[platformType as keyof typeof bannerSize]?.[
          bannerTypeValue as keyof typeof bannerSize.WebBanner
        ];
      if (size) {
        setValue('size', size, { shouldValidate: true });
      }
    }
  }, [platformType, bannerTypeValue, setValue]);

  const onSubmit = async (data: AddBanner) => {
    try {
      const res = await addBanners({
        name: data.name,
        // heading: data.heading,
        // description: data.description,
        type: data.type,
        platform: data.platform,
        bannerImage: data.bannerImage,
        size: data.size,
      }).unwrap();

      showToastMessage('success', 'Banner Created Successfully!');
      setOpenModal(false);
      reset();
      setPreviewName('');
      setUploadedImageUrl('');
    } catch (error) {
      handleApiError(error, 'Failed to create Banner');
      console.error(error);
    }
  };
  const plateformType = [
    // { id: 1, label: 'Main Banner', value: 'MainBanner' },
    { id: 1, label: 'Web Banner', value: 'WebBanner' },
    { id: 2, label: 'App Banner', value: 'AppBanner' },
  ];

  const bannerType = [
    { id: 2, label: 'Home Banner', value: 'HomeBanner' },
    { id: 3, label: 'Welcome Banner', value: 'WelcomeBanner' },
    // { id: 4, label: 'Home Banner Login', value: 'HomeBannerLogin' },
    { id: 5, label: 'Secondary Banner', value: 'SecondaryBanner' },
    { id: 6, label: 'Sport Banner', value: 'SportBanner' },

    // { id: 4, label: 'Promotion Banner', value: 'PromotionBanner' },
  ];

  const fields: FormField[] = [
    {
      label: 'Banner Name',
      type: 'text',
      name: 'name',
      placeholder: 'Enter banner name',
    },
    {
      label: 'Banner Type',
      type: 'select',
      name: 'type',
      placeholder: 'Select banner type',
      options: bannerType,
    },

    {
      label: 'Platform Type',
      type: 'select',
      name: 'platform',
      placeholder: 'Enter platform type',
      options: plateformType,
    },
    // {
    //   label: 'Heading',
    //   type: 'text',
    //   name: 'heading',
    //   placeholder: 'Enter Heading',
    // },
    // {
    //   label: 'Paragraph Text',
    //   type: 'text',
    //   name: 'description',
    //   placeholder: 'Enter text',
    // },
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
            inputClassName="pr-10 text-grayish-blue !border-green !bg-green/10"
            labelClassName=" font-medium"
            maxLength={100}
          />
        )
      )}

      <div className="w-full">
        <label className="text-sm">
          Upload Banner File (PNG, JPG, WEBP)
          <span className="text-red-500">*</span>
        </label>
        <div className="border-2 mt-3 border-green3 rounded-xl h-[260px] flex flex-col justify-center items-center bg-white text-black">
          <input
            type="file"
            accept=".png,.jpg,.jpeg,.webp"
            onChange={handleFileUpload}
            className="hidden"
            id="bannerImageInput"
          />

          {/* Show uploaded image preview or upload UI */}
          {uploadedImageUrl ? (
            <div className="flex flex-col items-center gap-3">
              <img
                src={uploadedImageUrl}
                alt="Banner preview"
                className="max-h-[150px] max-w-[200px] object-contain rounded-lg"
              />
              <p className="text-sm text-blue font-medium">✓ {previewName}</p>
              <button
                type="button"
                onClick={() => {
                  setUploadedImageUrl('');
                  setPreviewName('');
                  setValue('bannerImage', '');
                  // Reset the file input
                  const input = document.getElementById('bannerImageInput') as HTMLInputElement;
                  if (input) input.value = '';
                }}
                className="text-sm text-red-500 underline"
              >
                Remove & Upload New
              </button>
            </div>
          ) : (
            <>
              <img src="/images/contentManagement/pic.svg" alt="pic" />
              <p className="text-lg font-medium text-center">
                {isUploading ? 'Uploading...' : 'Click to upload'}
              </p>
              <p className="text-sm text-gray-500 mt-1">
                PNG, JPG, WEBP up to <b>10MB</b>{' '}
                <label
                  htmlFor="bannerImageInput"
                  className="text-blue-600 underline cursor-pointer"
                >
                  Browse
                </label>
              </p>
              <label
                htmlFor="bannerImageInput"
                className="mt-4 px-3 py-2 bg-green text-white rounded-lg text-sm cursor-pointer bg-brown hover:bg-brown1 disabled:bg-green/40"
              >
                {isUploading ? 'Uploading...' : 'Add Banner'}
              </label>
            </>
          )}
        </div>
        {errors.bannerImage && (
          <p className="text-red-500 text-sm mt-1">{errors.bannerImage.message}</p>
        )}
      </div>
      <CustomInput
        key="size"
        control={control}
        name="size"
        type="text"
        label="Size (Auto)"
        placeholder="Banner size"
        inputClassName="pr-10 text-grayish-blue !border-green !bg-green/10"
        labelClassName=" font-medium"
        maxLength={100}
        disabled={true}
      />
      {/* Buttons */}
      <div className="flex justify-end gap-4 mt-1 border-t border-green3 pt-2">
        <button
          type="button"
          onClick={() => {
            reset();
            setOpenModal(false);
          }}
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

export default AddBanner;
