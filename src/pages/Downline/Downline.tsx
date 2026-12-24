import { DataTable } from '@/components/common/DataTable';
import { DateRange, DateRangePicker } from '@/components/common/DateRangePicker';
import Dropdown from '@/components/common/Dropdown';
import { Modal } from '@/components/common/Modal';
import Pagination from '@/components/common/Pagination';

import { Input } from '@/components/ui/input';
import { Member, Summary } from '@/types';
import { DefineIcons } from '@/utils/constent';
import { ColumnDef } from '@tanstack/react-table';
import { Search, X } from 'lucide-react';
import { Dispatch, SetStateAction, useState } from 'react';
import CreateMember from './Modal/CreateMember';
import Header from '@/components/common/Header';
import BalanceSummary from '@/components/common/BalanceSummary';
import ResponsiveDataTable from '@/components/mobileCards/ResponsiveDataTable';
import { usePermissions } from '@/context/PermissionContext';

interface DownlineProps {
  data?: Member[];
  columns: ColumnDef<Member>[];
  title: string;
  totalItems: number;
  pageSize: number;
  setPageSize: Dispatch<SetStateAction<number>>;
  currentPage: number;
  setCurrentPage: Dispatch<SetStateAction<number>>;
  setAppliedRange: Dispatch<SetStateAction<DateRange | undefined>>;
  setSearch: Dispatch<SetStateAction<string>>;
  selectedRange: DateRange | undefined;
  setSelectedRange: Dispatch<SetStateAction<DateRange | undefined>>;
  search: string;
  balanceSummary: Summary | undefined;
  isLoading: boolean;
  setStatus: Dispatch<SetStateAction<string>>;
  handleRefresh: () => void;
  isRotate: boolean;
  disableHierarchyButton?: boolean;
  canCreate?: boolean;
}

export function Downline({
  data,
  columns,
  title,
  totalItems,
  pageSize,
  setPageSize,
  currentPage,
  setCurrentPage,
  setAppliedRange,
  setSearch,
  selectedRange,
  setSelectedRange,
  search,
  balanceSummary,
  isLoading,
  setStatus,
  handleRefresh,
  isRotate,
  disableHierarchyButton,
  canCreate,
}: DownlineProps) {
  const [openModal, setOpenModal] = useState(false);
  const onCancel = () => setOpenModal(false);

  return (
    <div className="space-y-4 padding">
      {/* Heading  */}
      <Header
        title={`${title}`}
        count={`showing ${data?.length} ${title}`}
        onRefresh={handleRefresh}
        isRefreshing={isRotate}
        showButton={canCreate && disableHierarchyButton}
        buttonLabel={`+ Add ${title}`}
        onButtonClick={() => setOpenModal(true)}
      />
      <BalanceSummary balanceSummary={balanceSummary ?? undefined} />
      {/* Search and Filter */}
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Search */}
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

          <Input
            type="text"
            placeholder={`Search by ${title}...`}
            className="w-full bg-transparent pl-9 text-textcolor border-green focus-visible:ring-green"
            value={search}
            onChange={(e) => {
              setSearch?.(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>

        {/* Filters */}
        <div className="flex items-center justify-between sm:justify-end gap-1 sm:gap-3">
          <Dropdown
            filterOptions={['All', 'Active', 'Inactive', 'BetLock', 'Suspended']}
            onFilterChange={(filter) => {
              setStatus(filter);
              setCurrentPage(1);
            }}
            title="Status"
            style="py-2.5 rounded-xl"
            // width="w-[180px]"
            width="w-full flex-1 sm:w-[180px]"
          />

          <DateRangePicker
            value={selectedRange}
            onChange={(newRange) => setSelectedRange(newRange)}
            onApply={() => {
              setAppliedRange(selectedRange);
              setCurrentPage(1);
            }}
            className={'w-fit'}
          />
        </div>
      </div>

      {/* Table Data */}
      {/* <DataTable
        data={data ?? []}
        columns={columns}
        pageSize={10}
        variant="secondary"
        isLoading={isLoading}
      /> */}
      <ResponsiveDataTable
        data={data ?? []}
        columns={columns}
        pinnedKeys={['userName', 'status']}
        actionKeys={['actions']}
        isLoading={isLoading}
        pageSize={pageSize}
        total
        // totals={totals}
      />
      {/* Icons Define */}
      <div className="ml-auto flex w-full flex-wrap items-center justify-center gap-2 rounded-2xl border border-green bg-white p-2 shadow-green-shadow sm:w-fit sm:justify-end">
        {DefineIcons?.map((item) => {
          return (
            <div
              key={item.id}
              className="
          flex items-center gap-1 sm:gap-2
          rounded-full border border-green
          px-2 py-1 sm:px-3 sm:py-2
          text-[10px] sm:text-xs
          font-medium
          whitespace-nowrap
        "
            >
              {item?.letter ? (
                <span
                  className={`flex h-3 w-3 sm:h-4 sm:w-4 shrink-0 items-center justify-center rounded-full text-[8px] sm:text-[10px] font-bold ${item.letterClass}`}
                >
                  {item.letter}
                </span>
              ) : (
                <img
                  src={item?.icon}
                  alt={item?.title}
                  className="h-3 w-3 sm:h-4 sm:w-4 shrink-0"
                />
              )}

              <span className="truncate max-w-[80px] sm:max-w-none">{item?.title}</span>
            </div>
          );
        })}
      </div>

      {/* Pagination */}

      <Pagination
        currentPage={currentPage}
        totalItems={totalItems || 0}
        pageSize={pageSize}
        onPageChange={setCurrentPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setCurrentPage(1);
        }}
        pageSizeOptions={[10, 25, 50, 100]}
      />

      {/* Modal */}
      <Modal
        open={openModal}
        onOpenChange={() => setOpenModal(false)}
        title={`Create ${title}`}
        closeBtn={<X />}
      >
        <CreateMember onCancel={onCancel} />
      </Modal>
    </div>
  );
}
