import React, { useEffect, useState } from 'react';
import { reactIcons } from '@/utils/icons';
import { useParams } from 'react-router-dom';
import { Check, Lock, Pencil, X } from 'lucide-react';
import { useGetAccountSummaryQuery, useUpdateCommissionMutation } from '@/store/api/DownlineApi';
import {
  formatNumberWithCommas,
  getErrorMessage,
  getRoleBadge,
  showToastMessage,
  useRoleIds,
} from '@/utils';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { AccountSummaryres, SelectedUser } from '@/types';
import ChangePassword from '../Modal/PasswordChange';
import { Modal } from '@/components/common/Modal';
import { useLocalStorage } from '@/hooks';
import { usePermissions } from '@/context/PermissionContext';
import { useRoleCheck } from '@/hooks/useRoleCheck';

type UserTagProps = {
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  username: string;
  userType: string;
  code: string;
  bg: string;
  textColor?: string;
};
export const renderUserTag = ({
  icon: Icon,
  username,
  userType,
  code,
  bg,
  textColor = 'text-black',
}: UserTagProps) => {
  return (
    <div className="py-3 text-sm font-medium flex-start gap-4 flex-1 pr-7 text-textcolor">
      <Icon className="h-6 w-6 p-0.5 rounded-full text-black bg-light-gray" />
      <span className={`${bg} rounded-md text-white  p-0.5`}>{code}</span>
      <p className={`underline ${textColor}`}>{username}</p>
      {/* <span>({userType})</span> */}
    </div>
  );
};
export const renderUserTagDetails = ({
  icon: Icon,
  username,
  userType,
  code,
  bg,
}: UserTagProps) => {
  return (
    <div className="grid grid-cols-1 items-center gap-3 min-w-0 px-3 py-2">
      <span className="shrink-0 rounded-full bg-gray-100 px-2 py-0.5 text-[13px] font-semibold text-gray-700">
        {userType}
      </span>

      <div className="flex gap-1">
        {/* Code Badge */}
        <span className={`shrink-0 rounded-md px-2 py-0.5 text-xs font-semibold text-light ${bg}`}>
          {code}
        </span>

        {/* Username (truncate safely) */}
        <p
          className="truncate cursor-pointer font-medium underline max-w-[120px] "
          title={username}
        >
          {username}
        </p>
      </div>
      {/* Role Tag */}
    </div>
  );
};

