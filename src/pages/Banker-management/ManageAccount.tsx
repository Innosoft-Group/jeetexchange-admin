import Header from '@/components/common/Header';
import { Modal } from '@/components/common/Modal';
import { Tabs } from '@/components/ui/tab';
import { BankAccount, PaymentAccount, Upi } from '@/types';
import { tabList } from '@/utils/constent';
import { ColumnDef } from '@tanstack/react-table';
import { Trash, X } from 'lucide-react';
import AddWallet from './Modal/AddWallet';
import AddBank from './Modal/AddBank';
// import AddCrypto from './Modal/AddCrypto';
import DeleteModal from './Modal/DeleteModal';

// import TooltipTruncate from '@/components/TooltipTruncate';
import { useManageAccount } from '@/hooks/Bankerhooks/useManageAccount';
import { useMemo } from 'react';
// import { formatNumberWithCommas } from '@/utils';
import ResponsiveDataTable from '@/components/mobileCards/ResponsiveDataTable';
import AddQR from './Modal/AddQR';
import { usePermissions } from '@/context/PermissionContext';
import Pagination from '@/components/common/Pagination';

const ManageAccount = () => {
  const {
    rotating,
    activeModal,
    setActiveModal,
    deleteId,
    qrPreview,
    setQrPreview,
    closeModal,
    activeType,
    handleTypeChange,
    accountsToShow,
    handleRefresh,
    handleConfirmDelete,
    handleActiveInactive,
    setDeleteId,
    deletLoading,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    totalItems,
  } = useManageAccount();
  const { hasModuleAccess } = usePermissions();

  const canUpdate = hasModuleAccess('BankingManagement', 'update');
  const canDelete = hasModuleAccess('BankingManagement', 'delete');
  const canCreate = hasModuleAccess('BankingManagement', 'create');

  const QrColumn = useMemo<ColumnDef<Upi>[]>(
    () => [
      {
        accessorKey: 'sno',
        header: 'S. No.',
        meta: { align: 'center' },
        cell: ({ row }) => (
          <span className="flex-center">{(currentPage - 1) * pageSize + row.index + 1}</span>
        ),
      },

      {
        accessorKey: 'qr',
        header: 'QR',
        meta: { align: 'center' },
        cell: ({ row }) => {
          const imageUrl = row.original.qrCode;
          return (
            <div className="flex-center">
              {imageUrl ? (
                <img
                  onClick={() => {
                    imageUrl && setQrPreview(imageUrl);
                    setActiveModal('qrPreivew');
                  }}
                  src="/images/Banker/check.png"
                  className="w-5 h-5 cursor-pointer"
                  alt="screenshot"
                />
              ) : (
                <img src="/images/Banker/screenshot1.svg" className="w-5 h-5" alt="screenshot" />
              )}
            </div>
          );
        },
      },

      {
        accessorKey: 'upi',
        header: 'UPI Id',
        cell: ({ row }) => {
          return <span className=" rounded-full">{row.original.upiId}</span>;
        },
      },
      {
        accessorKey: 'type',
        header: 'Type',
        cell: ({ row }) => {
          return <span>{row.original.type}</span>;
        },
      },
      {
        accessorKey: 'min',
        header: 'Min Amount',
        meta: { align: 'center' },
        cell: ({ row }) => (
          <span className="  py-1 rounded-full flex-center ">{row.original.minAmount}</span>
        ),
      },
      {
        accessorKey: 'max',
        header: 'Max Amount',
        meta: { align: 'center' },
        cell: ({ row }) => (
          <span className="  py-1 rounded-full flex-center">{row.original.maxAmount}</span>
        ),
      },

      {
        accessorKey: 'isDefault',
        header: 'Default',
        cell: ({ row }) => {
          const isActive = row.original.status === 'Active';
          return (
            <div className="">
              <input
                type="checkbox"
                checked={isActive}
                disabled={!canUpdate}
                onChange={(e) => {
                  handleActiveInactive(row.original.id);
                }}
                className="w-5 h-5 appearance-none border border-black/50 rounded cursor-pointer checked:bg-green2 checked:border-green-600 focus:ring-2 focus:ring-green2 focus:outline-none transition-all relative
        checked:after:content-['✓'] checked:after:text-white checked:after:text-sm checked:after:absolute checked:after:left-1/2 checked:after:top-1/2 checked:after:-translate-x-1/2 checked:after:-translate-y-1/2 checked:after:font-bold disabled:cursor-not-allowed disabled:opacity-50"
              />
            </div>
          );
        },
      },

      {
        id: 'actions',
        header: 'Actions',
        cell: ({ row }) => (
          <button
            disabled={!canDelete}
            onClick={() => {
              setDeleteId(row.original.id);
              setActiveModal('deleteModal');
            }}
            className="text-red-600  rounded-full p-1  cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Trash size={16} />
          </button>
        ),
      },
    ],
    [handleActiveInactive, setDeleteId, setActiveModal, setQrPreview, currentPage, pageSize]
  );
  const bankColumns = useMemo<ColumnDef<BankAccount>[]>(
    () => [
      {
        accessorKey: 'sno',
        header: 'S. No.',
        meta: { align: 'center' },
        cell: ({ row }) => (
          <span className="flex-center">{(currentPage - 1) * pageSize + row.index + 1}</span>
        ),
      },

      {
        accessorKey: 'bankname',
        header: 'Bank Name',
        cell: ({ row }) => {
          return <div className="">{row.original.bankName}</div>;
        },
      },

      {
        accessorKey: 'accountholder',
        header: 'Account Holder',
        cell: ({ row }) => {
          return <div className="">{row.original.accountHolder}</div>;
        },
      },
      {
        accessorKey: 'accountNumber',
        header: 'Account Number',
        cell: ({ row }) => {
          return <div className="">{row.original.accountNumber}</div>;
        },
      },
      {
        accessorKey: 'ifsc',
        header: 'IFSC Code',
        cell: ({ row }) => {
          return <div className="">{row.original.ifsc}</div>;
        },
      },
      {
        accessorKey: 'accountType',
        header: 'Account Type',
        cell: ({ row }) => {
          return <div className="">{row.original.accountType}</div>;
        },
      },

      {
        accessorKey: 'min',
        header: 'Min Amount',
        meta: { align: 'center' },
        cell: ({ row }) => (
          <span className="  py-1 rounded-full flex-center ">{row.original.minDepositAmount}</span>
        ),
      },
      {
        accessorKey: 'max',
        header: 'Max Amount',
        meta: { align: 'center' },
        cell: ({ row }) => (
          <span className="  py-1 rounded-full flex-center">{row.original.maxDepositAmount}</span>
        ),
      },
      {
        accessorKey: 'type',
        header: 'Type',
        cell: ({ row }) => {
          return <span>{row.original.selectType}</span>;
        },
      },

      {
        accessorKey: 'isDefault',
        header: 'Default',
        cell: ({ row }) => {
          const isActive = row.original.status === 'Active';
          return (
            <div className="">
              <input
                type="checkbox"
                disabled={!canUpdate}
                checked={isActive}
                onChange={(e) => {
                  handleActiveInactive(row.original.id);
                }}
                className="w-5 h-5 appearance-none border border-black/50 rounded cursor-pointer checked:bg-green2 checked:border-green-600 focus:ring-2 focus:ring-green2 focus:outline-none transition-all relative
        checked:after:content-['✓'] checked:after:text-white checked:after:text-sm checked:after:absolute checked:after:left-1/2 checked:after:top-1/2 checked:after:-translate-x-1/2 checked:after:-translate-y-1/2 checked:after:font-bold disabled:cursor-not-allowed disabled:opacity-50"
              />
            </div>
          );
        },
      },

      {
        id: 'actions',
        header: 'Actions',
        cell: ({ row }) => (
          <button
            disabled={!canDelete}
            onClick={() => {
              setDeleteId(row.original.id);
              setActiveModal('deleteModal');
            }}
            className="text-red-600  rounded-full p-1  cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Trash size={16} />
          </button>
        ),
      },
    ],
    [handleActiveInactive, setDeleteId, setActiveModal, currentPage, pageSize]
  );
  // Crypto disabled - only the UPI and Bank flows are used
  // const cryptoColumn = useMemo<ColumnDef<CryptoAccount>[]>(
  //   () => [
  //     {
  //       accessorKey: 'sno',
  //       header: 'S. No.',
  //       meta: { align: 'center' },
  //       cell: ({ row }) => (
  //         <span className="flex-center">{(currentPage - 1) * pageSize + row.index + 1}</span>
  //       ),
  //     },

  //     {
  //       accessorKey: 'userName',
  //       header: 'Wallet Address',
  //       cell: ({ row }) => {
  //         const wallet = row.original.walletAddress;
  //         return (
  //           <TooltipTruncate
  //             text={wallet}
  //             maxLength={30}
  //             id={`notif-body-${row.original.id}`}
  //             className=""
  //             copybtn={true}
  //           />
  //         );
  //       },
  //     },

  //     {
  //       accessorKey: 'qr',
  //       header: 'QR',
  //       cell: ({ row }) => {
  //         const qrImage = row.original.qrImage;
  //         return (
  //           <img
  //             src={qrImage}
  //             alt="qr"
  //             className="w-10 h-10 cursor-pointer"
  //             onClick={() => {
  //               setQrPreview(qrImage);
  //               setActiveModal('qrPreivew');
  //             }}
  //           />
  //         );
  //       },
  //     },

  //     {
  //       accessorKey: 'chain',
  //       header: 'Chain',
  //       cell: ({ row }) => {
  //         const chain = row.original;
  //         return (
  //           <span className=" font-semibold  py-1 rounded-full">
  //             {`${chain.chain} ${chain?.network?.nativeCoinSymbol}`}
  //           </span>
  //         );
  //       },
  //     },
  //     {
  //       accessorKey: 'minDepositAmount',
  //       header: 'Min',
  //       meta: { align: 'center' },
  //       cell: ({ row }) => (
  //         <span className=" font-semibold  py-1 rounded-full flex-center">
  //           {formatNumberWithCommas(row?.original?.minDepositAmount) ?? '-'}
  //         </span>
  //       ),
  //     },
  //     {
  //       accessorKey: 'maxDepositAmount',
  //       header: 'Max',
  //       meta: { align: 'center' },
  //       cell: ({ row }) => (
  //         <span className=" font-semibold  py-1 rounded-full flex-center">
  //           {formatNumberWithCommas(row?.original?.maxDepositAmount) ?? '-'}
  //         </span>
  //       ),
  //     },
  //     {
  //       accessorKey: 'isDefault',
  //       header: 'Default',
  //       cell: ({ row }) => {
  //         const isActive = row.original.status === 'Active';
  //         return (
  //           <div className="">
  //             <input
  //               type="checkbox"
  //               disabled={!canUpdate}
  //               checked={isActive}
  //               onChange={() => {
  //                 handleActiveInactive(row.original.id);
  //               }}
  //               className="w-5 h-5 appearance-none border border-black/50 rounded cursor-pointer checked:bg-green2 checked:border-green-600 focus:ring-2 focus:ring-green2 focus:outline-none transition-all relative
  //       checked:after:content-['✓'] checked:after:text-white checked:after:text-sm checked:after:absolute checked:after:left-1/2 checked:after:top-1/2 checked:after:-translate-x-1/2 checked:after:-translate-y-1/2 checked:after:font-bold disabled:cursor-not-allowed disabled:opacity-50"
  //             />
  //           </div>
  //         );
  //       },
  //     },

  //     {
  //       id: 'actions',
  //       header: 'Actions',
  //       cell: ({ row }) => (
  //         <button
  //           disabled={!canDelete}
  //           onClick={() => {
  //             setDeleteId(row.original.id);
  //             setActiveModal('deleteModal');
  //           }}
  //           className="text-red-600 border border-red-300 rounded-full p-1  cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
  //         >
  //           <Trash size={20} />{' '}
  //         </button>
  //       ),
  //     },
  //   ],
  //   [handleActiveInactive, setDeleteId, setActiveModal, setQrPreview, currentPage, pageSize]
  // );

  const ColumnsToShow = activeType === 'banks' ? bankColumns : QrColumn;
  // : cryptoColumn
  const pinnedKeys =
    activeType === 'banks'
      ? ['userName', 'number', 'accounttype', 'screenshot', 'totalpl', 'status']
      : activeType === 'eWallet'
        ? ['userName', 'number', 'accounttype', 'screenshot', 'totalpl', 'status']
        : ['userName', 'number', 'accounttype', 'screenshot', 'totalpl', 'status'];

  return (
    <div className="padding">
      <Header
        title="Manage Accounts"
        onRefresh={handleRefresh}
        isRefreshing={rotating}
        showButton={canCreate}
        buttonLabel="+ Add Account"
        onButtonClick={() => setActiveModal(activeType)}
      />
      <Tabs
        tabs={tabList}
        activeTab={activeType}
        onTabChange={handleTypeChange}
        className="flex gap-2.5 bg-green/25 rounded-xl p-1 w-fit my-3"
        ActivetabClassName="bg-light-green rounded-lg"
        showIcons={true}
      />

      {/* <DataTable
        data={accountsToShow}
        columns={ColumnsToShow as ColumnDef<(typeof accountsToShow)[number]>[]}
        variant="secondary"
        isLoading={activeType === 'crypto' ? cryptoLoading : walletBankLoading}
      /> */}
      <ResponsiveDataTable
        data={accountsToShow ?? []}
        columns={ColumnsToShow as ColumnDef<(typeof accountsToShow)[number]>[]}
        pinnedKeys={pinnedKeys}
        actionKeys={['actions']}
        isLoading={false}
        // pageSize={pageSize}
        total
        // totals={totals}
      />
      <div className="py-8">
        <Pagination
          currentPage={currentPage}
          totalItems={totalItems}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setCurrentPage(1);
          }}
          pageSizeOptions={[10, 25, 50, 100]}
        />
      </div>
      {activeModal && (
        <Modal
          open={!!activeModal}
          onOpenChange={closeModal}
          title={
            activeModal === 'qr' ? 'Add QR' : activeModal === 'banks' ? 'Add Bank Account' : ''
            // : activeModal === 'crypto' ? 'Add Crypto Account'
          }
          closeBtn={<X />}
        >
          {activeModal === 'qr' && <AddQR onCancel={closeModal} />}
          {activeModal === 'banks' && <AddBank onCancel={closeModal} />}
          {/* {activeModal === 'crypto' && <AddCrypto onCancel={closeModal} />} */}
          {activeModal === 'deleteModal' && (
            <DeleteModal
              onCancel={closeModal}
              deleteId={deleteId}
              onConfirm={handleConfirmDelete}
              subText=""
              isDeleating={deletLoading}
            />
          )}
          {activeModal === 'qrPreivew' && qrPreview && (
            <img src={qrPreview} alt="qr" className="h-[300px] mx-auto" />
          )}
        </Modal>
      )}
    </div>
  );
};

export default ManageAccount;
