import Header from '@/components/common/Header';
import { handleApiError } from '@/store/api/apiErrorHandler';
import {
  useGetGeneralSettingsQuery,
  useUpdateSystemSettingsMutation,
} from '@/store/api/systemSettingApi';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { showToastMessage } from '@/utils';
import { useEffect, useState } from 'react';

const GeneralSettings = () => {
  const { data: generalSettings } = useGetGeneralSettingsQuery();
  const tvProviderSetting = generalSettings?.find((s) => s.mappedTo === 'stream.tv_provider');
  const [updateSettings] = useUpdateSystemSettingsMutation();

  const [tvProvider, setTvProvider] = useState('');

  useEffect(() => {
    if (!tvProviderSetting) return;
    const selection = tvProviderSetting.selection;

    setTvProvider(
      selection && typeof selection === 'object'
        ? selection.value
        : String(tvProviderSetting.default)
    );
  }, [tvProviderSetting]);

  const handleTvProviderChange = (value: string) => {
    if (!tvProviderSetting) return;

    const option = tvProviderSetting.options.find(
      (opt) => opt.value.toLowerCase() === value.toLowerCase()
    );
    if (!option) return;

    setTvProvider(value);

    try {
      updateSettings({
        data: [
          {
            settingId: option.settingId,
            selection: option.id,
          },
        ],
      });
      showToastMessage('success', 'Live TV provider updated!');
    } catch (err) {
      handleApiError(err, 'Failed to update live TV provider');
    }
  };

  return (
    <div className="padding">
      <Header title="General Settings" />

      <div className="mt-6 space-y-4">
        <div className="bg-white rounded-xl p-4 sm:p-6 border shadow-[0_6px_12px_-6px_rgba(0,0,0,0.50)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-6">
          <div>
            <h2 className="font-semibold text-base">
              {tvProviderSetting?.text || 'Live TV Provider'}
            </h2>
            <p className="text-sm text-gray-500">
              {tvProviderSetting?.description ||
                'Provider used to generate the live TV stream URL for non-race sports events'}
            </p>
          </div>

          <Select value={tvProvider} onValueChange={handleTvProviderChange}>
            <SelectTrigger className="w-full sm:w-48 bg-amber-100 border-amber-500">
              <SelectValue placeholder="Select provider" />
            </SelectTrigger>
            <SelectContent>
              {tvProviderSetting?.options.map((option) => (
                <SelectItem key={option.id} value={option.value}>
                  {option.text}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
};

export default GeneralSettings;
