import { useGetScoreCardQuery } from '@/store/api/riskApi';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import useGetBets from './useGetBets';
import { TabItem } from '@/components/ui/tab';

const useRiskDetails = () => {
  const location = useLocation();
  const [activeTab, setActiveTab] = useState<number>(1);
  const [iframeUrl, setIframeUrl] = useState<string | undefined>();
  const [iframeHeight, setIframeHeight] = useState(140);
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const liveScoreRef = useRef(null);
  const stateData = location.state;

  const eventId = Number(stateData?.eventId);
  const marketExternalId = stateData?.marketExternalId;
  const { data } = useGetScoreCardQuery({ eventId });
  const { bets, isLoading } = useGetBets(eventId, marketExternalId);

  const BetListTab: TabItem[] = [
    { id: 1, label: 'Score Card' },
    { id: 2, label: 'Live TV' },
  ];

  const handleTabToggle = (id: number) => {
    setActiveTab(id);

    if (id === 1) {
      setIframeUrl(data?.scorecardUrl);
    } else if (id === 2) {
      setIframeUrl(data?.liveTvUrl);
    }
  };
  const handleSetIframeHeight = useCallback(() => {
    // const height=width<
    setIframeHeight((prev) => {
      if (prev === 140) return 500;
      return 140;
    });
  }, []);
  useEffect(() => {
    if (activeTab === 2) {
      setIframeHeight(200);
    } else {
      setIframeHeight(140);
    }
  }, [iframeUrl]);
  useEffect(() => {
    if (!data) return;
    // default tab = Score Card
    setIframeUrl(data?.scorecardUrl);
  }, [data]);
  const closeModal = useCallback(() => setActiveModal(null), []);
  return {
    BetListTab,
    handleTabToggle,
    iframeUrl,
    iframeHeight,
    liveScoreRef,
    handleSetIframeHeight,
    stateData,
    activeTab,
    bets,
    isLoading,
    eventId,
    activeModal,
    setActiveModal,
    closeModal,
  };
};
export default useRiskDetails;
