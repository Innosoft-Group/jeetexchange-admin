import {
  useGetCryptoNetworkQuery,
  useUpdateCryptoConversionRateSettingsMutation,
} from '@/store/api/bankerApi';
import { CryptoNetworks } from '@/types';
import { showToastMessage } from '@/utils';
import { useEffect, useState } from 'react';

const useCryptoConversion = () => {
  const [conversionRate, setConversionRate] = useState('');
  const [selectedWallet, setSelectedWallet] = useState<CryptoNetworks | null>(null);
  const [updateSettings, { isLoading }] = useUpdateCryptoConversionRateSettingsMutation();
  const { data } = useGetCryptoNetworkQuery();
  useEffect(() => {
    if (selectedWallet?.paymentOptions?.[0]?.usdRate) {
      setConversionRate(selectedWallet?.paymentOptions?.[0]?.usdRate);
    }
  }, [selectedWallet]);

  // Handle input change with validation
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value === '') {
      setConversionRate('');
      return;
    }
    const regex = /^\d*\.?\d*$/;
    if (regex.test(value)) {
      setConversionRate(value);
    }
  };

  const handleSubmit = async () => {
    const rate = Number(conversionRate);
    if (!conversionRate || rate <= 0) {
      showToastMessage('error', 'Please enter a valid conversion rate greater than 0');
      return;
    }

    const cryptoId = selectedWallet?.paymentOptions?.[0]?.id;

    if (!cryptoId) {
      showToastMessage('error', 'Crypto ID not found');
      return;
    }
    try {
      const result = await updateSettings({ cryptoId, conversionRate: String(rate) }).unwrap();
      setSelectedWallet((prev) => {
        if (!prev) return prev;

        return {
          ...prev,
          paymentOptions: prev.paymentOptions.map((option, index) =>
            index === 0 ? { ...option, usdRate: String(rate) } : option
          ),
        };
      });
      showToastMessage('success', 'Conversion rate updated successfully');
    } catch (err: any) {
      showToastMessage('error', err?.data?.message || 'Update failed');
    }
  };

  return {
    handleInputChange,
    updateSettings,
    handleSubmit,
    isLoading,
    conversionRate,
    selectedWallet,
    setSelectedWallet,
    data,
  };
};

export default useCryptoConversion;
