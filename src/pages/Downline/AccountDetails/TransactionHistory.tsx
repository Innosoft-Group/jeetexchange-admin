import { useState } from 'react';
import { reactIcons } from '@/utils/icons';
import { useParams } from 'react-router-dom';
import { DateRange, DateRangePicker } from '@/components/common/DateRangePicker';
import { ColumnDef } from '@tanstack/react-table';
import { TransactionHistory as TransactionHistoryType, AccountSummaryres } from '@/types';
import Pagination from '@/components/common/Pagination';
import moment from 'moment';
import { useGetTransactionHistoryQuery } from '@/store/api/DownlineApi';
import {
  formatNumberWithCommas,
  getAmountColorBySign,
  getRoleBadge,
  showToastMessage,
} from '@/utils';
import { ArrowLeftRight } from 'lucide-react';
import { renderUserTag } from './AccountSummary';
import { useLocalStorage } from '@/hooks';
import { useExportTransactionHistoryMutation } from '@/store/api/ExportApi';
import ResponsiveDataTable from '@/components/mobileCards/ResponsiveDataTable';

const TransactionHistory = () => {
  const images: string[] = ['Excel', 'Pdf', 'Csv', 'refresh'];
  const imagekit = import.meta.env.VITE_IMAGEKIT_URL as string;
  const [summary] = useLocalStorage<AccountSummaryres | undefined>('accountSummary', undefined);
  const { code, bg } = getRoleBadge(summary?.role?.name ?? '');
  const { memberid } = useParams();
  const iconMap: { [key: string]: React.ElementType } = {
    Excel: reactIcons.excel,
    Pdf: reactIcons.pdf,
    Csv: reactIcons.csv,
    refresh: reactIcons.refresh,
  };
  const [exportTransactionHistory] = useExportTransactionHistoryMutation();
  const [appliedRange, setAppliedRange] = useState<DateRange | undefined>(undefined);
  const [selectedRange, setSelectedRange] = useState<DateRange | undefined>({
    from: undefined,
    to: undefined,
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const { data, isLoading, isFetching, refetch } = useGetTransactionHistoryQuery(
    {
      fromDate: appliedRange?.from?.toISOString(),
      toDate: appliedRange?.to?.toISOString(),
      page: currentPage,
      limit: pageSize,
      userId: Number(memberid),
    },
    { skip: !memberid }
  );

  const transactionHistory = data?.transactions;
  const totalItems = data?.pagination?.totalItems;

  const txnColumns: ColumnDef<TransactionHistoryType>[] = [
    {
      accessorKey: 'sno',
      header: 'S. No.',
      meta: {
        align: 'center',
      },
      cell: ({ row }) => {
        return <div className="text-center">{(currentPage - 1) * pageSize + row.index + 1}</div>;
      },
    },
    {
      accessorKey: 'dateTime',
      header: 'Date/Time',
      cell: ({ row }) => (
        <div className="   text-dark-gray2">
          {moment(row.original.timestamp).format('DD MMM YYYY h:mm A')}
        </div>
      ),
    },
    {
      accessorKey: 'depositByUpline',
      header: () => (
        <div className="flex items-center gap-1">
          <span>Deposit</span>
          <img src={`${imagekit}/downline/updown.svg`} alt="sort" className="w-4 h-4" />
        </div>
      ),
      cell: ({ row }) => {
        const { type, amount } = row.original;
        return (
          <div className={`${getAmountColorBySign('+')}`}>
            {type === 'Credit' ? formatNumberWithCommas(amount) : '-'}
          </div>
        );
      },
    },

    // {
    //   accessorKey: 'withdrawByUpline',
    //   header: () => (
    //     <div className="flex items-center gap-1">
    //       <span>Withdraw</span>
    //       <img src={`${imagekit}/downline/updown.svg`} alt="sort" className="w-4 h-4" />
    //     </div>
    //   ),
    // },

    {
      accessorKey: 'withdrawByUpline',
      header: () => (
        <div className="flex items-center gap-1">
          <span>Withdraw</span>
          <img src={`${imagekit}/downline/updown.svg`} alt="sort" className="w-4 h-4" />
        </div>
      ),
      cell: ({ row }) => {
        const { type, amount } = row.original;
        return (
          <div className={`${getAmountColorBySign('-')}`}>
            {type === 'Debit' ? formatNumberWithCommas(amount) : '-'}
          </div>
        );
      },
    },

    {
      accessorKey: 'status',
      header: () => (
        <div className="flex items-center gap-1">
          <span>Balance</span>
          <img src={`${imagekit}/downline/updown.svg`} alt="sort" className="w-4 h-4" />
        </div>
      ),
      cell: ({ row }) => (
        <div className="  text-black">{formatNumberWithCommas(row.original.availableBalance)}</div>
      ),
    },
    {
      accessorKey: 'fromTo',
      header: 'From/To',
      cell: ({ row }) => (
        <div className="  text-dark-gray2">
          {row.original?.fromAccount && row.original?.toAccount ? (
            <span className="flex just gap-1 ">
              {row.original.fromAccount} <ArrowLeftRight className="w-3 " />
              {row.original.toAccount}
            </span>
          ) : (
            '-'
          )}
        </div>
      ),
    },
  ];

  const handleExportClick = (imgName: string) => {
    if (imgName === 'refresh') {
      refetch();
    } else {
      handleExport?.(imgName);
    }
  };

  const handleExport = async (type: string) => {
    if (transactionHistory?.length === 0) {
      return showToastMessage('error', 'No Data To Export');
    }
    try {
      const userTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const result = await exportTransactionHistory({
        fromDate: appliedRange?.from?.toISOString(),
        toDate: appliedRange?.to?.toISOString(),
        exportFormat: type,
        timezone: userTimezone,
        userId: Number(memberid),
      }).unwrap();
      if (result.success) {
        showToastMessage('success', 'File Export Successfully');
      } else {
        showToastMessage('error', result.message || 'Failed To Export');
      }
    } catch (err) {
      showToastMessage('error', 'Export failed');
    }
  };
  return (
    <div>
      <div className="flex-between flex-wrap mb-4">
        {/* Icons */}
        <div className="flex-start gap-3">
          <div className="py-3 font-medium flex-start gap-4 flex-1 pr-7 my-3">
            {renderUserTag({
              icon: reactIcons.user2,
              username: `${summary?.username}`,
              userType: 'PUB',
              code: code,
              bg: bg,
              textColor: 'text-textcolor',
            })}
          </div>
          {images.map((imgName) => {
            const IconComponent = iconMap[imgName];

            if (!IconComponent) return null;
            return (
              <div
                key={imgName}
                className="border-white border text-textcolor p-1 rounded-sm"
                onClick={() => handleExportClick(imgName)}
              >
                <IconComponent
                  className={`cursor-pointer ${
                    imgName === 'refresh' && isFetching ? 'animate-spin' : ''
                  }`}
                  size={18}
                />
              </div>
            );
          })}
        </div>
        <DateRangePicker
          value={selectedRange}
          onChange={(newRange) => setSelectedRange(newRange)}
          onApply={() => {
            setAppliedRange(selectedRange);
            setCurrentPage(1);
          }}
          className="w-fit"
        />
      </div>
      <div className="table-text">
        <ResponsiveDataTable
          data={transactionHistory ?? []}
          columns={txnColumns}
          pinnedKeys={['sno', 'dateTime', 'status']}
          actionKeys={['fromTo']}
          pageSize={10}
          variant="default"
          total={true}
          isLoading={isLoading}
          // totals={totals}
        />
      </div>

      <div className="py-4">
        <Pagination
          currentPage={currentPage}
          totalItems={totalItems || 0}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setCurrentPage(1); // reset to first page when size changes
          }}
          pageSizeOptions={[10, 25, 50, 100]}
        />
      </div>
    </div>
  );
};

export default TransactionHistory;
