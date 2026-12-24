export const categoryOptions = [
  { value: 'joining', label: 'Joining Bonus' },
  { value: 'deposit', label: 'Deposit Bonus' },
  { value: 'referral', label: 'Referral Bonus' },
];

export const statusOptions = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'In Active' },
];

export const approvalOptions = [
  { value: 'auto', label: 'Auto Approve' },
  { value: 'manual', label: 'Manual Approve' },
];

export const releaseTypeOptions = [
  { value: 'fixed', label: 'Fixed Amount' },
  { value: 'percentage', label: 'Percentage' },
];

export const turnoverFormulaOptions = [
  { value: 'bonus_multiplier', label: 'Bonus * multiplier' },
  { value: 'deposit_multiplier', label: '(Deposit + Bonus) * multiplier' },
];

export const frequencyOptions = [
  { value: 'every', label: 'Every' },
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
];

export const bonusEligibleRolesOptions = [
  { value: 'both', label: 'Both' },
  { value: 'referrer', label: 'Referrer' },
  { value: 'referee', label: 'Referee' },
];

export const referralTypeOptions = [
  { value: 'signup', label: 'On Signup' },
  { value: 'first_deposit', label: 'On First Deposit' },
];

export const turnoverMultiplierOptions = [
  { value: '1', label: '1' },
  { value: '3', label: '3' },
  { value: '5', label: '5' },
  { value: '10', label: '10' },
  { value: '15', label: '15' },
  { value: '20', label: '20' },
  { value: '35', label: '35' },
  { value: '40', label: '40' },
  { value: '45', label: '45' },
  { value: '50', label: '50' },
];

export const betTypeOptions = [
  { value: 'all', label: 'ALL' },
  { value: 'back', label: 'Back' },
  { value: 'lay', label: 'Lay' },
];

export const daysOfWeek = [
  { label: 'Monday', value: 1 },
  { label: 'Tuesday', value: 2 },
  { label: 'Wednesday', value: 3 },
  { label: 'Thursday', value: 4 },
  { label: 'Friday', value: 5 },
  { label: 'Saturday', value: 6 },
  { label: 'Sunday', value: 7 },
];

export const months = [
  { label: 'January', value: 1 },
  { label: 'February', value: 2 },
  { label: 'March', value: 3 },
  { label: 'April', value: 4 },
  { label: 'May', value: 5 },
  { label: 'June', value: 6 },
  { label: 'July', value: 7 },
  { label: 'August', value: 8 },
  { label: 'September', value: 9 },
  { label: 'October', value: 10 },
  { label: 'November', value: 11 },
  { label: 'December', value: 12 },
];

// import React, { useState } from 'react';
// import Pagination from '@/components/common/Pagination';
// import Dropdown from '@/components/common/Dropdown';
// import { InstallmentRows } from './components/InstallmentDropdown';
// import moment from 'moment';
// import Header from '@/components/common/Header';
// import { DateRange, DateRangePicker } from '@/components/common/DateRangePicker';
// import {
//   ApprovalType,
//   BonusApplicantItem,
//   BonusApplicantStatus,
//   BonusCategory,
//   ReleaseType,
// } from '@/types/bonus';
// import dayjs from 'dayjs';
// import { DataTableSkeleton } from '@/components/ui/DataTableskeleton';
// import toast from 'react-hot-toast';
// import ReasonModal from './components/ReasonModal';
// import {
//   useApproveRejectInstallmentMutation,
//   useGetBonusApplicantsQuery,
// } from '@/store/api/bonsuApi';

// const BonusStatement = () => {
//   const [search, setSearch] = useState('');
//   const [category, setCategory] = useState<string>('ALL');
//   const [status, setStatus] = useState<string>('ALL');
//   const [releaseType, setReleaseType] = useState<string>('ALL');
//   const [approvalType, setApprovalType] = useState<string>('ALL');
//   const [selectedRange, setSelectedRange] = useState<DateRange | undefined>({
//     from: dayjs().startOf('day').subtract(6, 'day').toDate(),
//     to: dayjs().endOf('day').toDate(),
//   });

