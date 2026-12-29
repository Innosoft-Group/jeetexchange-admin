import Dropdown from '@/components/common/Dropdown';
import Pagination from '@/components/common/Pagination';
import { ResponsiveDataTable } from '@/components/mobileCards/ResponsiveDataTable';
import { usePermissions } from '@/context/PermissionContext';
import { SelectedMarketProps } from '@/pages/Reports/PlByEvent';
import { useGetCompetitionsQuery } from '@/store/api/commonApi';
import { useGetUserBetListQuery } from '@/store/api/DownlineDetailsApi';
import { useExportBetListMutation } from '@/store/api/ExportApi';
import { useGetEventByCompetitionIdQuery } from '@/store/api/reportsApi';
import { BetsResponse } from '@/types';
import {
  formatNumberWithCommas,
  formatTimestamp,
  getProfitLossClass,
  showToastMessage,
} from '@/utils';
import { getSportValue } from '@/utils/constent';
import { reactIcons } from '@/utils/icons';

import { ColumnDef } from '@tanstack/react-table';
import { useState } from 'react';
import { useParams } from 'react-router-dom';

const UserSportsBets = ({ selectedMarket }: { selectedMarket?: SelectedMarketProps | null }) => {
  const { memberid, userType } = useParams();
  const { hasModuleAccess } = usePermissions();
  const canDownload = hasModuleAccess('Users', 'download');
  const [sport, setSport] = useState('All');
  const [competitionId, setCompetitionId] = useState<number | undefined>(undefined);
  const [eventId, setEventId] = useState<string | undefined>('');
  const [market, setMarket] = useState('All');
  const mappedSport = getSportValue(sport);
  const [exportBetList] = useExportBetListMutation();
  const { data: getCompetition } = useGetCompetitionsQuery(
    { sport: mappedSport },
    { skip: mappedSport === 'All' }
  );
  const images: string[] = ['Excel', 'Pdf', 'Csv', 'refresh'];
  const iconMap: { [key: string]: React.ElementType } = {
    Excel: reactIcons.excel,
    Pdf: reactIcons.pdf,
    Csv: reactIcons.csv,
    refresh: reactIcons.refresh,
  };
  const { data: getEvents } = useGetEventByCompetitionIdQuery(
    { competitionId: competitionId },
    { skip: !competitionId }
  );

  const events = getEvents?.events;
  const compitition = getCompetition?.competitions;
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const quaryParms = () => ({
    searchByUserId: Number(memberid),
    sport: sport === 'All' ? '' : getSportValue(sport),
    competitionId: sport === 'All' ? undefined : competitionId,
    eventId: sport === 'All' ? '' : eventId,
    market: market === 'All' || sport === 'All' ? '' : market,
    reportType: userType === 'd' ? 'DIRECT' : 'HIERARCHY',
    marketId: selectedMarket?.id,
  });
  const {
    data: bethistory,
    isLoading,
    refetch,
    isFetching,
  } = useGetUserBetListQuery({
    page: currentPage,
    limit: pageSize,
    ...quaryParms(),
  });
  const betList = bethistory?.bets;
  const totalItems = bethistory?.pagination?.totalItems;
  const resetPage = () => setCurrentPage(1);

  const handleExport = async (format: string) => {
    if (betList?.length === 0) {
      return showToastMessage('error', 'No Data To Export');
    }
    try {
      const userTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const result = await exportBetList({
        exportFormat: format,
        timezone: userTimezone,
        ...quaryParms(),
      }).unwrap();
      if (result.success) {
        showToastMessage('success', 'File Export Successfully');
      } else {
        showToastMessage('error', result.message || 'Failted To Export');
      }
    } catch (err) {
      showToastMessage('error', 'Export failed');
    }
  };
  const handleExportClick = (imgName: string) => {
    if (imgName === 'refresh') {
      refetch();
    } else {
      canDownload && handleExport?.(imgName);
    }
  };
  const commonColumns: ColumnDef<BetsResponse>[] = [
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
  ];
  const hierarchyColumns: ColumnDef<BetsResponse>[] = [
    {
      accessorKey: 'ad',
      header: 'AD',
      cell: ({ row }) => (
        <span className="text-[13px]">{row.original.uplineDetails?.ADMIN ?? '-'}</span>
      ),
    },
    // {
    //   accessorKey: 'sa',
    //   header: 'SA',
    //   cell: ({ row }) => (
    //     <span className="text-[13px]">{row.original.uplineDetails?.['SUB ADMIN'] ?? '-'}</span>
    //   ),
    // },
    // {
    //   accessorKey: 'sm',
    //   header: 'SM',
    //   cell: ({ row }) => (
    //     <span className="text-[13px]">{row.original.uplineDetails?.['SUPER MASTER'] ?? '-'}</span>
    //   ),
    // },
    // {
    //   accessorKey: 'ssm',
    //   header: 'SSM',
    //   cell: ({ row }) => (
    //     <span className="text-[13px]">
    //       {row.original.uplineDetails?.['SUB SUPER MASTER'] ?? '-'}
    //     </span>
    //   ),
    // },
    {
      accessorKey: 'ma',
      header: 'MA',
      cell: ({ row }) => (
        <span className="text-[13px]">{row.original.uplineDetails?.MASTER ?? '-'}</span>
      ),
    },
    {
      accessorKey: 'pl',
      header: 'User',
      cell: ({ row }) => <span className="text-[13px]">{row.original.username}</span>,
    },
  ];
  const remainingColumns: ColumnDef<BetsResponse>[] = [
    {
      accessorKey: 'betid',
      header: 'Bet ID',
      meta: {
        align: 'center',
      },
      cell: ({ row }) => (
        <div className="text-center text-[13px]">{formatNumberWithCommas(row.original.id)}</div>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => (
        <div
          className={` rounded-md border p-1 text-center ${row.original.status === 'won' ? ' bg-green2/10 text-green2 border-green2' : row.original.status === 'lost' ? 'bg-red-200 border-red-500 text-red-600' : 'bg-orange-200 border-orange-500 text-orange-600'}`}
        >
          {row.original.status}
        </div>
      ),
    },
    {
      accessorKey: 'betTaken',
      header: 'Bet Taken',
      cell: ({ row }) => (
        <span className="text-[13px]">{formatTimestamp(row.original.placedAt)}</span>
      ),
    },
    {
      accessorKey: 'betSettle',
      header: 'Bet Settle',
      cell: ({ row }) => (
        <span className="text-[13px]">
          {row.original.settledAt ? formatTimestamp(row.original.settledAt) : '-'}
        </span>
      ),
    },
    {
      accessorKey: 'event',
      header: 'Event',
      cell: ({ row }) => {
        const { eventName, sport, selection } = row.original;
        return (
          <div className=" max-w-[350px]">
            <span className="font-semibold whitespace-nowrap pr-1">{sport}</span>/
            <span className="px-1">{eventName}</span>/
            <span className="font-semibold px-1">{selection}</span>
          </div>
        );
      },
    },
    {
      accessorKey: 'market',
      header: 'Market',
      cell: ({ row }) => <div className=" w-[120px]">{row.original.marketName}</div>,
    },
    {
      id: 'oddsreq',
      header: 'Odds Req.',
      meta: {
        align: 'center',
      },
      cell: ({ row }) => <span className="flex-center">{row.original.odds}</span>,
    },
    {
      accessorKey: 'betOn',
      header: 'Type',
      cell: ({ row }) => (
        <span
          className={`text-[13px] ${row.original.betOn === 'back' ? 'text-blue' : 'text-pink'}`}
        >
          {row.original.betOn}
        </span>
      ),
    },
    {
      accessorKey: 'stake',
      header: 'Stake',
      meta: {
        align: 'center',
      },
      cell: ({ row }) => (
        <div className="text-center text-[13px]">{formatNumberWithCommas(row.original.amount)}</div>
      ),
    },
    {
      accessorKey: 'plAmount',
      header: 'P/L',
      meta: {
        align: 'center',
      },
      cell: ({ row }) => (
        <div className={`${getProfitLossClass(Number(row.original.payout))} text-center`}>
          {formatNumberWithCommas(row.original.payout)}
        </div>
      ),
    },
    {
      accessorKey: 'ip',
      header: 'IP',
      cell: ({ row }) => <span className="text-[13px]">{row.original.ip}</span>,
    },
  ];
  const betListColumn: ColumnDef<BetsResponse>[] = [
    ...commonColumns,
    ...(userType === 'h' ? hierarchyColumns : []),
    ...remainingColumns,
  ];

  return (
    <div>
      {' '}
      {/* <div className="flex-start gap-3 pb-6">
        <DateRangePicker
          value={range}
          onChange={(newRange) => {
            setRange(newRange);
            console.log('Selected range:', newRange);
          }}
          className="w-fit"
        />
      </div> */}
      <div className="mb-6 flex gap-4 flex-wrap">
        <Dropdown
          filterOptions={['Cricket' /* , 'Soccer', 'Tennis' */]}
          onFilterChange={(filter) => {
            setSport(filter);
            resetPage();
          }}
          title="Sports"
        />
        {sport !== 'All' && (
          <Dropdown
            filterOptions={['All', ...(compitition?.map((c) => c.name) || [])]}
            onFilterChange={(filter) => {
              const selectedCompetition = compitition?.find((c) => c.name === filter);
              setCompetitionId(filter === 'All' ? undefined : selectedCompetition?.id);
              resetPage();
            }}
            title="Tournament"
            width="w-full"
          />
        )}
        {competitionId && sport !== 'All' && (
          <Dropdown
            filterOptions={['All', ...(events?.map((c) => c.name) || [])]}
            onFilterChange={(filter) => {
              const selectedEvents = events?.find((c) => c.name === filter);
              setEventId(filter === 'All' ? undefined : selectedEvents?.id);
            }}
            title="Match"
            width="w-full"
          />
        )}
        {eventId && sport !== 'All' && (
          <Dropdown
            filterOptions={['All', 'NORMAL', 'FANCY', 'PREMIUM', 'BOOKMAKER']}
            onFilterChange={(filter) => {
              setMarket(filter);
            }}
            title="Market"
          />
        )}
        <div className="flex-start gap-3">
          {images.map((imgName) => {
            const IconComponent = iconMap[imgName];

            if (!IconComponent) return null;
            return (
              <div
                key={imgName}
                className="border-textcolor border text-textcolor p-1 rounded-sm"
                onClick={() => handleExportClick(imgName)}
              >
                <IconComponent
                  className={` ${imgName !== 'refresh' && !canDownload ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'} ${
                    imgName === 'refresh' && isFetching ? 'animate-spin ' : ''
                  } ${imgName === 'refresh' ? 'cursor-pointer' : ''}`}
                  size={18}
                />
              </div>
            );
          })}
        </div>
      </div>
      <div className="table-text">
        {/* <DataTable
          data={betList || []}
          columns={betListColumn}
          isLoading={isLoading}
          variant="secondary"
          total={false}
        /> */}
        <ResponsiveDataTable
          data={betList || []}
          columns={betListColumn}
          pinnedKeys={['betOn', 'stake', 'plAmount', 'market']}
          isLoading={isLoading}
          actionKeys={['status']}
          pageSize={pageSize}
          // total
          // totals={totals}
        />
      </div>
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
  );
};

export default UserSportsBets;
