import Dropdown from '@/components/common/Dropdown';
import Header from '@/components/common/Header';
import { Modal } from '@/components/common/Modal';
import { Tabs } from '@/components/ui/tab';
import Toggle from '@/components/ui/toggle';
import {
  useBetSuspendedMutation,
  useGetEventMarketQuery,
  useGetEventsQuery,
  useMultipleStatusChangeMutation,
  useUpdateInplayMutation,
  useUpdateMarketStatusMutation,
  useUpdateStatusMutation,
} from '@/store/api/eventApi';
import { EventItem, MarketItem, MarketProps } from '@/types';
import { getErrorMessage, showToastMessage } from '@/utils';
import { eventManageTab, getSportValue } from '@/utils/constent';
import { ColumnDef } from '@tanstack/react-table';
import moment from 'moment';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import BetSuspended from './modal/BetSuspended';
import { X } from 'lucide-react';
import { Tooltip } from 'react-tooltip';
import { useDebounce } from '@/hooks/debounce';
import BetConfigModal from './betConfig/BetConfigModal';
import Pagination from '@/components/common/Pagination';
import { Button } from '@/components/ui/button';
import ResponsiveDataTable from '@/components/mobileCards/ResponsiveDataTable';
import { usePermissions } from '@/context/PermissionContext';

const MarketAccordionRow = ({
  eventId,
  setActiveModal,
  setSelectedMarket,
  canUpdateEvent = true,
}: {
  eventId: string;
  setActiveModal: (modal: string | null) => void;
  canUpdateEvent?: boolean;
  setSelectedMarket: (event: MarketProps) => void;
}) => {
  const [updateMarketStatus] = useUpdateMarketStatusMutation();
  const { data, isLoading } = useGetEventMarketQuery({ eventId });

  const handleToggleStatus = async (marketId: string, status: boolean) => {
    try {
      const newStatus = status ? 'ACTIVE' : 'INACTIVE';
      await updateMarketStatus({ marketId, status: newStatus }).unwrap();
      showToastMessage('success', 'Status Update Successfully');
    } catch (error) {
      showToastMessage('error', getErrorMessage(error));
    }
  };
  if (isLoading) {
    return <div className="p-4 text-xs">Loading markets...</div>;
  }
  if (!data?.markets.length) {
    return (
      <div className="border border-green bg-green3  rounded-md text-sm py-1.5 px-4 m-2">
        No Markets Available
      </div>
    );
  }

  return (
    <div className="">
      {data.markets.map((market: MarketItem) => {
        const isActive = market?.status === 'Active' ? true : false;
        return (
          <div
            key={market?.id}
            className="border border-green bg-green3  rounded-md text-sm py-1.5 px-4 m-2 flex-between"
          >
            <div className="font-medium">{market?.name}</div>

            <Toggle
              value={isActive}
              disabled={!canUpdateEvent}
              onChange={(newVal) => canUpdateEvent && handleToggleStatus(market?.id, newVal)}
            />
          </div>
        );
      })}
    </div>
  );
};