//   const [currentPage, setCurrentPage] = useState(1);
//   const [pageSize, setPageSize] = useState(10);
//   const [openInstallmentId, setOpenInstallmentId] = useState<number | null>(null);

//   // Modal and action states
//   const [isModalOpen, setIsModalOpen] = useState(false);
//   const [isReason, setIsReason] = useState(false);
//   const [reason, setReason] = useState('');
//   const [loadingApplicantId, setLoadingApplicantId] = useState<number | null>(null);
//   const [selectedApplicantId, setSelectedApplicantId] = useState<number | null>(null);
//   const [selectedInstallmentId, setSelectedInstallmentId] = useState<number | null>(null);

//   // API CALL
//   const [approveRejectInstallment] = useApproveRejectInstallmentMutation();
//   const { data, isLoading, refetch } = useGetBonusApplicantsQuery({
//     page: currentPage,
//     limit: pageSize,
//     search: search || undefined,
//     category: category !== 'ALL' ? (category as BonusCategory) : undefined,
//     status: status !== 'ALL' ? (status as BonusApplicantStatus) : undefined,
//     releaseType: releaseType !== 'ALL' ? (releaseType as ReleaseType) : undefined,
//     fromDate: selectedRange?.from
//       ? dayjs(selectedRange.from).startOf('day').toISOString()
//       : undefined,
//     toDate: selectedRange?.to ? dayjs(selectedRange.to).endOf('day').toISOString() : undefined,
//     approvalType: approvalType !== 'ALL' ? (approvalType as ApprovalType) : undefined,
//   });

//   const bonusApplicants = data?.bonusApplicants ?? [];
//   const pagination = data?.pagination;

//   const toggleInstallments = (id: number) => {
//     setOpenInstallmentId(openInstallmentId === id ? null : id);
//   };

//   const handleApproval = async (
//     action: 'approve' | 'reject',
//     applicantId: number,
//     installmentId?: number
//   ) => {
//     // const toastId = 'approval';
//     setLoadingApplicantId(applicantId);

//     try {
//       const payload: {
//         id: number;
//         status?: string;
//         reason?: string | undefined;
//         installmentId?: number | undefined;
//       } = {
//         id: applicantId,
//         status: action === 'approve' ? 'APPROVED' : 'REJECTED',
//       };

//       if (action === 'reject' && reason) {
//         payload.reason = reason;
//       }

//       if (installmentId) {
//         payload.installmentId = installmentId;
//       }

//       await approveRejectInstallment({
//         ...payload,
//       }).unwrap();

//       toast.success(`${action === 'approve' ? 'Approved' : 'Rejected'} successfully`);

//       refetch();
//     } catch (error: any) {
//       toast.error(error?.data?.message || 'Action failed');
//     } finally {
//       setLoadingApplicantId(null);
//       setSelectedApplicantId(null);
//       setSelectedInstallmentId(null);
//       setReason('');
//       setIsModalOpen(false);
//       setIsReason(false);
//     }
//   };

//   const handleRejectClick = (applicantId: number, installmentId?: number) => {
//     setSelectedApplicantId(applicantId);
//     setSelectedInstallmentId(installmentId || null);
//     setIsReason(true);
//     setIsModalOpen(true);
//   };

//   const getStatusColor = (status: string) => {
//     switch (status?.toUpperCase()) {
//       case 'APPROVED':
//         return 'text-green-700';
//       case 'REJECTED':
//         return 'text-red-600';
//       case 'PENDING':
//         return 'text-yellow-600';
//       case 'CLAIMED':
//         return 'text-blue-600';
//       case 'EXPIRED':
//         return 'text-orange-600';
//       case 'COMPLETED':
//         return 'text-emerald-700';
//       default:
//         return 'text-gray-600';
//     }
//   };

//   return (
//     <div className="padding">
//       <Header title="Bonus Statement" />

//       {/* Filters */}
//       <div className="flex-between flex-wrap gap-3 py-4">
//         <input
//           type="text"
//           placeholder="Search User"
//           className="border px-3 py-2 rounded-md"
//           value={search}
//           onChange={(e) => setSearch(e.target.value)}
//         />

