import { DateRangePicker } from '@/components/common/DateRangePicker';
import Dropdown from '@/components/common/Dropdown';
import Header from '@/components/common/Header';
import { Tabs } from '@/components/ui/tab';
import { TabsWithCount } from '@/components/common/TabsWithCount';
import { dwTabs, paymentTabs, tabList } from '@/utils/constent';
import React, { useMemo } from 'react';
import Pagination from '@/components/common/Pagination';
import { BankerRequestItem } from '@/types';
import moment from 'moment';
import { ColumnDef } from '@tanstack/react-table';
import { ArrowLeftRight, Eye, MessageSquare, X } from 'lucide-react';
import { Modal } from '@/components/common/Modal';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import ApproveRejectedModal from './Modal/ApproveModal';
// import TooltipTruncate from '@/components/TooltipTruncate';
import { useDWRequest } from '@/hooks/Bankerhooks/useDwRequest';
import { formatNumberWithCommas } from '@/utils';
import ResponsiveDataTable from '@/components/mobileCards/ResponsiveDataTable';
import { ImageLightbox } from '@/components/common/Imagelightbox';
import { Link } from 'react-router-dom';
import { usePermissions } from '@/context/PermissionContext';

interface DWRequestProps {
  id?: string | undefined;
  banker?: boolean;
  detail?: string | undefined;
}

