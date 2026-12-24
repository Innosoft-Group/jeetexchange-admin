import { useState } from 'react';
import Header from '@/components/common/Header';
import {
  useGetMatchOddsCommissionConfigQuery,
  useReprocessMatchOddsCommissionMutation,
} from '@/store/api/matchOddsCommissionApi';
import { formatTimestamp, showToastMessage } from '@/utils';
import EditCommissionModal from './EditCommissionModal';
import { Button } from '@/components/ui/button';
import Text from '@/utils/responsiveText';
import { Modal } from '@/components/common/Modal';
import { handleApiError } from '@/store/api/apiErrorHandler';
import { usePermissions } from '@/context/PermissionContext';

const MatchOddsCommissionSetting = () => {
  const { data, isLoading, isFetching, refetch } = useGetMatchOddsCommissionConfigQuery();
  const config = data?.data;
  const [showEditModal, setShowEditModal] = useState(false);
  const { hasModuleAccess } = usePermissions();
  const canUpdate = hasModuleAccess('Commission', 'update');

  const [showReprocessConfirm, setShowReprocessConfirm] = useState(false);
  const [reprocessCommission, { isLoading: isReprocessing }] =
    useReprocessMatchOddsCommissionMutation();

  const handleReprocess = async () => {
    try {
      await reprocessCommission().unwrap();
      showToastMessage('success', 'Commission reprocessed successfully!');
      setShowReprocessConfirm(false);
    } catch (err) {
      handleApiError(err, 'Failed to reprocess commission');
    }
  };

  return (
    <div className="padding">
      <Header
        title="Commission Setting"
        onRefresh={refetch}
        isRefreshing={isFetching}
        showButton={canUpdate}
        buttonLabel="Edit Setting"
        onButtonClick={() => setShowEditModal(true)}
      />

      <div className="mt-4 bg-white rounded-xl p-6 border shadow-[0_6px_12px_-6px_rgba(0,0,0,0.50)]">
        <h2 className="font-semibold text-lg">Match Odds Commission</h2>
        <p className="text-sm text-gray-500 mb-6">
          Configure the commission percentage applied on match odds and its effective date.
        </p>

        {isLoading ? (
          <p className="text-sm text-gray-500">Loading...</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-lg border p-4">
              <p className="text-xs text-gray-500">Commission Percent</p>
              <p className="mt-1 font-semibold text-black">{config?.commissionPercent ?? '0'}%</p>
            </div>
            <div className="rounded-lg border p-4">
              <p className="text-xs text-gray-500">Status</p>
              <p
                className={`mt-1 font-semibold ${config?.enabled ? 'text-green-500' : 'text-red-500'}`}
              >
                {config?.enabled ? 'Enabled' : 'Disabled'}
              </p>
            </div>

            <div className="rounded-lg border p-4">
              <p className="text-xs text-gray-500">Effective From</p>
              <p className="mt-1 font-semibold text-black">
                {config?.effectiveFrom ? formatTimestamp(config.effectiveFrom) : 'N/A'}
              </p>
            </div>

            <div className="rounded-lg border p-4">
              <p className="text-xs text-gray-500">Last Updated</p>
              <p className="mt-1 font-semibold text-black">
                {config?.updatedAt ? formatTimestamp(config.updatedAt) : 'N/A'}
              </p>
            </div>
          </div>
        )}
      </div>
      <div className="mt-4 bg-white rounded-xl p-6 border shadow-[0_6px_12px_-6px_rgba(0,0,0,0.50)]">
        <h3 className="text-xl font-semibold text-gray-900">Manual Commission</h3>

        {/* <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
          Use this option to manually process and credit commission to eligible users. This action
          should only be performed when commissions were not distributed automatically or require
          administrative correction.
        </p> */}

        <div className="mt-6">
          <Button disabled={!canUpdate} onClick={() => setShowReprocessConfirm(true)}>
            <Text min={13} max={16} className="font-semibold">
              Give Manual Commission
            </Text>
          </Button>
        </div>
      </div>
      <EditCommissionModal open={showEditModal} onOpenChange={setShowEditModal} config={config} />

      <Modal
        open={showReprocessConfirm}
        onOpenChange={setShowReprocessConfirm}
        title="Give Manual Commission"
      >
        <div className="space-y-4 p-2">
          <p className="text-sm text-textcolor">
            Are you sure you want to manually trigger commission reprocessing? This will process all
            pending/skipped bets.
          </p>
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setShowReprocessConfirm(false)}
              disabled={isReprocessing}
            >
              Cancel
            </Button>
            <Button onClick={handleReprocess} disabled={isReprocessing}>
              {isReprocessing ? 'Processing...' : 'Yes, Proceed'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default MatchOddsCommissionSetting;