const EventManagement = () => {
  const { hasModuleAccess } = usePermissions();
  const canUpdateEvent = hasModuleAccess('EventManagement', 'update');
  const [rotating, setRotating] = useState(false);
  const { status } = useParams();
  const gameStatus = status
    ? status === 'import'
      ? 'Inactive'
      : status === 'inplay'
        ? 'Active'
        : 'Upcoming'
    : 'Inactive';
  const inplay = status === 'inplay' ? true : status === 'upcoming' ? false : false;
  const [sport, setSport] = useState<string>('Cricket');
  const [active, setActive] = useState<boolean | null>(false);
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const closeModal = () => setActiveModal(null);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [selectAll, setSelectAll] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedEvent, setSelectedEvent] = useState<{
    id: string;
    name: string;
    isBetSuspended: boolean;
  } | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const resetPage = () => setCurrentPage(1);
  const [selectedMarket, setSelectedMarket] = useState<MarketProps | null>(null);
  const [event, setEvent] = useState<EventItem | null>(null);

  const debounceSearch = useDebounce(search);
  const { data, isLoading, refetch, isFetching } = useGetEventsQuery({
    page: currentPage,
    limit: pageSize,
    sport: getSportValue(sport),
    status: gameStatus.toUpperCase(),
    search: debounceSearch,
    inplay: inplay,
  });

  const eventData = data?.events;
  const totalItems = data?.pagination?.totalItems;

  const [updateInplay] = useUpdateInplayMutation();

  const handleToggleInplay = async (eventId: string, inplay: boolean) => {
    try {
      const newStatus = inplay ? 'INACTIVE' : 'ACTIVE';
      await updateInplay({ eventId, status: newStatus }).unwrap();
      showToastMessage('success', 'Inplay Update Successfully');
    } catch (error) {
      showToastMessage('error', getErrorMessage(error));
    }
  };

  //update status
  const [updateStatus] = useUpdateStatusMutation();

  const handleToggleStatus = async (eventId: string, status: boolean) => {
    try {
      const newStatus = status ? 'ACTIVE' : 'INACTIVE';
      await updateStatus({ eventId, status: newStatus }).unwrap();
      showToastMessage('success', 'Status Update Successfully');
    } catch (error) {
      showToastMessage('error', getErrorMessage(error));
    }
  };

  //bet suspended

  const [betSuspended, { isLoading: isSuspendLoading }] = useBetSuspendedMutation();

  const handleConfirmBetSuspended = async (eventId: string, status: boolean) => {
    try {
      const newStatus = status ? 'ACTIVE' : 'SUSPENDED';
      await betSuspended({ eventId, status: newStatus }).unwrap();
      showToastMessage('success', 'Bet Suspended  Successfully');
      closeModal();
    } catch (error) {
      showToastMessage('error', getErrorMessage(error));
    }
  };

  //select All

  const [multipleStatusChange] = useMultipleStatusChangeMutation();

  const handleSelectAll = (checked: boolean, data: EventItem[]) => {
    setSelectAll(checked);
    if (checked) {
      setSelectedIds(data.map((item) => Number(item.id)));
    } else {
      setSelectedIds([]);
    }
  };

  const handleRowSelect = (eventId: number, checked: boolean) => {
    if (checked) {
      setSelectedIds((prev) => [...prev, eventId]);
    } else {
      setSelectedIds((prev) => prev.filter((id) => id !== eventId));
      setSelectAll(false);
    }
  };

  const handleDeactivateSelected = async (val: boolean) => {
    if (selectedIds.length === 0) {
      showToastMessage('error', 'Please select at least one event');
      return;
    }
    setActive(val);
    try {
      const newStatus = val ? 'ACTIVE' : 'INACTIVE';
      await multipleStatusChange({ status: newStatus, eventIds: selectedIds }).unwrap();
      showToastMessage('success', 'Status updated successfully');
      setSelectedIds([]);
      setSelectAll(false);
      refetch();
    } catch (error) {
      showToastMessage('error', getErrorMessage(error));
    } finally {
      setTimeout(() => {
        setActive(false);
      }, 500);
    }
  };

  const handleRefresh = () => {
    setRotating(true);
    setSelectedIds([]);
    setSelectAll(false);
    setTimeout(() => {
      refetch().finally(() => {
        setRotating(false);
      });
    }, 500);
  };
  const navigate = useNavigate();
  const activeTab = status || 'import';

  const handleTabChange = (id: string) => {
    setSelectedIds([]);
    setSelectAll(false);
    resetPage();
    navigate(`/event-management/${id}`);
  };

  const eventManagementColumns: ColumnDef<EventItem>[] = [
    {
      accessorKey: 'select',
      header: () => (
        <input
          type="checkbox"
          checked={selectAll}
          disabled={!canUpdateEvent}
          onChange={(e) => handleSelectAll(e.target.checked, eventData ?? [])}
          className="w-5 h-5 appearance-none border border-white/70 rounded cursor-pointer checked:bg-green2 checked:border-green-600 focus:ring-2 focus:ring-green2 focus:outline-none transition-all relative
        checked:after:content-['✓'] checked:after:text-white checked:after:text-sm checked:after:absolute checked:after:left-1/2 checked:after:top-1/2 checked:after:-translate-x-1/2 checked:after:-translate-y-1/2 checked:after:font-bold disabled:cursor-not-allowed"
        />
      ),
      cell: ({ row }) => {
        const { id } = row.original;
        return (
          <input
            type="checkbox"
            checked={selectedIds.includes(Number(id))}
            disabled={!canUpdateEvent}
            onChange={(e) => handleRowSelect(Number(id), e.target.checked)}
            className="w-5 h-5 appearance-none border border-black/50 rounded cursor-pointer checked:bg-green2 checked:border-green-600 focus:ring-2 focus:ring-green2 focus:outline-none transition-all relative
        checked:after:content-['✓'] checked:after:text-white checked:after:text-sm checked:after:absolute checked:after:left-1/2 checked:after:top-1/2 checked:after:-translate-x-1/2 checked:after:-translate-y-1/2 checked:after:font-bold disabled:cursor-not-allowed"
          />
        );
      },
    },
    {
      accessorKey: 'sno',
      header: 'S. No.',
      cell: ({ row }) => {
        return (
          <div className="border-r border-green3">
            <span>{(currentPage - 1) * pageSize + row.index + 1}</span>
          </div>
        );
      },
    },
    {
      accessorKey: 'marketInfo',
      header: 'Market Info',
      cell: ({ row }) => {
        const event = row.original;
        return (
          <div className="flex flex-col  items-start gap-2  font-medium">
            <span className="leading-3">{event.name}-</span>
            <span className="leading-3">[{event?.competition?.name}]</span>
          </div>
        );
      },
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const { status, id } = row.original;
        const isActive = status === 'Inactive' ? false : true;
        return (
          <Toggle
            disabled={!canUpdateEvent}
            value={isActive}
            onChange={(newVal) => canUpdateEvent && handleToggleStatus(id, newVal)}
          />
        );
      },
    },
    {
      accessorKey: 'inplay',
      header: 'Inplay',
      cell: ({ row }) => {
        const { id, inplay } = row.original;
        return (
          <div className="flex ">
            <input
              type="checkbox"
              checked={inplay}
              disabled={!canUpdateEvent}
              onChange={() => canUpdateEvent && handleToggleInplay(id, inplay)}
              className="w-5 h-5 appearance-none border border-black/50 rounded cursor-pointer checked:bg-green2 checked:border-green-600 focus:ring-2 focus:ring-green2 focus:outline-none transition-all relative
        checked:after:content-['✓'] checked:after:text-white checked:after:text-sm checked:after:absolute checked:after:left-1/2 checked:after:top-1/2 checked:after:-translate-x-1/2 checked:after:-translate-y-1/2 checked:after:font-bold disabled:cursor-not-allowed"
            />
          </div>
        );
      },
    },

    {
      accessorKey: 'time',
      header: 'Time',
      cell: ({ row }) => {
        const { startTime } = row.original;
        return (
          <span className="text-gray-400 ">{moment(startTime).format('DD MMM YYYY h:mm A')}</span>
        );
      },
    },
    {
      accessorKey: 'user played',
      header: 'User Played',
      cell: ({ row }) => {
        const { userOnline } = row.original;
        return <span>{userOnline}</span>;
      },
    },
    {
      accessorKey: 'noOfBets',
      header: 'No of bets',
      cell: ({ row }) => {
        const { totalBets } = row.original;
        return <span>{totalBets}</span>;
      },
    },
    {
      accessorKey: 'betConfig',
      header: 'Bet Config',
      cell: ({ row }) => {
        return (
          <Button
            disabled={!canUpdateEvent}
            onClick={() => {
              setActiveModal('bet-config');
              setEvent(row.original);
            }}
            className="text-xs p-1.5  disabled:cursor-not-allowed cursor-pointer  disabled:opacity-50"
          >
            Bet Config
          </Button>
        );
      },
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => {
        const { id, name, isBetSuspended } = row.original;
        return (
          <>
            <button
              disabled={!canUpdateEvent}
              data-tooltip-id={`bs-${id}`}
              data-tooltip-content={'Bet Suspended'}
              onClick={() => {
                setActiveModal('confirm');
                setSelectedEvent({
                  id,
                  name,
                  isBetSuspended,
                });
              }}
              className={`${
                isBetSuspended ? 'bg-red-700' : 'bg-[#3538FF]'
              } text-white rounded-md px-4 py-3 font-medium disabled:opacity-50`}
            >
              BS
            </button>
            <Tooltip
              id={`bs-${id}`}
              place="top"
              style={{
                background: '#333',
                color: '#fff',
                padding: '6px 10px',
                borderRadius: '4px',
                fontSize: '12px',
                maxWidth: '300px',
              }}
            />
          </>
        );
      },
    },
  ];

  const width = activeModal === 'bet-config' && '!w-full sm:max-w-[900px]';

  return (
    <div className="padding">
      <Header
        title="Event Management"
        input={true}
        onRefresh={handleRefresh}
        isRefreshing={rotating}
        setSearch={setSearch}
        search={search}
        resetPage={resetPage}
      />

      <div className="flex-between flex-wrap py-5 gap-3">
        <Tabs
          tabs={eventManageTab}
          activeTab={activeTab}
          onTabChange={handleTabChange}
          showIcons={true}
        />

        <div className="flex-center gap-4 text-textcolor">
          <div className="flex-center gap-2 font-semibold text-sm ">
            <h4>
              {status === 'inplay' || status === 'upcoming' ? 'Deactivate' : 'Activate'} selected:
            </h4>
            <Toggle
              value={active ? active : status === 'inplay' || status === 'upcoming'}
              onChange={(val) => canUpdateEvent && handleDeactivateSelected(val)}
              disabled={!canUpdateEvent}
            />
          </div>

          <Dropdown
            filterOptions={['Cricket' /* , 'Soccer', 'Tennis' */]}
            onFilterChange={(filter) => {
              setSport(filter);
              resetPage();
            }}
            title="Game"
            style="py-2.5 rounded-xl"
            width=" w-40 sm:w-60"
          />
        </div>
      </div>
      <ResponsiveDataTable
        key={activeTab}
        data={eventData ?? []}
        pinnedKeys={['marketInfo', 'status']}
        columns={eventManagementColumns}
        enableAccordion={true}
        actionKeys={['actions', 'betConfig']}
        enableSelection={false}
        renderSubRow={(rowData) => (
          <MarketAccordionRow
            eventId={rowData?.id}
            setActiveModal={setActiveModal}
            setSelectedMarket={setSelectedMarket}
            canUpdateEvent={canUpdateEvent}
          />
        )}
        variant="default"
        accordionPosition={1}
        isLoading={isLoading || isFetching}
      />

      <div className="py-8">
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
      </div>

      <Modal
        open={!!activeModal}
        onOpenChange={closeModal}
        title={
          activeModal === 'confirm'
            ? `Bet Suspended- ${selectedEvent?.name}`
            : `Bet Setting- ${event?.name}`
        }
        closeBtn={<X />}
        style={width}
      >
        {activeModal === 'confirm' && selectedEvent && (
          <BetSuspended
            onCancel={closeModal}
            suspendedEvent={selectedEvent}
            onConfirm={handleConfirmBetSuspended}
            isSuspendLoading={isSuspendLoading}
          />
        )}
        {activeModal === 'bet-config' && event && (
          <BetConfigModal event={event} onCancel={closeModal} />
        )}
      </Modal>
    </div>
  );
};

export default EventManagement;
