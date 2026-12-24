import { ArrowRight, Loader2 } from 'lucide-react';
import useCryptoConversion from './useCryptoConversion';
import SubmitButton from '@/components/ui/SubmitButton';
import CryptoNetworkSelect from '@/components/common/CryptoNetworkSelect';
import { usePermissions } from '@/context/PermissionContext';

const CryptoConversion = () => {
  const {
    handleInputChange,
    handleSubmit,
    isLoading,
    conversionRate,
    selectedWallet,
    setSelectedWallet,
    data,
  } = useCryptoConversion();
  const { hasModuleAccess } = usePermissions();

  const canUpdate = hasModuleAccess('BankingManagement', 'update');

  return (
    <div className="max-w-2xl p-6 pt-0">
      {/* Header Section */}
      <div className="mb-6 text-textcolor">
        <h1 className="text-2xl font-bold mb-2">Crypto Conversion Settings</h1>
        <p className=" text-sm">Manage the conversion rate for cryptocurrency transactions</p>
      </div>

      {/* Form Card */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-1">Set Conversion Rate</h2>
          <p className="text-sm text-gray-500">
            Update the current conversion rate for crypto to fiat currency
          </p>
        </div>

        {/* Current Rate Display */}
        {selectedWallet?.paymentOptions?.[0]?.usdRate && (
          <div className="mb-6 p-5 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-gray-600 mb-3 font-medium">Current Conversion Rate</p>
            <div className="flex items-center justify-center gap-3">
              <div className="text-center">
                <p className="text-3xl font-bold text-blue-600">1</p>
                <p className="text-xs text-gray-600 mt-1">
                  {selectedWallet?.paymentOptions?.[0]?.displayName}
                </p>
              </div>
              <ArrowRight className="text-gray-400" size={24} />
              <div className="text-center">
                <p className="text-3xl font-bold text-green2">
                  {selectedWallet?.paymentOptions?.[0]?.usdRate}
                </p>
                <p className="text-xs text-gray-600 mt-1">INR</p>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-4">
          <CryptoNetworkSelect
            value={selectedWallet}
            onChange={setSelectedWallet}
            data={data?.data}
          />
          <div>
            <label
              htmlFor="conversion-rate"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Conversion Rate (INR) <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                id="conversion-rate"
                type="text"
                inputMode="decimal"
                placeholder="Enter conversion rate (e.g., 116.50)"
                value={conversionRate}
                onChange={handleInputChange}
                className="w-full border border-gray-300 px-4 py-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                disabled={isLoading || !canUpdate}
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 text-sm font-medium">
                INR
              </span>
            </div>
            <p className="mt-1 text-xs text-gray-500">Enter how many INR equals 1 Crypto unit</p>
          </div>
          <div className="flex justify-center">
            <SubmitButton
              type="button"
              onClick={handleSubmit}
              disabled={isLoading || !conversionRate || !canUpdate}
            >
              {isLoading ? (
                <span className="flex items-center gap-2 justify-center">
                  <Loader2 className="animate-spin" />
                  Updating...
                </span>
              ) : (
                'Update Conversion Rate'
              )}
            </SubmitButton>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CryptoConversion;
