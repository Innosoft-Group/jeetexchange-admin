import { type ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { SiGoogleauthenticator } from 'react-icons/si';

import { Button } from '@/components/ui/button';
import {
  OwnerMfaMethodStatus,
  useDisableOwnerMfaMutation,
  useGetOwnerMfaStatusQuery,
} from '@/store/api/DownlineApi';
import { SelectedUser } from '@/types';
import { getErrorMessage, showToastMessage } from '@/utils';

type Props = {
  selectedUser: SelectedUser;
  onCancel: () => void;
};

type MfaOption = {
  key: 'totp';
  label: string;
  icon: ReactNode;
};

const options: MfaOption[] = [
  {
    key: 'totp',
    label: 'Google',
    icon: <SiGoogleauthenticator className="h-5 w-5 text-green" />,
  },
];

const getConfigured = (status?: OwnerMfaMethodStatus | boolean) => {
  if (typeof status === 'boolean') return status;
  return Boolean(status?.configured);
};

const getPending = (status?: OwnerMfaMethodStatus | boolean) => {
  if (typeof status === 'boolean') return false;
  return Boolean(status?.pending);
};

const OwnerMfaStatus = ({ selectedUser, onCancel }: Props) => {
  const role = selectedUser.role ?? '';
  const { data, isLoading, isFetching, refetch } = useGetOwnerMfaStatusQuery(
    { userId: selectedUser.id, role },
    { skip: !selectedUser.id || !role }
  );
  const [disableOwnerMfa, { isLoading: isDisabling }] = useDisableOwnerMfaMutation();

  const handleDisable = async () => {
    try {
      await disableOwnerMfa({ userId: selectedUser.id, role }).unwrap();
      showToastMessage('success', 'MFA disabled successfully.');
      await refetch();
    } catch (error) {
      showToastMessage('error', getErrorMessage(error));
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-green/40 bg-white p-3">
        <p className="text-sm font-semibold text-textcolor">{selectedUser.username}</p>
        <p className="mt-1 text-xs text-dark-gray2">
          MFA is {data?.isMfaEnabled ? 'enabled' : 'disabled'} for this account.
        </p>
      </div>

      {isLoading || isFetching ? (
        <div className="flex min-h-32 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-green" />
        </div>
      ) : (
        <div className="space-y-3">
          {options.map((option) => {
            const methodStatus = data?.[option.key];
            const configured = getConfigured(methodStatus);
            const pending = getPending(methodStatus);
            const active = configured && !pending;

            return (
              <div
                key={option.key}
                className="flex flex-col gap-3 rounded-lg border border-green/30 bg-white p-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-green/30 bg-green/10">
                    {option.icon}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-textcolor">{option.label}</p>
                    <p className="text-xs text-dark-gray2">
                      {pending ? 'Pending' : active ? 'Active' : 'Inactive'}
                    </p>
                  </div>
                </div>

                <Button
                  size="sm"
                  variant={active ? 'destructive' : 'secondary'}
                  onClick={handleDisable}
                  disabled={!active || isDisabling}
                  className="w-full sm:w-auto"
                >
                  {isDisabling && active && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Disable
                </Button>
              </div>
            );
          })}
        </div>
      )}

      <div className="flex justify-end">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isDisabling}>
          Close
        </Button>
      </div>
    </div>
  );
};

export default OwnerMfaStatus;
