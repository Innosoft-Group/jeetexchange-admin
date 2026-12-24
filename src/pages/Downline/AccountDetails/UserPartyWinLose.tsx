import { useParams } from 'react-router-dom';
import PartyWinLose from '@/pages/Reports/PartyWinLose';

const UserPartyWinLose = () => {
  const { memberid, uplineId } = useParams();

  return <PartyWinLose userId={memberid} path={uplineId} />;
};

export default UserPartyWinLose;
