import { RootState } from '@/store';
import { useGetDWRequestQuery, useUpdateRequestStatusMutation } from '@/store/api/bankerApi';
import {
  ApproveRejectModalData,
  BankerRequestItem,
  ModalErrors,
  RequestParams,
  SelectedRequest,
} from '@/types';
import { getErrorMessage, showToastMessage } from '@/utils';
import { skipToken } from '@reduxjs/toolkit/query';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { useDebounce } from '../useDebounce';
import { useRoleCheck } from '../useRoleCheck';
import { useLocalStorage } from '../useLocalStorage';
import { useExportDepositWithdrawRequestMutation } from '@/store/api/ExportApi';
import { DW_AUTO_REFRESH_STORAGE_KEY } from '@/utils/storageKeys';

export const useDWRequest = (banker: boolean, id?: string, detail?: string) => {
  const imagekit = import.meta.env.VITE_IMAGEKIT_URL;
  const { isOwner, isRoleUser } = useRoleCheck();
  const navigate = useNavigate();
  const { type, mode } = useParams();
  const [dwError, setdwError] = useState(null);
  const user = useSelector((state: RootState) => state.user);
  const role = user.data?.role.name;

  const activeMode = mode || 'Credit';
  // Old crypto links open the UPI tab
  const activeType = type && type !== 'crypto' ? type : 'qr';
  const [exportDepositWithdrawRequest] = useExportDepositWithdrawRequestMutation();
  /* -------------------- STATE -------------------- */

  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [rotating, setRotating] = useState(false);
  const [activePaymentType, setActivePaymentType] = useState<string | null>(null);

  const [selectedRange, setSelectedRange] = useState<any>({
    from: undefined,
    to: undefined,
  });
  const [appliedRange, setAppliedRange] = useState<any>(undefined);
  const [status, setStatus] = useState('All');
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedRequest, setSelectedRequest] = useState<SelectedRequest | null>(null);
  const [actionType, setActionType] = useState<'Approved' | 'Rejected' | null>(null);
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [modalData, setModalData] = useState<ApproveRejectModalData>({
    remark: '',
    transectionCode: '',
  });
  const [errors, setErrors] = useState<ModalErrors>({});
  const AUTO_REFRESH_INTERVAL = 30;
  const [autoRefresh, setAutoRefresh] = useLocalStorage<boolean>(DW_AUTO_REFRESH_STORAGE_KEY, true);
  const [secondsUntilRefresh, setSecondsUntilRefresh] = useState(AUTO_REFRESH_INTERVAL);
  /* -------------------- HELPERS -------------------- */
  const resetPage = useCallback(() => {
    setCurrentPage(1);
  }, []);
  const resetFilters = useCallback(() => {
    setCurrentPage(1);
    setStatus('All');
    setAppliedRange(undefined);
    setSelectedRange({ from: undefined, to: undefined });
    setSearch('');
  }, []);
  const closeModal = useCallback(() => {
    setActiveModal(null);
    setdwError(null);
    setModalData({ remark: '', transectionCode: '' });
    setErrors({});
  }, []);

  const debouncedSearch = useDebounce(search, 500);

  /* -------------------- PARAMS (MEMOIZED) -------------------- */

  const params: RequestParams = useMemo(() => {
    const p: RequestParams = {
      search: debouncedSearch,
      status: status === 'All' ? '' : status,
      fromDate: appliedRange?.from?.toISOString(),
      toDate: appliedRange?.to?.toISOString(),
      type: activeMode,
      page: currentPage,
      limit: pageSize,
      paymentMode: activePaymentType,
    };
    if (activeType === 'qr') p.isUpi = true;
    // if (activeType === 'crypto') p.isCrypto = true;
    if (activeType === 'banks') p.isBank = true;

    // if (role === 'OWNER') p.isAdmin = true;
    if (isOwner && id) p.bankerId = id;

    return p;
  }, [
    debouncedSearch,
    status,
    appliedRange,
    activeMode,
    currentPage,
    pageSize,
    activeType,
    activePaymentType,
    isOwner,
    id,
  ]);

  // const { data, isLoading, isFetching, refetch } = useGetDWRequestQuery(
  //   isOwner || isRoleUser ? params : skipToken
  // );
  const { data, isLoading, isFetching, refetch } = useGetDWRequestQuery(params, {
    pollingInterval: autoRefresh ? AUTO_REFRESH_INTERVAL * 1000 : 0,
    refetchOnMountOrArgChange: true,
  });

  /* -------------------- PENDING COUNTS (bank / upi / crypto) -------------------- */
  const pendingCountParams = useMemo(() => {
    const p: Pick<RequestParams, 'status' | 'type' | 'page' | 'limit'> & {
      bankerId?: string;
    } = {
      status: 'Pending',
      type: activeMode,
      page: 1,
      limit: 1,
    };
    if (isOwner && id) p.bankerId = id;
    return p;
  }, [activeMode, isOwner, id]);

  const { data: bankPendingData } = useGetDWRequestQuery(
    { ...pendingCountParams, isBank: true },
    {
      pollingInterval: autoRefresh ? AUTO_REFRESH_INTERVAL * 1000 : 0,
      refetchOnMountOrArgChange: true,
    }
  );
  const { data: upiPendingData } = useGetDWRequestQuery(
    { ...pendingCountParams, isUpi: true },
    {
      pollingInterval: autoRefresh ? AUTO_REFRESH_INTERVAL * 1000 : 0,
      refetchOnMountOrArgChange: true,
    }
  );
  // Crypto disabled - only the UPI and Bank flows are used
  // const { data: cryptoPendingData } = useGetDWRequestQuery(
  //   { ...pendingCountParams, isCrypto: true },
  //   {
  //     pollingInterval: autoRefresh ? AUTO_REFRESH_INTERVAL * 1000 : 0,
  //     refetchOnMountOrArgChange: true,
  //   }
  // );

  const pendingCounts = useMemo(
    () => ({
      banks: Number(bankPendingData?.pagination?.totalItems ?? 0),
      qr: Number(upiPendingData?.pagination?.totalItems ?? 0),
      // crypto: Number(cryptoPendingData?.pagination?.totalItems ?? 0),
    }),
    [bankPendingData, upiPendingData]
  );

  useEffect(() => {
    if (!autoRefresh) {
      setSecondsUntilRefresh(AUTO_REFRESH_INTERVAL);
      return;
    }
    const interval = setInterval(() => {
      setSecondsUntilRefresh((prev) => (prev <= 1 ? AUTO_REFRESH_INTERVAL : prev - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [autoRefresh]);

  useEffect(() => {
    if (autoRefresh && !isFetching) {
      setSecondsUntilRefresh(AUTO_REFRESH_INTERVAL);
    }
  }, [isFetching, autoRefresh]);

  const requests: BankerRequestItem[] = useMemo(() => data?.data ?? [], [data]);

  const totalItems = useMemo(() => Number(data?.pagination?.totalItems ?? 0), [data]);

  const [updateRequestStatus, { isLoading: isUpdaing }] = useUpdateRequestStatusMutation();

  const handleRefresh = useCallback(() => {
    if (!isOwner && !isRoleUser) return;
    setRotating(true);
    setTimeout(() => {
      refetch().finally(() => setRotating(false));
    }, 500);
  }, [refetch, isOwner, isRoleUser]);

  const handleDWChange = useCallback(
    (newMode: string) => {
      resetPage();
      resetFilters();
      setActivePaymentType(null);

      if (banker) {
        navigate(`/requests/${newMode}/${activeType}`);
      } else {
        navigate(`/bankers/${id}/${detail}/${newMode}/${activeType}`);
      }
    },
    [banker, activeType, id, detail, navigate, resetPage]
  );

  const handleTypeChange = useCallback(
    (newType: string) => {
      resetPage();
      resetFilters();
      if (banker) {
        navigate(`/requests/${activeMode}/${newType}`);
      } else {
        navigate(`/bankers/${id}/${detail}/${activeMode}/${newType}`);
      }
    },
    [banker, activeMode, id, detail, navigate, resetPage]
  );

  const handleRequests = useCallback(
    async (id: string, status: 'Approved' | 'Rejected') => {
      const newErrors: ModalErrors = {};

      if (status === 'Rejected' && (!modalData.remark || !modalData.remark.trim())) {
        newErrors.remark = 'Remark is required for rejected requests';
      }

      // if (!modalData.transectionCode || !modalData.transectionCode.trim()) {
      //   newErrors.transectionCode = 'Transaction password is required';
      // } else if (!/^\d{5}$/.test(modalData.transectionCode)) {
      //   newErrors.transectionCode = 'Transaction password must be exactly 5 digits';
      // }
      // ❌ Stop if any validation errors exist
      if (Object.keys(newErrors).length > 0) {
        setErrors(newErrors);
        return;
      }
      setErrors({});
      try {
        await updateRequestStatus({
          id,
          status,
          remark: modalData.remark || '',
          // transactionCode: modalData.transectionCode,
        }).unwrap();

        showToastMessage('success', `Request ${status}`);
        closeModal();
        setSelectedRequest(null);
        setActionType(null);
        setModalData({ remark: '', transectionCode: '' });
      } catch (err) {
        setdwError(getErrorMessage(err));
        showToastMessage('error', getErrorMessage(err));
      }
    },
    [updateRequestStatus, modalData, closeModal]
  );
  const handleExport = async (type: string) => {
    if (!requests || requests.length === 0) {
      return showToastMessage('error', 'No Data To Export');
    }
    try {
      const userTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

      const payload: any = {
        timezone: userTimezone,
        exportFormat: type,
        search: debouncedSearch,
        status: status === 'All' ? '' : status,
        fromDate: appliedRange?.from?.toISOString(),
        toDate: appliedRange?.to?.toISOString(),
        type: activeMode,
        paymentMode: activePaymentType,
        isUpi: activeType === 'qr' ? true : false,
        isBank: activeType === 'banks' ? true : false,
        // isCrypto: activeType === 'crypto' ? true : false,
        isAdmin: isOwner ? true : false,
      };
      // if (activeType === 'upi') {
      //   payload.isUpi = true;
      // }
      // if (activeType === 'bank') {
      //   payload.isBank = true;
      // }
      const result = await exportDepositWithdrawRequest(payload).unwrap();

      if (result.success) {
        showToastMessage('success', 'File Export Successfully');
      } else {
        showToastMessage('error', result.message || 'Failed To Export');
      }
    } catch (err) {
      showToastMessage('error', 'Export failed');
    }
  };

  return {
    imagekit,
    role,
    activeMode,
    activeType,

    previewImage,
    setPreviewImage,

    rotating,
    handleRefresh,
    autoRefresh,
    setAutoRefresh,
    secondsUntilRefresh,
    activePaymentType,
    setActivePaymentType,

    selectedRange,
    setSelectedRange,
    setAppliedRange,

    search,
    setSearch,

    status,
    setStatus,

    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,

    requests,
    totalItems,
    isLoading,
    isFetching,
    pendingCounts,

    selectedRequest,
    setSelectedRequest,
    actionType,
    setActionType,

    activeModal,
    setActiveModal,
    closeModal,

    modalData,
    setModalData,
    errors,

    handleDWChange,
    handleTypeChange,
    handleRequests,
    resetPage,
    mode,
    dwError,
    handleExport,
    isUpdaing,
  };
};
