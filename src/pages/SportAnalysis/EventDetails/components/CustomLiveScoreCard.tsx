import { FaBullhorn } from 'react-icons/fa';
import Marquee from 'react-fast-marquee';
import { cn } from '@/utils';
import { useGetAnalysisLiveScorecardQuery } from '../../api/sportAnalysisApi';
import { LiveScorecardInnings } from '../../types';

interface CustomLiveScoreCardProps {
  eventId: number;
}

const formatBatsmanName = (name: string) => {
  const clean = name.replace(/\*$/, '').trim();
  const parts = clean.split(' ').filter(Boolean);
  if (parts.length < 2) return clean;
  return `${parts[0]?.charAt(0) ?? ''} ${parts.slice(1).join(' ')}`;
};

const getBallStyle = (ball: string) => {
  const value = ball.trim().toUpperCase();
  const base =
    'flex h-5 w-5 shrink-0 items-center justify-center rounded-[6px] text-[10px] font-bold text-white md:h-6 md:w-6 md:text-xs';

  if (value === 'W') return cn(base, 'bg-red-600');
  if (value === '4') return cn(base, 'bg-[#FEC733] !text-black');
  if (value === '6') return cn(base, 'bg-green-600');
  return cn(base, 'bg-black');
};

// Same live scorecard used on the customer-facing site's game details page,
// driven by the same /events/raw-scorecard endpoint.
const CustomLiveScoreCard = ({ eventId }: CustomLiveScoreCardProps) => {
  const { data } = useGetAnalysisLiveScorecardQuery(eventId, {
    skip: !eventId,
    pollingInterval: 1000,
  });

  const info =
    data?.scorecard?.data && !Array.isArray(data.scorecard.data) ? data.scorecard.data : undefined;
  const firstCircleText = info?.first_circle
    ? info.first_circle.toLowerCase() === 'ball'
      ? 'Ball Chalu'
      : info.first_circle
    : undefined;

  if (!data?.scorecard?.status || !info) return null;

  const isMatchNotStarted = !info.batting_team && !info.toss;

  if (isMatchNotStarted) {
    const preMatchMessage = info.first_circle || 'Match will start soon';

    return (
      <div
        style={{ fontFamily: 'calibri' }}
        className="relative m-auto flex min-h-[90px] w-full items-center justify-between overflow-hidden rounded-[10px] bg-black px-4 py-3 md:px-8"
      >
        <img
          src="/images/delayBg.png"
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-70"
        />
        <div className="absolute inset-0 bg-black/30" />

        <div className="relative z-10 flex flex-col items-center gap-1">
          <img
            src={info.team_a_img}
            alt={info.team_a_short}
            className="h-10 w-10 shrink-0 rounded-full bg-white object-contain p-0.5"
            onError={(e) => (e.currentTarget.style.visibility = 'hidden')}
          />
          <span className="whitespace-nowrap text-xs font-bold text-white">
            {info.team_a_short}
          </span>
        </div>

        <p className="relative z-10 px-2 text-center text-base font-bold text-[#7ec8f2] md:text-lg">
          {preMatchMessage}
        </p>

        <div className="relative z-10 flex flex-col items-center gap-1">
          <img
            src={info.team_b_img}
            alt={info.team_b_short}
            className="h-10 w-10 shrink-0 rounded-full bg-white object-contain p-0.5"
            onError={(e) => (e.currentTarget.style.visibility = 'hidden')}
          />
          <span className="whitespace-nowrap text-xs font-bold text-white">
            {info.team_b_short}
          </span>
        </div>
      </div>
    );
  }

  const isTeamABatting = String(info.team_a_id) === String(info.batting_team);

  const battingShort = isTeamABatting ? info.team_a_short : info.team_b_short;
  const battingImg = isTeamABatting ? info.team_a_img : info.team_b_img;
  const battingScoreMap = isTeamABatting ? info.team_a_score : info.team_b_score;

  const nonBattingShort = isTeamABatting ? info.team_b_short : info.team_a_short;
  const nonBattingImg = isTeamABatting ? info.team_b_img : info.team_a_img;
  const nonBattingScoreMap = isTeamABatting ? info.team_b_score : info.team_a_score;
  const nonBattingScores = isTeamABatting ? info.team_b_scores : info.team_a_scores;
  const nonBattingOver = isTeamABatting ? info.team_b_over : info.team_a_over;

  const currentInnings = battingScoreMap?.[info.current_inning] as LiveScorecardInnings | undefined;
  const overs = currentInnings?.over ?? '0';

  const bowler = info.bolwer;

  const prevInningKey = Object.keys(nonBattingScoreMap ?? {}).find((key) => key !== 'team_id');
  const prevInnings = prevInningKey
    ? (nonBattingScoreMap[prevInningKey] as LiveScorecardInnings)
    : undefined;

  const hasNonBattingScore = Boolean(nonBattingScores);

  return (
    <div style={{ fontFamily: 'calibri' }} className="m-auto w-full">
      <div className="relative flex min-h-[60px] w-full items-stretch overflow-hidden rounded-[50px] bg-[#e5e5e5] text-black shadow-[inset_0_0_10px_2px_#acacac]">
        <div className="relative z-10 flex w-full items-stretch">
          {/* Batting team block */}
          <div className="flex shrink-0 items-center gap-2 px-1 text-white md:px-3">
            <img
              src={battingImg}
              alt={battingShort}
              className="h-10 w-10 shrink-0 rounded-full bg-white object-contain p-0.5"
              onError={(e) => (e.currentTarget.style.visibility = 'hidden')}
            />
          </div>
          <div className="flex flex-1 items-center justify-center overflow-hidden rounded-[50px] xl:justify-start xl:bg-white">
            <div
              style={{
                backgroundImage: 'linear-gradient(rgb(255, 255, 250), rgb(0, 0, 0))',
                padding: '3px 15px',
              }}
              className="h-full min-h-[60px] rounded-[50px] text-white"
            >
              <div className="flex items-center gap-1 md:gap-3">
                <div className="flex flex-col leading-tight">
                  <span className="whitespace-nowrap text-[14px] lg:text-[15px] xl:text-[17px]">
                    {nonBattingShort} <span className="ml-1">V</span>
                  </span>
                </div>

                <div className="flex items-baseline gap-1.5 rounded-[10px] bg-white px-2 py-[3px] text-[14px] text-black lg:text-[15px] xl:text-[17px]">
                  <span className="whitespace-nowrap font-bold">
                    {battingShort} {currentInnings?.score ?? 0}/{currentInnings?.wicket ?? 0}
                  </span>
                </div>
                <div className="whitespace-nowrap text-[14px] xl:text-[15px]">{overs} OVER</div>
              </div>

              <div className="!text-[13px] !xl:text-[14px] flex items-center justify-between">
                <p className="whitespace-nowrap">CRR {info.curr_rate}</p>
                <p className="whitespace-nowrap">{prevInnings && ` RR ${info.rr_rate}`}</p>
                <div>
                  {prevInnings && Boolean(info.target) && (
                    <p className="whitespace-nowrap xl:hidden">
                      Target <span className="text-[16px] text-[#00ffea]">{info.target}</span>
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Batsmen */}
            <div className="hidden shrink-0 flex-col justify-center gap-0.5 border-r-2 border-[#5d5d5d] px-3 text-blue-900 xl:flex">
              {info.batsman?.map((b, index) => (
                <div
                  key={b.player_id}
                  className="flex items-center gap-2 text-[14px] font-bold lg:text-[15px] xl:text-[17px]"
                  style={index === 0 ? { borderBottom: '2px solid #8b8a94' } : undefined}
                >
                  <span className="flex w-[80px] shrink-0 items-center gap-1 md:w-[100px]">
                    <span className="truncate">{formatBatsmanName(b.name)}</span>
                    {Boolean(b.strike_status) && (
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-green-600" />
                    )}
                  </span>
                  <span className="w-5 shrink-0 text-right">{b.run}</span>
                  <span className="w-6 shrink-0 text-right text-gray-500">{b.ball}</span>
                </div>
              ))}
            </div>
            <div className="relative hidden h-full flex-1 flex-col justify-center overflow-hidden px-2 xl:flex">
              {bowler && bowler?.name !== '-' && (
                <div className="flex items-center justify-between whitespace-nowrap border-b-2 border-[#8b8a94] text-[14px] font-bold lg:text-[15px] xl:text-[17px]">
                  <p className="text-blue-900">{formatBatsmanName(bowler.name)}</p>{' '}
                  <div>
                    <span className="text-black">
                      {bowler.wicket}-{bowler.run}
                    </span>{' '}
                    <span className="text-gray-500">{bowler.over}</span>
                  </div>
                </div>
              )}
              {(info.result || (prevInnings && info.need_run_ball) || info.toss) && (
                <Marquee speed={50} className="bg-white px-2 text-[14px] font-semibold text-black">
                  <FaBullhorn className="ml-20 mr-1 inline shrink-0" />
                  {info.result || (prevInnings && info.need_run_ball) || info.toss}
                </Marquee>
              )}
            </div>
          </div>

          {/* Non-batting team block */}
          <div className="flex shrink-0 items-center gap-2 pl-1 pr-1 md:pl-3 md:pr-2">
            <div className="hidden flex-col items-center leading-tight xl:flex">
              <span className="whitespace-nowrap text-[13px] font-semibold">{nonBattingShort}</span>
              {hasNonBattingScore ? (
                <>
                  <span className="whitespace-nowrap text-[13px] font-bold">
                    {nonBattingScores}
                  </span>
                  <span className="whitespace-nowrap text-[13px] font-bold">
                    ({nonBattingOver})
                  </span>
                </>
              ) : (
                <span className="whitespace-nowrap text-[13px] font-bold">Yet to bat</span>
              )}
            </div>
            <img
              src={nonBattingImg}
              alt={nonBattingShort}
              className="h-10 w-10 shrink-0 rounded-full bg-white object-contain p-0.5"
              onError={(e) => (e.currentTarget.style.visibility = 'hidden')}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 xl:hidden">
        <div className="flex shrink-0 flex-col justify-center gap-0.5 px-3 text-blue-900">
          {info.batsman?.map((b) => (
            <div
              key={b.player_id}
              className="flex items-center justify-between gap-2 text-[15px] font-bold xl:text-[17px]"
            >
              <p className="flex w-[100px] shrink-0 items-center gap-1">
                <span className="truncate">{formatBatsmanName(b.name)}</span>
                {Boolean(b.strike_status) && (
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-green-600" />
                )}
              </p>
              <p>
                <span className="w-5 shrink-0 text-right">{b.run} </span>
                <span className="w-6 shrink-0 text-right text-gray-500">{b.ball}</span>
              </p>
            </div>
          ))}
        </div>
        <div className="relative h-full flex-1 flex-col justify-center overflow-hidden px-2">
          {bowler && bowler?.name !== '-' && (
            <div className="flex items-center justify-between whitespace-nowrap text-[15px] font-bold xl:text-[17px]">
              <p className="text-blue-900">{formatBatsmanName(bowler.name)}</p>{' '}
              <p>
                <span className="text-black">
                  {bowler.wicket}-{bowler.run}
                </span>{' '}
                <span className="text-gray-500">{bowler.over}</span>
              </p>
            </div>
          )}
          {(info.result || (prevInnings && info.need_run_ball) || info.toss) && (
            <Marquee speed={50} className="bg-white px-2 text-[14px] font-semibold text-black">
              <FaBullhorn className="ml-20 mr-1 inline shrink-0" />
              {info.result || (prevInnings && info.need_run_ball) || info.toss}
            </Marquee>
          )}
        </div>
      </div>

      {info.first_circle && (
        <div className="mx-1 mt-1 flex items-center gap-2 rounded-[10px] bg-black px-3 py-1.5 text-[13px] font-bold text-white md:mx-3 md:text-sm">
          <span className="flex-1 text-center">{firstCircleText}</span>
        </div>
      )}

      {/* Ball by ball */}
      {info.last4overs?.length > 0 && (
        <div className="flex items-center overflow-x-auto rounded-[50px] px-3 pb-2 pt-1">
          <div className="ml-auto flex shrink-0 items-center gap-3">
            {info.last4overs.map((item) => (
              <div key={item.over} className="flex shrink-0 items-center gap-1.5">
                <div className="flex shrink-0 flex-col items-center justify-center leading-tight">
                  <span className="whitespace-nowrap border-b-[3px] border-dotted border-black text-[13px] font-bold text-black">
                    {item.over}ov
                  </span>
                  <span className="text-[11px] font-bold text-black md:text-[13px]">
                    {item.runs}
                  </span>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  {item.balls.map((ball, i) => (
                    <span key={i} className={getBallStyle(ball)}>
                      {ball.toUpperCase() === 'W' ? 'W' : ball}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomLiveScoreCard;