//         <div className="flex gap-3">
//           <Dropdown
//             filterOptions={['ALL', 'JoiningBonus', 'DepositBonus', 'ReferralBonus']}
//             title="Category"
//             onFilterChange={(val) => setCategory(val)}
//           />

//           <Dropdown
//             filterOptions={[
//               'ALL',
//               'PENDING',
//               'APPROVED',
//               'REJECTED',
//               'ACTIVE',
//               'COMPLETED',
//               'CANCELLED',
//               'EXPIRED',
//               'CLAIMED',
//             ]}
//             title="Status"
//             onFilterChange={(val) => setStatus(val)}
//           />

//           <Dropdown
//             filterOptions={['ALL', 'FIXED', 'PERCENTAGE']}
//             title="Release Type"
//             onFilterChange={(val) => setReleaseType(val)}
//             width="w-[240px]"
//           />

//           <Dropdown
//             filterOptions={['ALL', 'AUTO', 'MANUAL']}
//             title="Approval Type"
//             onFilterChange={(val) => setApprovalType(val)}
//             width="w-[240px]"
//           />
//         </div>
//       </div>

//       <DateRangePicker
//         value={selectedRange}
//         onChange={(range) => setSelectedRange(range)}
//         onApply={() => {}}
//         className="w-max ml-auto"
//       />

//       {/* Table */}
//       <div className="py-3 overflow-x-auto">
//         <div className="rounded-t-xl overflow-hidden min-w-[1250px]">
//           <table className="w-full text-[12px] border border-green3">
//             {/* Header */}
//             <thead>
//               <tr className="bg-login-gradient text-white">
//                 <th className="h-8 px-4 text-left text-[13px] font-medium rounded-tl-lg">S. NO.</th>
//                 <th className="h-12 px-2 text-center font-medium text-[13px]">USERNAME</th>
//                 <th className="h-12 px-2 text-center font-medium text-[13px]">BONUS NAME</th>
//                 <th className="h-12 px-2 text-center font-medium text-[13px]">BONUS ID</th>
//                 <th className="h-12 px-2 text-center font-medium text-[13px]">CATEGORY</th>
//                 <th className="h-12 px-2 text-center font-medium text-[13px]">RELEASE TYPE</th>
//                 <th className="h-12 px-2 text-center font-medium text-[13px]">AWARDED AMOUNT</th>
//                 <th className="h-12 px-2 text-center font-medium text-[13px]">
//                   TURNOVER (COMPLETED / REQUIRED)
//                 </th>
//                 <th className="h-12 px-2 text-center font-medium text-[13px]">INSTALLMENTS</th>
//                 <th className="h-12 px-2 text-center font-medium text-[13px]">AWARDED AT</th>
//                 <th className="h-12 px-2 text-center font-medium text-[13px]">EXPIRE AT</th>
//                 <th className="h-12 px-2 text-center font-medium text-[13px] rounded-tr-lg">
//                   STATUS
//                 </th>
//               </tr>
//             </thead>