const DWRequest: React.FC<DWRequestProps> = ({ banker = true, id, detail }) => {
  const {
    role,
    imagekit,
    activeMode,
    activeType,
    mode,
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
    dwError,
    handleExport,
    isUpdaing,
  } = useDWRequest(banker, id, detail);

  const { hasModuleAccess } = usePermissions();
  const canDownloadReports = hasModuleAccess('BankingManagement', 'download');
  const canUpdate = hasModuleAccess('BankingManagement', 'update');

  // Crypto disabled - only the UPI and Bank flows are used
  // const cryptoRequests: ColumnDef<BankerRequestItem>[] = useMemo(
  //   () => [
  //     {
  //       accessorKey: 'sno',
  //       header: 'S. No.',
  //       meta: { align: 'center' },
  //       cell: ({ row }) => (
  //         <span className="flex-center">{(currentPage - 1) * pageSize + row.index + 1}</span>
  //       ),
  //     },
  //     // {
  //     //   accessorKey: 'bankerName',
  //     //   header: 'Banker Name',
  //     //   cell: ({ row }) => <span className="">{row.original.bankerUser?.username || '—'}</span>,
  //     // },
  //     {
  //       accessorKey: 'username',
  //       header: 'User Name',
  //       cell: ({ row }) => (
  //         <div className="flex items-center gap-2 ">
  //           <div className="h-7 w-7 bg-brown text-white flex items-center justify-center rounded-lg font-medium">
  //             PL
  //           </div>
  //           <span className=" text-blue">{row.original.user.username}</span>
  //         </div>
  //       ),
  //     },

  //     {
  //       accessorKey: 'walletAddress',
  //       header: 'Wallet Address',
  //       cell: ({ row }) => (
  //         <span className=" text-dark-gray">
  //           <TooltipTruncate
  //             text={row?.original?.crypto?.walletAddress}
  //             maxLength={30}
  //             id={`notif-body-${row.original.crypto?.walletAddress}`}
  //             className=""
  //             copybtn={true}
  //           />
  //         </span>
  //       ),
  //     },
  //     {
  //       accessorKey: 'amount',
  //       header: 'Amount',
  //       meta: { align: 'center' },
  //       cell: ({ row }) => {
  //         const convertTaka = row.original.amount * Number(row.original.conversionRate);
  //         return (
  //           <span className=" font-medium sm:flex-center flex items-center  gap-1">
  //             {`${formatNumberWithCommas(row.original.amount)} USDT`}
  //             <ArrowLeftRight size={14} />
  //             {formatNumberWithCommas(convertTaka)}
  //           </span>
  //         );
  //       },
  //     },
  //     ...(activeMode !== 'Debit'
  //       ? [
  //           {
  //             accessorKey: 'screenshot',
  //             header: 'Screenshot',
  //             meta: { align: 'center' },
  //             cell: ({ row }) => {
  //               const imageUrl = row.original.image;

  //               return (
  //                 <div className="flex-center">
  //                   {imageUrl ? (
  //                     <img
  //                       src="/images/Banker/check.png"
  //                       onClick={() => {
  //                         setPreviewImage(imageUrl);
  //                         setActiveModal('Preview');
  //                       }}
  //                       className="w-5 h-5 cursor-pointer"
  //                       alt="screenshot"
  //                     />
  //                   ) : (
  //                     <img src="/images/Banker/check.png" className="w-5 h-5" alt="screenshot" />
  //                   )}
  //                 </div>
  //               );
  //             },
  //           } as ColumnDef<BankerRequestItem>,
  //         ]
  //       : []),

  //     {
  //       accessorKey: 'status',
  //       header: 'Status',
  //       cell: ({ row }) => {
  //         const status = row.original.status;

  //         const badgeColors: Record<string, string> = {
  //           Approved: 'bg-green2/10 text-dark-green border-green',
  //           Rejected: 'bg-red-100 text-red-600 border border-red-300',
  //           Pending: 'bg-yellow-100 text-yellow-700 border border-yellow-300',
  //         };

  //         const dotColors: Record<string, string> = {
  //           Approved: 'bg-green',
  //           Rejected: 'bg-red-600',
  //           Pending: 'bg-yellow-700',
  //         };

  //         return (
  //           <div
  //             className={`flex items-center gap-2 px-3 py-0.5 rounded-lg capitalize text-xs font-medium w-fit ${badgeColors[status]}`}
  //           >
  //             <div className={`w-2 h-2 rounded-full ${dotColors[status]}`} />
  //             {status}
  //           </div>
  //         );
  //       },
  //     },
  //     {
  //       accessorKey: 'reqAt',
  //       header: 'Req. At',
  //       cell: ({ row }) => (
  //         <span className=" text-dark-gray">
  //           {moment(row.original.createdAt).format('MMM DD, YYYY h:mm A')}
  //         </span>
  //       ),
  //     },
  //     {
  //       accessorKey: 'updAt',
  //       header: 'Upd. At',
  //       cell: ({ row }) => (
  //         <span className=" text-dark-gray">
  //           {row.original.status === 'Pending'
  //             ? '--'
  //             : moment(row.original.updatedAt).format('MMM DD, YYYY h:mm A')}
  //         </span>
  //       ),
  //     },
  //     {
  //       id: 'actions',
  //       header: 'Actions',
  //       cell: ({ row }) => {
  //         const status = row.original.status;
  //         return (
  //           <div className="flex gap-1">
  //             <button
  //               disabled={!canUpdate}
  //               onClick={() => {
  //                 if (status === 'Pending') {
  //                   setActiveModal('Reject');
  //                   setSelectedRequest({
  //                     id: row.original.id,
  //                     amount: row.original.amount,
  //                     username: row.original.user.username,
  //                   });
  //                   setActionType('Rejected');
  //                   setModalData((prev) => ({
  //                     ...prev,
  //                     remark: '',
  //                   }));
  //                 }
  //               }}
  //               className={`text-xs px-2 py-1 rounded-sm ${status === 'Pending' ? 'bg-red-600 cursor-pointer' : 'bg-red-400 cursor-not-allowed'}  text-white  font-medium disabled:cursor-not-allowed disabled:opacity-50`}
  //             >
  //               Rejected
  //             </button>
  //             <button
  //               disabled={!canUpdate}
  //               onClick={() => {
  //                 if (status === 'Pending') {
  //                   setActiveModal('Approve');
  //                   setSelectedRequest({
  //                     id: row.original.id,
  //                     amount: row.original.amount,
  //                     username: row.original.user.username,
  //                   });
  //                   setActionType('Approved');
  //                   setModalData((prev) => ({
  //                     ...prev,
  //                     remark: '',
  //                   }));
  //                 }
  //               }}
  //               className={`text-xs px-2 py-1 ${status === 'Pending' ? 'bg-dark-green cursor-pointer' : 'bg-dark-green/50 cursor-not-allowed'} rounded-sm text-white font-medium disabled:cursor-not-allowed disabled:opacity-50`}
  //             >
  //               Approved
  //             </button>
  //           </div>
  //         );
  //       },
  //     },
  //     {
  //       id: 'remark',
  //       header: 'Remark',
  //       meta: { align: 'center' },
  //       cell: ({ row }) => {
  //         const isDisabled = row.original.status === 'Pending';

  //         return (
  //           <div className="flex-center">
  //             <button
  //               disabled={isDisabled}
  //               onClick={() => {
  //                 setSelectedRequest({
  //                   id: row.original.id,
  //                   amount: row.original.amount,
  //                   username: row.original.user.username,
  //                   remark: row.original.remark,
  //                 });
  //                 setActiveModal('Remark');
  //               }}
  //               className={`text-xs px-2 py-1 rounded-sm text-black font-medium flex items-center ${
  //                 isDisabled ? 'bg-gray-400 cursor-not-allowed' : 'bg-purple-600 cursor-pointer'
  //               }`}
  //             >
  //               <MessageSquare size={15} />
  //             </button>
  //           </div>
  //         );
  //       },
  //     } as ColumnDef<BankerRequestItem>,
  //   ],
  //   [currentPage, activeType, activeMode, pageSize]
  // );
  const walletBankRequests = useMemo<ColumnDef<BankerRequestItem>[]>(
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
        accessorKey: 'username',
        header: 'User Name',
        cell: ({ row }) => (
          <div className="flex items-center gap-2 ">
            <div className="h-7 w-7 bg-brown text-white flex items-center justify-center rounded-lg font-medium">
              PL
            </div>
            <span className=" text-blue">{row.original.user.username}</span>
          </div>
        ),
      },
      ...(mode === 'Debit' && activeType === 'banks'
        ? [
            {
              accessorKey: 'accountNumber',
              header: 'Account / UPI No.',
              meta: { align: 'center' },
              cell: ({ row }) => (
                <span className="flex-center">
                  {row.original.bank?.accountNumber || row.original.upi?.upiId || '—'}
                </span>
              ),
            } as ColumnDef<BankerRequestItem>,
            {
              accessorKey: 'accountHolder',
              header: 'Account Holder / Name',
              cell: ({ row }) => (
                <span className="text-dark-gray">
                  {row.original.bank?.accountHolder || row.original.upi?.name || '—'}
                </span>
              ),
            } as ColumnDef<BankerRequestItem>,
            {
              accessorKey: 'bankName',
              header: 'Bank Name',
              cell: ({ row }) => (
                <span className="text-dark-gray">{row.original.bank?.bankName || '—'}</span>
              ),
            } as ColumnDef<BankerRequestItem>,
            {
              accessorKey: 'ifsc',
              header: 'IFSC Code',
              cell: ({ row }) => (
                <span className="text-dark-gray">{row.original.bank?.ifsc || '—'}</span>
              ),
            } as ColumnDef<BankerRequestItem>,
          ]
        : mode === 'Debit' && activeType === 'bank'
          ? [
              {
                accessorKey: 'accountNumber',
                header: 'Account Number',
                meta: { align: 'center' },
                cell: ({ row }) => (
                  <span className="  flex-center">{row.original.bank?.accountNumber || '—'}</span>
                ),
              } as ColumnDef<BankerRequestItem>,
              {
                accessorKey: 'accountHolder',
                header: 'Account Holder',
                cell: ({ row }) => (
                  <span className=" text-dark-gray">{row.original.bank?.accountHolder || '—'}</span>
                ),
              } as ColumnDef<BankerRequestItem>,
              {
                accessorKey: 'bankName',
                header: 'Bank Name',
                cell: ({ row }) => (
                  <span className=" text-dark-gray">{row.original.bank?.bankName || '—'}</span>
                ),
              } as ColumnDef<BankerRequestItem>,
              {
                accessorKey: 'ifsc',
                header: 'IFSC Code',
                cell: ({ row }) => (
                  <span className=" text-dark-gray">{row.original.bank?.ifsc || '—'}</span>
                ),
              } as ColumnDef<BankerRequestItem>,
            ]
          : mode === 'Debit' && activeType === 'qr'
            ? [
                {
                  accessorKey: 'upi',
                  header: 'UPI',
                  cell: ({ row }) => (
                    <span className=" text-dark-gray">{row.original.upi?.upiId || '—'}</span>
                  ),
                } as ColumnDef<BankerRequestItem>,
                {
                  accessorKey: 'type',
                  header: 'Type',
                  cell: ({ row }) => (
                    <span className=" text-dark-gray">{row.original.upi?.type || '—'}</span>
                  ),
                } as ColumnDef<BankerRequestItem>,
              ]
            : [
                {
                  accessorKey: 'utr',
                  header: 'UTR No.',
                  cell: ({ row }) => (
                    <span className=" text-dark-gray">{row.original.transactionCode || '—'}</span>
                  ),
                } as ColumnDef<BankerRequestItem>,
              ]),
      ...(activeType === 'bank' || activeType === 'all'
        ? [
            {
              accessorKey: 'accountType',
              header: 'Account Type',
              cell: ({ row }) => {
                const accountType = row.original.bank?.accountType || row.original.upi?.type || '—';
                return <div className="px-3 py-1 rounded-full gap-1 w-fit">{accountType}</div>;
              },
            } as ColumnDef<BankerRequestItem>,
          ]
        : []),
      ...(activeMode === 'Credit'
        ? [
            {
              accessorKey: 'screenshot',
              header: 'Screenshot',
              meta: { align: 'center' },
              cell: ({ row }) => {
                const imageUrl = row.original.image;
                return (
                  <div className="flex-center">
                    {row.original.image ? (
                      <img
                        onClick={() => {
                          imageUrl && setPreviewImage(imageUrl);
                          setActiveModal('Preview');
                        }}
                        src="/images/Banker/check.png"
                        className="w-5 h-5 cursor-pointer"
                        alt="screenshot"
                      />
                    ) : (
                      <img
                        src="/images/Banker/screenshot1.svg"
                        className="w-5 h-5"
                        alt="screenshot"
                      />
                    )}
                  </div>
                );
              },
            } as ColumnDef<BankerRequestItem>,
          ]
        : []),
      {
        accessorKey: 'amount',
        header: 'Amount',
        meta: {
          align: 'center',
        },
        cell: ({ row }) => <div className="flex-center font-medium">{row.original.amount}</div>,
      },

      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => {
          const status = row.original.status;

          const badgeColors: Record<string, string> = {
            Approved: 'bg-green-100 text-dark-green border-green-500',
            Rejected: 'bg-red-100 text-red-600 border border-red-300',
            Pending: 'bg-yellow-100 text-yellow-700 border border-yellow-300',
          };

          const dotColors: Record<string, string> = {
            Approved: 'bg-green-600',
            Rejected: 'bg-red-600',
            Pending: 'bg-yellow-700',
          };

          return (
            <div
              className={`flex items-center gap-2 px-3 py-0.5 rounded-lg  font-medium w-fit ${badgeColors[status]}`}
            >
              <div className={`w-2 h-2 rounded-full ${dotColors[status]}`} />
              {status}
            </div>
          );
        },
      },

      {
        accessorKey: 'reqAt',
        header: 'Req. At',
        cell: ({ row }) => (
          <span className=" text-dark-gray2">
            {moment(row.original.createdAt).format('MMM DD, YYYY h:mm A')}
          </span>
        ),
      },
      {
        accessorKey: 'updAt',
        header: 'Upd. At',
        cell: ({ row }) => {
          return (
            <span className="text-dark-gray2">
              {row.original.status === 'Pending'
                ? '--'
                : moment(row.original.updatedAt).format('MMM DD, YYYY h:mm A')}
            </span>
          );
        },
      },

      {
        id: 'actions',
        header: 'Actions',
        cell: ({ row }) => {
          const status = row.original.status;
          return (
            <div className="flex gap-1">
              <button
                disabled={!canUpdate}
                onClick={() => {
                  if (status === 'Pending') {
                    setActiveModal('Reject');
                    setSelectedRequest({
                      id: row.original.id,
                      amount: row.original.amount,
                      username: row.original.user.username,
                    });
                    setActionType('Rejected');
                  }
                }}
                className={`text-xs px-2 py-1 rounded-sm ${status === 'Pending' ? 'bg-red-600 cursor-pointer' : 'bg-red-400 cursor-not-allowed'}  text-white  font-medium disabled:cursor-not-allowed disabled:opacity-50`}
              >
                Rejected
              </button>
              <button
                disabled={!canUpdate}
                onClick={() => {
                  if (status === 'Pending') {
                    setActiveModal('Approve');
                    setSelectedRequest({
                      id: row.original.id,
                      amount: row.original.amount,
                      username: row.original.user.username,
                    });
                    setActionType('Approved');
                  }
                }}
                className={`text-xs px-2 py-1 ${status === 'Pending' ? 'bg-dark-green cursor-pointer' : 'bg-dark-green/50 cursor-not-allowed'} rounded-sm text-white font-medium disabled:cursor-not-allowed disabled:opacity-50`}
              >
                Approved
              </button>
            </div>
          );
        },
      },
      {
        id: 'remark',
        header: 'Remark',
        meta: { align: 'center' },
        cell: ({ row }) => {
          const isDisabled = row.original.status === 'Pending';

          return (
            <div className="flex-center">
              <button
                disabled={isDisabled}
                onClick={() => {
                  setSelectedRequest({
                    id: row.original.id,
                    amount: row.original.amount,
                    username: row.original.user.username,
                    remark: row.original.remark,
                  });
                  setActiveModal('Remark');
                }}
                className={`text-xs px-2 py-1 rounded-sm text-black font-medium flex items-center ${
                  isDisabled ? 'bg-gray-400 cursor-not-allowed' : 'bg-purple-600 cursor-pointer'
                }`}
              >
                <MessageSquare size={15} />
              </button>
            </div>
          );
        },
      } as ColumnDef<BankerRequestItem>,
    ],
    [role, activeType, activeMode, mode, currentPage, pageSize]
  );

  return (
    <div className={`${banker && 'padding'}`}>
      {banker && (
        <Header
          title="Deposit/Withdraw Request"
          showExport={true}
          input={true}
          search={search}
          setSearch={setSearch}
          resetPage={resetPage}
          onRefresh={handleRefresh}
          isRefreshing={rotating}
          handleExport={handleExport}
          canDownloadReports={canDownloadReports}
        />
      )}
      <div className="flex-between flex-wrap gap-2 py-5">
        <Tabs
          tabs={dwTabs}
          activeTab={activeMode}
          onTabChange={handleDWChange}
          ActivetabClassName="rounded-lg"
        />

        <div className="flex items-center  gap-3 flex-wrap">
          <Dropdown
            title="status"
            filterOptions={['All', 'Approved', 'Pending', 'Rejected']}
            onFilterChange={(filter) => {
              setStatus(filter);
              resetPage();
            }}
            defaultValue={status}
            width="w-[140px] sm:w-[180px]"
          />
          <DateRangePicker
            value={selectedRange}
            onChange={(newRange) => setSelectedRange(newRange)}
            onApply={() => {
              setAppliedRange(selectedRange);
              resetPage();
            }}
          />
          <div className="flex items-center gap-2">
            <Label htmlFor="auto-refresh" className="text-sm text-textcolor whitespace-nowrap">
              Auto Refresh{autoRefresh ? ` (${secondsUntilRefresh}s)` : ''}
            </Label>
            <Switch id="auto-refresh" checked={autoRefresh} onCheckedChange={setAutoRefresh} />
          </div>
        </div>
      </div>
      <div className=" sm:flex-between">
        <TabsWithCount
          tabs={tabList}
          activeTab={activeType}
          onTabChange={handleTypeChange}
          counts={pendingCounts}
          showIcons={true}
          className="flex gap-1 bg-light-gray rounded-xl p-1 w-fit"
          ActivetabClassName="bg-light-green rounded-lg"
        />
        {activeType === 'eWallet' && (
          <div className="flex items-center justify-center gap-4 mt-1">
            {paymentTabs.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActivePaymentType(item.id);
                  resetPage();
                }}
                className={`flex items-center gap-3 px-6 py-0.5 rounded-full border-2 transition-all 
            ${activePaymentType === item.id ? item.colorActive : item.colorInActive}
          `}
              >
                <img
                  src={`${imagekit}/${item.icon}`}
                  alt={item.name}
                  className="w-7 h-7 p-1.5 rounded-full bg-white"
                />
                <span className="font-medium whitespace-nowrap text-sm">{item.name}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="py-4">
        {/* <DataTable<BankerRequestItem>
          data={requests}
          columns={activeType === 'crypto' ? cryptoRequests : walletBankRequests}
          pageSize={pageSize}
          variant="secondary"
          isLoading={isLoading || isFetching}
        /> */}
        <ResponsiveDataTable
          data={requests ?? []}
          columns={walletBankRequests}
          pinnedKeys={['userName', 'paymentMode', 'amount', 'screenshot', 'totalpl', 'status']}
          actionKeys={['actions']}
          isLoading={isLoading || isFetching}
          pageSize={pageSize}
          total
          // totals={totals}
        />
      </div>

      <div className="py-2">
        <Pagination
          currentPage={currentPage}
          totalItems={totalItems || 0}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            resetPage();
          }}
          pageSizeOptions={[10, 25, 50, 100]}
        />
      </div>

      {activeModal === 'Preview' && previewImage && (
        <ImageLightbox src={previewImage} alt="Preview" onClose={closeModal} />
      )}

      {activeModal && activeModal !== 'Preview' && (
        <Modal
          open={!!activeModal}
          onOpenChange={closeModal}
          title={
            activeModal === 'Approve'
              ? `Approve Request - ${selectedRequest?.username}`
              : activeModal === 'Reject'
                ? `Reject Request - ${selectedRequest?.username}`
                : activeModal === 'Remark'
                  ? `Remark - ${selectedRequest?.username}`
                  : ''
          }
          closeBtn={<X />}
        >
          {activeModal === 'Remark' ? (
            <div className="flex flex-col gap-3 py-2">
              <Label className="text-textcolor">Amount</Label>
              <Input
                type="text"
                value={selectedRequest?.amount}
                disabled={true}
                className="bg-green3/10 border-green font-semibold"
              />

              <Label className="text-textcolor">Remark</Label>
              <textarea
                className="w-full h-24 resize-none bg-green3/10 border-green rounded-lg px-3 py-1 text-textcolor"
                value={selectedRequest?.remark || '—'}
                disabled={true}
                readOnly
              />
            </div>
          ) : (
            <ApproveRejectedModal
              actionType={actionType}
              selectedRequest={selectedRequest}
              onCancel={closeModal}
              onSubmit={(id, action) => handleRequests(id, action)}
              modalData={modalData}
              setModalData={setModalData}
              errors={errors}
              dwError={dwError || ''}
              isUpdaing={isUpdaing}
            />
          )}
        </Modal>
      )}
    </div>
  );
};

export default DWRequest;
