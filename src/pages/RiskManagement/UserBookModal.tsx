import Pagination from '@/components/common/Pagination';
import { ResponsiveDataTable } from '@/components/mobileCards/ResponsiveDataTable';
import { Tabs } from '@/components/ui/tab';
import useGetUserBook from '@/hooks/Riskmanagement/useGetUserBook';
import { DownlineUser, UserBetsModalProps } from '@/types';
import { getProfitLossClass } from '@/utils';
import { BetListTab } from '@/utils/constent';
import { ColumnDef } from '@tanstack/react-table';
import { useMemo } from 'react';

const UserBookModal = ({ stateData }: UserBetsModalProps) => {
  const {
    bookData,
    isLoading,
    currentPage,
    pageSize,
    setPageSize,
    setCurrentPage,
    total,
    activeTab,
    handleTabChange,
  } = useGetUserBook(stateData);

  const baseColumns: ColumnDef<DownlineUser>[] = [
    {
      accessorKey: 'username',
      header: 'Runner',
      cell: ({ row }) => (
        <span className="border border-blue bg-blue/10 py-0.4 text-[10px] rounded-sm px-2 text-blue">
          {row.original.username}
        </span>
      ),
    },
  ];
  const selectionColumns = useMemo(() => {
    if (!bookData?.length) return [];

    const selections = bookData?.[0]?.selections || [];

    return selections.map((selection) => ({
      accessorKey: selection.selectionId,
      header: stateData.market === 'session' ? 'Session' : selection.selectionName,
      cell: ({ row }: any) => {
        const found = row.original.selections?.find(
          (s: any) => s.selectionId === selection.selectionId
        );

        return (
          <span className={`text-xs ${getProfitLossClass(found.uplinePl || found.exposure)}`}>
            {found ? found.uplinePl || found.exposure : '-'}
          </span>
        );
      },
    }));
  }, [bookData]);

  const riskColumns = useMemo(() => [...baseColumns, ...selectionColumns], [selectionColumns]);

  return (
    <div>
      <Tabs
        tabs={BetListTab}
        className="flex gap-2.5 bg-green/25 rounded-xl p-1 w-fit my-3"
        ActivetabClassName="bg-light-green rounded-lg"
        activeTab={activeTab}
        onTabChange={handleTabChange}
      />
      <ResponsiveDataTable
        data={bookData || []}
        columns={riskColumns}
        pinnedKeys={['username']}
        variant="default"
        //   rowvariant="green"
        accordionPosition={2}
        isLoading={isLoading}
      />
      <div className="py-2">
        <Pagination
          currentPage={currentPage}
          totalItems={total || 0}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setCurrentPage(1);
          }}
          pageSizeOptions={[10, 25, 50, 100]}
        />
      </div>
    </div>
  );
};

export default UserBookModal;