//             <tbody>
//               {isLoading ? (
//                 <DataTableSkeleton columns={12} rows={10} />
//               ) : bonusApplicants.length > 0 ? (
//                 bonusApplicants.map((item: BonusApplicantItem, index: number) => (
//                   <React.Fragment key={item.id}>
//                     <tr className="text-black bg-white/90">
//                       <td className="py-3 pl-2.5 border-y border-white/40 text-center">
//                         {(currentPage - 1) * pageSize + index + 1}
//                       </td>
//                       <td className="py-3 pl-2.5 border-y border-white/40 text-center">
//                         {item.user.username}
//                       </td>
//                       <td className="py-3 pl-2.5 border-y border-white/40 text-center">
//                         {item.bonus.name}
//                       </td>
//                       <td className="py-3 pl-2.5 border-y border-white/40 text-center">
//                         {item.bonus.id}
//                       </td>
//                       <td className="py-3 pl-2.5 border-y border-white/40 text-center">
//                         {item.bonus.category}
//                       </td>
//                       <td className="py-3 pl-2.5 border-y border-white/40 text-center">
//                         {item.bonus.releaseType}
//                       </td>
//                       <td className="text-center">{item.awardedAmount}</td>
//                       <td className="text-center">
//                         {item.turnoverCompleted}/{item.turnoverRequired}
//                       </td>
//                       <td>
//                         <div className="flex justify-center">
//                           {(item?.bonus?.installments ?? 0) > 1 ? (
//                             <button
//                               onClick={() => toggleInstallments(item.id)}
//                               className="bg-brown text-white rounded-md px-3 py-1.5"
//                             >
//                               {item.bonus.installments}
//                             </button>
//                           ) : (
//                             <span>{item.bonus.installments}</span>
//                           )}
//                         </div>
//                       </td>
//                       <td className="py-3 pl-2.5 border-y border-white/40 text-center">
//                         {moment(item.awardedAt).format('DD/MM/YYYY')}
//                       </td>
//                       <td className="py-3 pl-2.5 border-y border-white/40 text-center">
//                         {moment(item.createdAt).format('DD/MM/YYYY')}
//                       </td>
//                       <td className="py-2 pl-2.5 border-y border-white/40">
//                         {item.status === 'COMPLETED' && item.installments.length <= 1 ? (
//                           <div className="flex gap-2 justify-center">
//                             <button
//                               onClick={() => handleApproval('approve', item.id)}
//                               disabled={loadingApplicantId === item.id}
//                               className="px-3 py-1 rounded-md font-semibold bg-green-500 hover:bg-green-600 text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
//                             >
//                               {loadingApplicantId === item.id ? 'Loading...' : 'Approve'}
//                             </button>
//                             <button
//                               onClick={() => handleRejectClick(item.id)}
//                               disabled={loadingApplicantId === item.id}
//                               className="px-3 py-1 rounded-md font-semibold bg-red-500 hover:bg-red-600 text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
//                             >
//                               Reject
//                             </button>
//                           </div>
//                         ) : item.installments.length > 1 ? (
//                           <button
//                             onClick={() => toggleInstallments(item.id)}
//                             className={`px-2 py-1 rounded-md text-white font-semibold ${
//                               item.installments.some((inst) => inst.status === 'COMPLETED')
//                                 ? 'bg-green-500 hover:bg-green-600'
//                                 : 'bg-yellow-500 hover:bg-yellow-600'
//                             }`}
//                           >
//                             View Installments
//                           </button>
//                         ) : (
//                           <span className={`font-semibold ${getStatusColor(item.status)}`}>
//                             {item.status}
//                           </span>
//                         )}
//                       </td>
//                     </tr>

//                     <InstallmentRows
//                       installments={item.installments}
//                       isOpen={openInstallmentId === item.id}
//                       turnoverRequired={item.turnoverRequired}
//                       bonusId={item.id}
//                       handleApproval={handleApproval}
//                       handleRejectClick={handleRejectClick}
//                       loadingApplicantId={loadingApplicantId}
//                     />
//                   </React.Fragment>
//                 ))
//               ) : (
//                 <tr>
//                   <td colSpan={12} className="py-6 text-center">
//                     No data available
//                   </td>
//                 </tr>
//               )}
//             </tbody>
//           </table>
//         </div>
//       </div>

//       {/* Pagination */}
//       <div className="py-3">
//         <Pagination
//           currentPage={currentPage}
//           totalItems={pagination?.totalItems ?? 0}
//           pageSize={pageSize}
//           onPageChange={setCurrentPage}
//           onPageSizeChange={setPageSize}
//           pageSizeOptions={[10, 25, 50]}
//         />
//       </div>

//       {/* Confirm Modal */}
//       {isModalOpen && (
//         <ReasonModal
//           loading={loadingApplicantId !== null}
//           isOpen={isModalOpen}
//           isReason={isReason}
//           onClose={() => {
//             setIsModalOpen(false);
//             setIsReason(false);
//             setReason('');
//             setSelectedApplicantId(null);
//             setSelectedInstallmentId(null);
//           }}
//           onConfirm={() => {
//             if (selectedApplicantId) {
//               handleApproval('reject', selectedApplicantId, selectedInstallmentId || undefined);
//             }
//           }}
//           reason={reason}
//           setReason={setReason}
//         />
//       )}
//     </div>
//   );
// };

// export default BonusStatement;
