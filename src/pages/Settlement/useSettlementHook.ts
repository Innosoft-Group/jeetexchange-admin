import { useGetMembersQuery } from '@/store/api/DownlineApi';
import { Member } from '@/types';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const useSettlementHook = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [userData, setUserData] = useState<{
    id: string;
    balance: string;
    points: number;
    name: string;
  } | null>(null);

  const [bulkData, setBulkData] = useState<{
    entries: {
      userId: string;
      amount: number;
    }[];
    totalAmount: number;
  } | null>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  /* ✅ NEW — selection state */
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const { data: SettlementData, isFetching } = useGetMembersQuery({
    username: search,
    level: 1,
    // fromDate: selectedRange?.from
    //   ? dayjs(selectedRange.from).startOf('day').toISOString()
    //   : undefined,
    // toDate: selectedRange?.to ? dayjs(selectedRange.to).endOf('day').toISOString() : undefined,
    page: currentPage,
    limit: pageSize,
    settlement: true,
  });

  const tableData = useMemo<Member[]>(() => {
    return SettlementData?.downlineUsers ?? [];
  }, [SettlementData]);
  const pagination = SettlementData?.pagination;

  /* ✅ NEW — handlers */
  const handleSelectRow = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const handleSelectAll = () => {
    // ✅ only selectable rows
    const selectableIds = tableData
      .filter((item) => Number(item.referance) !== 0)
      .map((item) => item.id);

    const allSelected = selectableIds.every((id) => selectedIds.includes(id));

    if (allSelected) {
      // unselect only selectable ones
      setSelectedIds((prev) => prev.filter((id) => !selectableIds.includes(id)));
    } else {
      // select only enabled rows
      setSelectedIds(selectableIds);
    }
  };

  const handleClick = (data: Member) => {
    setOpen(true);
    setUserData({
      id: data.id,
      name: data.username,
      balance: data.availableBalance,
      points: data.referance,
    });
  };

  const totalSelectedAmount = useMemo(() => {
    return tableData
      .filter((item) => selectedIds.includes(item.id))
      .reduce((sum, item) => sum + Number(item.referance || 0), 0);
  }, [selectedIds, tableData]);

  return {
    totalSelectedAmount,
    handleClick,
    handleSelectAll,
    handleSelectRow,
    pageSize,
    pagination,
    setPageSize,
    setCurrentPage,

    search,
    setSearch,
    selectedIds,
    setBulkData,
    setOpen,
    currentPage,
    open,
    setBulkOpen,
    setSelectedIds,
    navigate,
    isFetching,
    tableData,
    bulkData,
    bulkOpen,
    userData,
  };
};
export default useSettlementHook;
