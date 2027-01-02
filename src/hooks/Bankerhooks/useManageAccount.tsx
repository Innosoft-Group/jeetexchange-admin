import { useState, useMemo, useCallback, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  useActiveInactiveAccountsMutation,
  useActiveInactiveBankAccountsMutation,
  // useActiveInactiveCryptoMutation,
  useActiveInactiveUpiMutation,
  useDeleteAccountMutation,
  useDeleteBankAccountMutation,
  // useDeleteCryptoMutation,
  useDeleteUpiMutation,
  useGetBankAccountsQuery,
  // useGetCryptoAccountsQuery,
  useGetUpiAccountQuery,
} from '@/store/api/bankerApi';
import { showToastMessage, getErrorMessage } from '@/utils';

export const useManageAccount = () => {
  const [rotating, setRotating] = useState(false);
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string>('');
  const [qrPreview, setQrPreview] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const closeModal = useCallback(() => setActiveModal(null), []);

  const { type } = useParams();
  const navigate = useNavigate();
  // Old crypto links open the UPI tab
  const activeType = type && type !== 'crypto' ? type : 'qr';

  const handleTypeChange = useCallback(
    (newType: string) => {
      navigate(`/manage-account/${newType}`);
    },
    [navigate]
  );

  // Crypto disabled - only the UPI and Bank flows are used
  // const {
  //   data: cryptoData,
  //   isLoading: cryptoLoading,
  //   refetch: refetchcrypto,
  // } = useGetCryptoAccountsQuery({ page: currentPage, limit: pageSize });

  const {
    data: upiData,
    isLoading: upiLoading,
    isFetching: upiFetching,
    refetch: refetchUpi,
  } = useGetUpiAccountQuery({ page: currentPage, limit: pageSize });

  const {
    data: bankData,
    isLoading: bankLoading,
    isFetching: bankFetching,
    refetch: refetchBank,
  } = useGetBankAccountsQuery({ page: currentPage, limit: pageSize });
  const handleRefresh = useCallback(() => {
    setRotating(true);
    setTimeout(() => {
      // if (type === 'crypto') {
      //   refetchcrypto().finally(() => setRotating(false));
      // } else
      if (activeType === 'banks') {
        refetchBank().finally(() => setRotating(false));
      } else {
        refetchUpi().finally(() => setRotating(false));
      }
    }, 500);
  }, [refetchBank, refetchUpi, activeType]);

  const UpiAccounts = upiData?.upi || [];
  const bankAccounts = bankData?.banks || [];
  // const cryptoAccounts = cryptoData?.wallets || [];

  const accountsToShow = useMemo(() => {
    if (activeType === 'banks') return bankAccounts;
    return UpiAccounts;
    // return cryptoAccounts;
  }, [activeType, bankAccounts, UpiAccounts]);

  const activePagination = activeType === 'banks' ? bankData?.pagination : upiData?.pagination;
  // : cryptoData?.pagination

  const totalItems = activePagination?.totalItems ?? 0;
  const totalPage = activePagination?.totalPage;

  useEffect(() => {
    setCurrentPage(1);
  }, [activeType]);

  useEffect(() => {
    if (totalPage && currentPage > totalPage) setCurrentPage(totalPage);
  }, [totalPage, currentPage]);

  // Mutations
  const [deleteAccount, { isLoading: idDeleting }] = useDeleteAccountMutation();
  // const [deleteCrypto, { isLoading: idDeletingc }] = useDeleteCryptoMutation();
  const [deleteBank, { isLoading: idDeletinga }] = useDeleteBankAccountMutation();
  const [deleteUpi] = useDeleteUpiMutation();

  const deletLoading = idDeleting || idDeletinga;
  // const [activeInactiveCrypto] = useActiveInactiveCryptoMutation();
  const [activeInactiveBankAccounts] = useActiveInactiveBankAccountsMutation();
  const [activeInactiveUpi] = useActiveInactiveUpiMutation();

  const handleConfirmDelete = useCallback(
    async (id: string) => {
      try {
        // if (type === 'crypto') {
        //   await deleteCrypto(id).unwrap();
        // } else
        if (activeType === 'qr') {
          await deleteUpi(id).unwrap();
        } else if (type === 'banks') {
          await deleteBank(id).unwrap();
        } else {
          await deleteAccount(id).unwrap();
        }
        showToastMessage('success', 'Account deleted');
        closeModal();
      } catch (error) {
        showToastMessage('error', getErrorMessage(error));
      }
    },
    [deleteAccount, deleteUpi, deleteBank, activeType, type, closeModal]
  );

  const handleActiveInactive = useCallback(
    async (id: string) => {
      try {
        // if (type === 'crypto') {
        //   await activeInactiveCrypto(id).unwrap();
        // } else
        if (type === 'banks') {
          await activeInactiveBankAccounts(id).unwrap();
        } else {
          await activeInactiveUpi(id).unwrap();
        }
        showToastMessage('success', 'Account Status Updated!');
      } catch (error) {
        showToastMessage('error', getErrorMessage(error));
      }
    },
    [activeInactiveBankAccounts, activeInactiveUpi, type]
  );

  return {
    rotating,
    setRotating,
    activeModal,
    setActiveModal,
    deleteId,
    setDeleteId,
    qrPreview,
    setQrPreview,
    closeModal,
    activeType,
    handleTypeChange,
    accountsToShow,

    handleRefresh,
    handleConfirmDelete,
    handleActiveInactive,
    deletLoading,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    totalItems,
  };
};
