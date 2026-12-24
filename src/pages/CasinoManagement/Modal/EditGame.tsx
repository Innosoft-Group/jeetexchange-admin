import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import CustomInput from '@/components/common/CustomInput';
import { Button } from '@/components/ui/button';
import {
  useGameTrendingMutation,
  useGetAllCategoryQuery,
  useGetGamesQuery,
  useUpdateGamesMutation,
} from '@/store/api/casinoApi';
import { useUploadFileMutation } from '@/store/api/commonApi';
import { showToastMessage } from '@/utils';
import { CasinoGameItem } from '@/types';
import { UpdateGameSchema } from '@/utils/validation';

type UpdateGameType = z.infer<typeof UpdateGameSchema>;

const EditGame = ({ onCancel, data }: { onCancel: () => void; data: CasinoGameItem | null }) => {
  const id = data?.id;

  const { data: gameData, refetch } = useGetGamesQuery({ id });
  const gameRes = gameData?.game;

  const {
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<UpdateGameType>({
    resolver: zodResolver(UpdateGameSchema),
    defaultValues: {},
    mode: 'onChange',
  });

  const { data: categories } = useGetAllCategoryQuery();
  const AllCategories = categories?.games?.map((c: string) => ({ label: c, value: c })) || [];

  const [updateGame, { isLoading }] = useUpdateGamesMutation();
  const [uploadFile] = useUploadFileMutation();
  const [gameTrending] = useGameTrendingMutation();

  const [uploadedImageUrl, setUploadedImageUrl] = useState('');

  useEffect(() => {
    if (gameRes) {
      reset({
        gameCode: gameRes.code || '',
        gameName: gameRes.name || '',
        category: gameRes.category || '',
        provider: gameRes.gameProviderName || '',
        priority: gameRes.priority || 0,
        trendingStatus: Boolean(gameRes.isTrending),
        thumbnail: gameRes.gameImage || '',
      });

      // set old image preview
      setUploadedImageUrl(gameRes.gameImage || '');
    }
  }, [gameRes, reset]);

  // ✅ File Upload
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const res = await uploadFile(file).unwrap();
      if (res?.url) {
        setUploadedImageUrl(res.url);
        setValue('thumbnail', res.url);
        showToastMessage('success', 'Image uploaded successfully!');
      }
    } catch (error) {
      showToastMessage('error', 'Upload failed');
    }
  };

  // ✅ Submit
  const onSubmit = async (formData: UpdateGameType) => {
    const body = {
      gameCode: formData.gameCode,
      gameName: formData.gameName,
      category: formData.category,
      provider: formData.provider,
      priority: formData.priority,
      thumbnailImage: uploadedImageUrl || undefined,
    };

    try {
      await updateGame({ id: gameRes?.id, body }).unwrap();
      showToastMessage('success', 'Game updated successfully!');
      onCancel();
    } catch {
      showToastMessage('error', 'Failed to update');
    }
  };

  // ✅ Trending update
  const handleTrending = async (id: number, status: boolean) => {
    try {
      await gameTrending({
        id,
        status: status ? 'ACTIVE' : 'INACTIVE',
      }).unwrap();
      showToastMessage('success', 'Status Updated!');
      setTimeout(() => refetch(), 1000);
    } catch (e) {
      console.error('Trending update failed', e);
    }
  };

  const formFields = [
    { label: 'Game Code', name: 'gameCode', type: 'text', disabled: true },
    { label: 'Game Name', name: 'gameName', type: 'text' },
    { label: 'Category', name: 'category', type: 'select', options: AllCategories },
    { label: 'Provider', name: 'provider', type: 'text', disabled: true },
    {
      label: 'Thumbnail Image',
      name: 'thumbnail',
      type: 'file',
      onFileSelect: handleFileUpload,
    },
    { label: 'Priority', name: 'priority', type: 'number' },
  ];

  return (
    <form className="space-y-3 px-4" onSubmit={handleSubmit(onSubmit)}>
      {formFields.map((field) => (
        <CustomInput
          key={field.name}
          label={field.label}
          name={field.name}
          type={field.type}
          control={control}
          disabled={field.disabled}
          options={field.options}
          onFileSelect={field.onFileSelect}
          previewNewUrl={uploadedImageUrl} // shows old + new preview
          showPreviewButton={field.type === 'file'}
          placeholder={`Enter ${field.label}`}
          labelClassName="text-textcolor font-semibold"
          inputClassName={`${
            field.disabled ? '!bg-gray-200 border border-gray-400' : '!bg-green/10'
          }`}
          // inputClassName={''}
        />
      ))}

      {/* Trending Toggle */}
      {/* <div className="flex justify-between items-center py-1">
        <label className="text-black font-medium">Trending Status</label>
        <Toggle
          value={Boolean(gameRes?.isTrending)}
          onChange={(v) => handleTrending(Number(gameRes?.id), v)}
        />
      </div> */}

      {/* Buttons */}
      <div className="flex justify-end gap-4 pt-3 border-t border-">
        <Button type="button" variant="destructive" className=" " onClick={onCancel}>
          Cancel
        </Button>

        <Button type="submit" className="bg-green text-white" disabled={isLoading}>
          {isLoading ? 'Updating...' : 'Update'}
        </Button>
      </div>
    </form>
  );
};

export default EditGame;
