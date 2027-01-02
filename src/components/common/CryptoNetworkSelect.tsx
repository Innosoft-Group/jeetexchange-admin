import { CryptoNetworks } from '@/types';
import { ChevronDown } from 'lucide-react';
import { usePresence } from '@/hooks/usePresence';
import { useState } from 'react';

interface CryptoNetworkSelectProps {
  value: CryptoNetworks | null;
  onChange: (wallet: CryptoNetworks) => void;
  data: CryptoNetworks[];
}
const CryptoNetworkSelect = ({ value, onChange, data }: CryptoNetworkSelectProps) => {
  const networkData = data ?? [];

  const [isOpen, setIsOpen] = useState(false);
  const menu = usePresence(isOpen);

  return (
    <div className=" border-b border-gray-800">
      <label className="block text-gray-300 text-sm font-medium mb-3">Select Network</label>

      <div className="relative">
        {/* Trigger */}
        <button
          onClick={() => setIsOpen((p) => !p)}
          className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 flex items-center justify-between hover:border-yellow-600 transition-colors"
        >
          {value ? (
            <div className="flex items-center gap-3">
              <span className="w-6 h-6 rounded-full">
                <img
                  src={
                    value.nativeCoinSymbol === 'BEP20_BNB'
                      ? '/images/wallet-bank/bnb.png'
                      : '/images/wallet-bank/tron.png'
                  }
                />
              </span>
              <div className="text-left">
                <div className="text-black font-medium">
                  {value.paymentOptions?.[0]?.displayName}
                </div>
                <div className="text-gray-400 text-xs">{value.name}</div>
              </div>
            </div>
          ) : (
            <span className="text-gray-400">Select a network</span>
          )}

          <ChevronDown
            className={`w-5 h-5 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          />
        </button>

        {/* Dropdown */}
        {menu.mounted && (
          <div
            className={`absolute top-full left-0 right-0 mt-2 bg-white border border-gray-700 rounded-lg shadow-xl z-50 overflow-hidden ${menu.className}`}
          >
            {networkData.map((wallet) => {
              const active = value?.id === wallet.id;

              return (
                <button
                  key={wallet.id}
                  onClick={() => {
                    onChange(wallet);
                    setIsOpen(false);
                  }}
                  className={`w-full px-4 py-3 flex items-center gap-3 hover:bg-gray-800  transition-colors ${
                    active ? 'bg-gray-800 border-l-4 border-yellow-600' : ''
                  }`}
                >
                  <span className="w-6 h-6 rounded-full">
                    <img
                      src={
                        wallet.nativeCoinSymbol === 'BEP20_BNB'
                          ? '/images/wallet-bank/bnb.png'
                          : '/images/wallet-bank/tron.png'
                      }
                    />
                  </span>
                  {/* <NetworkIcon type={wallet.type} /> */}

                  <div className="text-left flex-1">
                    <div className="text-black font-medium text-sm">
                      {wallet.paymentOptions?.[0]?.displayName}
                    </div>
                    <div className="text-gray-400 text-xs">{wallet.name}</div>
                  </div>

                  {active && <div className="w-2 h-2 rounded-full bg-yellow-600" />}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default CryptoNetworkSelect;