const AccountSummary = () => {
  // const config = downlineConfig[Number(id)];
  const { userId } = useRoleIds();
  const { memberid } = useParams();
  const { uplineId, userType } = useParams();
  const { data } = useGetAccountSummaryQuery({ userId: memberid, path: uplineId });
  const summary = data?.accountSummary;
  const [, setSummary] = useLocalStorage<AccountSummaryres | undefined>(
    'accountSummary',
    undefined
  );
  useEffect(() => {
    if (data?.accountSummary) {
      setSummary(data.accountSummary);
    }
  }, [data]);
  const { code, bg } = getRoleBadge(summary?.role?.name ?? '');

  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [selectedUser, setSelectedUser] = useState<SelectedUser | null>(null);
  const user = useSelector((state: RootState) => state.user);
  const mainWallet = summary?.wallets?.find((w) => w.type === 'Main');
  const role = user?.data?.role;

  const withdrawable = Number(mainWallet?.amount || 0);
  const exposure = Number(mainWallet?.exposureAmount || 0);
  const amount = Number(mainWallet?.amount || 0);
  const closeModal = () => setActiveModal(null);
  const { hasModuleAccess } = usePermissions();
  const canUpdate = hasModuleAccess('Users', 'update');
  const { isOwner, isAdmin } = useRoleCheck();

  const [isEditingCommission, setIsEditingCommission] = useState(false);
  const [commissionInput, setCommissionInput] = useState('');
  const [updateCommission, { isLoading: isUpdatingCommission }] = useUpdateCommissionMutation();

  const startEditCommission = () => {
    setCommissionInput(String(summary?.parentCommision ?? 0));
    setIsEditingCommission(true);
  };

  const saveCommission = async () => {
    const value = Number(commissionInput);
    if (commissionInput.trim() === '' || Number.isNaN(value) || value < 0 || value > 100) {
      showToastMessage('error', 'Commission must be between 0 and 100.');
      return;
    }
    try {
      const res = await updateCommission({
        userId: memberid ?? '',
        parentCommision: value,
      }).unwrap();
      showToastMessage('success', res?.message || 'Commission updated successfully.');
      setIsEditingCommission(false);
    } catch (error) {
      showToastMessage('error', getErrorMessage(error));
    }
  };

  const profileData = {
    fullName: [summary?.firstname, summary?.lastname].filter(Boolean).join(' ') || '--',
    email: summary?.email ?? '--',
    phoneNumber: summary?.mobile ?? '---',
    // USER accounts belong to the player site; every other role to the agent panel
    domain:
      (summary?.role?.name?.toUpperCase() === 'USER' ||
      (summary?.roleId != null && String(summary.roleId) === String(userId))
        ? import.meta.env.VITE_USER_URL
        : import.meta.env.VITE_AGENT_URL) || '--',
    primaryNumber: '---',
  };

  const formFields = [
    { id: 'fullName', label: 'Full Name', value: profileData.fullName },
    { id: 'email', label: 'Email', value: profileData.email },
    {
      id: 'phoneNumber',
      label: 'Phone Number',
      value: profileData.phoneNumber !== '+' ? profileData.phoneNumber : '-',
    },
    { id: 'domain', label: 'Domain', value: profileData.domain },
  ];
  const visibleFields =
    summary?.roleId === userId
      ? formFields
      : formFields.filter((field) => ['phoneNumber', 'domain'].includes(field.id));

  const upline = summary?.upline?.roleId === role?.id;

  const uplineArr = uplineId?.split('.');
  const showChangePasswordButton = uplineArr
    ? uplineArr?.[uplineArr?.length - 2] === user?.data?.upline
    : false;

  // Owner and admin can edit commission, but only of their direct users
  const isDirectUser =
    showChangePasswordButton ||
    uplineArr?.slice(0, -1).join('.') === user?.data?.upline ||
    (!!summary?.upline?.id && String(summary.upline.id) === String(user?.data?.id));
  const canEditCommission = (isOwner || isAdmin) && isDirectUser;

  const uplineEntries = summary?.uplineMap ? Object.entries(summary.uplineMap) : [];
  type UplineRole = 'ADMIN' | 'MASTER' | 'USER';
  const ROLE_COLORS: Record<UplineRole, string> = {
    ADMIN: 'bg-green2',
    // 'SUB ADMIN': 'bg-blue',
    // 'SUPER MASTER': 'bg-pink',
    // 'SUB SUPER MASTER': 'bg-yellow-600',
    MASTER: 'bg-orange-600',
    USER: 'bg-gray-600',
  };

  const ROLE_CODES: Record<UplineRole, string> = {
    ADMIN: 'AD',
    // 'SUPER MASTER': 'SM',
    // 'SUB SUPER MASTER': 'SSM',
    MASTER: 'M',
    USER: 'U',
  };

  return (
    <div className="border-green p-6 rounded-lg bg-light-green">
      {summary?.roleId === userId && (
        <>
          {/* Account Summary */}
          <h4 className="font-medium text-base sm:text-lg py-4">Account Summary</h4>

          <div className="border-y border-green3 flex flex-col lg:flex-row">
            {/* User Info */}
            <div className="w-full lg:w-1/3 p-3">
              {renderUserTag({
                icon: reactIcons.user2,
                username: `${summary?.username}`,
                userType: 'PUB',
                code: code,
                bg: bg,
              })}
            </div>

            {/* Divider */}
            <div className="hidden lg:block bg-green w-px"></div>

            {/* Wallet Summary */}
            <div className="w-full p-3 sm:p-4 overflow-x-auto">
              {/* Header */}
              <div
                className="
            hidden md:grid
            grid-cols-4
            text-xs sm:text-sm
            font-medium
            text-gray-600
            pb-2 mb-3
            min-w-[600px]
          "
              >
                <div>Wallet</div>

                <div className="text-center">Available to Bet</div>

                <div className="text-center">Funds Available to Withdraw</div>

                <div className="text-center">Current Exposure</div>
              </div>

              {/* Data Row */}
              <div
                className="
            grid
            grid-cols-1
            md:grid-cols-4
            gap-3 md:gap-0
            text-black
            text-xs sm:text-sm
            items-center
            bg-green/10
            border border-green
            rounded-md
            p-3
            md:min-w-0
          "
              >
                {/* Wallet */}
                <div className="flex justify-between md:block">
                  <span className="font-medium md:hidden">Wallet:</span>

                  <span className="font-medium">Main wallet</span>
                </div>

                {/* Available to Bet */}
                <div className="flex justify-between md:block md:text-center">
                  <span className="font-medium md:hidden">Available to Bet:</span>

                  <span>{formatNumberWithCommas(amount + exposure)}</span>
                </div>

                {/* Withdrawable */}
                <div className="flex justify-between md:block md:text-center">
                  <span className="font-medium md:hidden">Withdrawable:</span>

                  <span>{formatNumberWithCommas(withdrawable + exposure)}</span>
                </div>

                {/* Exposure */}
                <div className="flex justify-between md:block md:text-center">
                  <span className="font-medium md:hidden">Exposure:</span>

                  <span>{formatNumberWithCommas(exposure)}</span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Account Detail */}
      <h4 className="font-medium text-lg py-5">Account Details</h4>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] border-y border-green3 my-2">
        <div className="border-r border-b last:border-r-0 border-green3">
          {renderUserTagDetails({
            icon: reactIcons.user2,
            username: 'OWNER',
            userType: 'OWNER',
            code: 'OW',
            bg: 'bg-dark-blue',
          })}
        </div>
        {uplineEntries.map(([role, username]) => {
          const typedRole = role as UplineRole;

          return (
            <div key={role} className="border-r border-b last:border-r-0 border-green3">
              {renderUserTagDetails({
                icon: reactIcons.user2,
                username,
                userType: typedRole,
                code: ROLE_CODES[typedRole],
                bg: ROLE_COLORS[typedRole],
              })}
            </div>
          );
        })}

        {/* Current user */}
        <div className="border-r border-b  border-green3">
          {renderUserTagDetails({
            icon: reactIcons.user2,
            username: summary?.username ?? '--',
            userType: summary?.role?.name || 'USER',
            code,
            bg,
          })}
        </div>
      </div>

      {/* Profile */}
      <h4 className="font-medium text-base sm:text-lg py-4 sm:py-5">Profile</h4>

      <div className="border-y border-green3 text-xs sm:text-sm font-semibold flex flex-col lg:flex-row w-full">
        {/* Left Section */}
        <div className="flex lg:flex-col justify-between lg:w-1/3 p-3 gap-3">
          <h4>About {summary?.role?.name}</h4>

          {summary?.roleId === userId && (
            <h4 className="lg:border-t border-green3 lg:py-5">Contact Detail</h4>
          )}
        </div>

        {/* Divider */}
        <div className="hidden lg:block bg-green w-px"></div>

        {/* Right Section */}
        <div className="w-full flex flex-col justify-between">
          {/* Profile Fields */}
          <div className="space-y-3 p-2 sm:p-3">
            {visibleFields?.map((field) => (
              <div
                key={field.id}
                className="flex flex-col md:flex-row md:items-center gap-2 md:gap-3"
              >
                <label className="font-medium md:w-40 flex-shrink-0 px-2 sm:px-5 text-xs sm:text-sm">
                  {field.label}
                </label>

                <div className="w-full px-3 sm:px-4 py-2.5 sm:py-3 bg-green/10 border border-green rounded-xl break-words">
                  {field.value}
                </div>
              </div>
            ))}

            {/* Commission */}
            <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-3">
              <label className="font-medium md:w-40 flex-shrink-0 px-2 sm:px-5 text-xs sm:text-sm">
                Commission (%)
              </label>

              <div className="w-full px-3 sm:px-4 py-2 bg-green/10 border border-green rounded-xl flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
                {isEditingCommission ? (
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step="any"
                    autoFocus
                    value={commissionInput}
                    onChange={(e) => setCommissionInput(e.target.value)}
                    onWheel={(e) => e.currentTarget.blur()}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') saveCommission();
                      if (e.key === 'Escape') setIsEditingCommission(false);
                    }}
                    className="no-spinner w-full sm:max-w-[160px] rounded-lg border border-green bg-white px-3 py-1.5 outline-none focus:ring-1 focus:ring-green"
                  />
                ) : (
                  <span className="py-0.5">{summary?.parentCommision ?? 0}</span>
                )}

                {canEditCommission &&
                  (isEditingCommission ? (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={saveCommission}
                        disabled={isUpdatingCommission}
                        className="bg-green px-3 py-2 rounded-lg text-white text-xs sm:text-sm flex items-center gap-1 disabled:opacity-60"
                      >
                        <Check className="w-4 h-4" />
                        {isUpdatingCommission ? 'Saving...' : 'Save'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsEditingCommission(false)}
                        disabled={isUpdatingCommission}
                        className="border border-green px-3 py-2 rounded-lg text-xs sm:text-sm"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={startEditCommission}
                      className="bg-green px-3 py-2 rounded-lg text-white text-xs sm:text-sm flex items-center justify-center gap-1 w-full sm:w-auto"
                    >
                      <Pencil className="w-4 h-4" />
                      Edit Commission
                    </button>
                  ))}
              </div>
            </div>

            {/* Password */}
            <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-3">
              <label className="font-medium md:w-40 flex-shrink-0 px-2 sm:px-5 text-xs sm:text-sm">
                Password
              </label>

              <div
                onClick={() => {
                  // if (upline) {
                  setActiveModal('password-change');

                  setSelectedUser({
                    id: memberid ?? '',
                    username: summary?.username ?? '',
                  });
                  // }
                }}
                className="w-full px-3 sm:px-4 py-2.5 sm:py-3 bg-green/10 border border-green rounded-xl hover:bg-green/25 transition-colors duration-200 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3"
              >
                <div className="flex items-center gap-2">
                  <Lock className="w-4 h-4" />
                  <span className="underline">******</span>
                </div>

                {/* {upline && ( */}
                <button className="bg-green px-3 py-2 rounded-lg text-white text-xs sm:text-sm w-full sm:w-auto">
                  Change Password
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Modal
        open={!!activeModal}
        onOpenChange={closeModal}
        title={`Password Change: ${selectedUser?.username}`}
        closeBtn={<X />}
      >
        {activeModal === 'password-change' && (
          <ChangePassword selectedUser={selectedUser} onCancel={closeModal} />
        )}
      </Modal>
    </div>
  );
};

export default AccountSummary;
