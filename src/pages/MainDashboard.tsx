import { useMemo, useState } from 'react';
import { Recycle, Star, User, Users, Zap } from 'lucide-react';
import { useEcoTrack } from '../context/EcoTrackContext';
import { WEEKLY_PARTICIPATION_SERIES } from '../lib/campusData';
import { WorkspaceShell } from '../components/WorkspaceShell';

const CHART_POINTS = [
  { x: 55, y: 145 },
  { x: 145, y: 118 },
  { x: 235, y: 126 },
  { x: 325, y: 84 },
  { x: 415, y: 62 },
  { x: 505, y: 48 },
  { x: 595, y: 36 },
];

export function MainDashboard() {
  const {
    navigate,
    activities,
    leaderboardProfiles,
    mySubmissions,
    activeDisplayName,
    activeDepartment,
    activeStreakDays,
    isAuthenticated,
    isFacultyAdmin,
    reviewQueueSubmissions,
    joinedActivityIds,
    myTeam,
  } = useEcoTrack();
  const [selectedDayIndex, setSelectedDayIndex] = useState(6);

  const individualActions = useMemo(() => activities.filter((a) => a.type === 'individual'), [activities]);
  const teamActions = useMemo(() => activities.filter((a) => a.type === 'team'), [activities]);
  const teamIdSet = useMemo(() => new Set(teamActions.map((a) => a.id)), [teamActions]);
  const myIndividualLogs = useMemo(
    () => mySubmissions.filter((s) => !teamIdSet.has(s.activityId)).length,
    [mySubmissions, teamIdSet],
  );
  const myTeamLogs = mySubmissions.length - myIndividualLogs;

  const livePointsDelta = useMemo(
    () =>
      leaderboardProfiles
        .filter((p) => !p.isBaseline)
        .reduce((acc, p) => acc + p.ecoPoints, 0),
    [leaderboardProfiles],
  );
  const liveCo2Delta = useMemo(
    () =>
      leaderboardProfiles
        .filter((p) => !p.isBaseline)
        .reduce((acc, p) => acc + p.co2OffsetKg, 0),
    [leaderboardProfiles],
  );
  const liveUsersDelta = useMemo(
    () => leaderboardProfiles.filter((p) => !p.isBaseline).length,
    [leaderboardProfiles],
  );

  const totalEcoPoints = 148920 + livePointsDelta;
  const totalCo2Kg = 6840 + liveCo2Delta;
  const totalParticipants = 3840 + liveUsersDelta;
  const electricitySavedKwh = 18450 + Math.round(liveCo2Delta * 2.4);
  const itemsRecycled = 14200 + Math.round(livePointsDelta / 12);

  const firstName = activeDisplayName.split(' ')[0] || 'Student';
  const myRank = useMemo(() => {
    const idx = leaderboardProfiles.findIndex((p) => p.displayName === activeDisplayName);
    return idx >= 0 ? idx + 1 : 4;
  }, [leaderboardProfiles, activeDisplayName]);

  const notifications = useMemo(() => {
    const list: Array<{ id: string; title: string; detail: string }> = [];
    if (isFacultyAdmin) {
      const pending = reviewQueueSubmissions.filter((s) => s.status === 'pending').length;
      if (pending > 0) {
        list.push({
          id: 'faculty-pending',
          title: `${pending} Pending Verification${pending === 1 ? '' : 's'}`,
          detail: 'Review student evidence inside My Impact',
        });
      }
    }
    const recentApproved = mySubmissions.find((s) => s.status === 'approved');
    if (recentApproved) {
      list.push({
        id: recentApproved.id,
        title: `${recentApproved.activityTitle} Verified`,
        detail: `+${recentApproved.points} EcoPoints added · ${recentApproved.dateLabel}`,
      });
    }
    list.push(
      {
        id: 'notif-squad',
        title: 'Power Savers Milestone',
        detail: 'Guild reached 4,820 pts · 2h ago',
      },
      {
        id: 'notif-weekly',
        title: 'New Recycling Drive',
        detail: 'Cardboard & E-Waste Drop Week · 5h ago',
      },
    );
    return list.slice(0, 3);
  }, [isFacultyAdmin, reviewQueueSubmissions, mySubmissions]);

  const activePoint = WEEKLY_PARTICIPATION_SERIES[selectedDayIndex];

  return (
    <WorkspaceShell
      title="Campus Sustainability Overview"
      subtitle={`Fall Semester · Week 11 · ${isAuthenticated ? 'Synced Live' : 'Campus Preview'}`}
    >
      {/* Welcome Banner */}
      <section className="stagger-in rounded-[28px] bg-gradient-to-r from-deep-forest via-[#0D4F6C] to-emerald text-pure-white p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-md">
        <div className="flex flex-col gap-1.5">
          <span className="font-label text-[12px] font-semibold text-light-lime">
            Welcome back, {firstName}
          </span>
          <h2 className="font-headline text-[24px] sm:text-[28px] leading-[34px] tracking-[-0.4px] font-bold text-pure-white">
            Your campus saved {electricitySavedKwh.toLocaleString()} kWh & recycled {itemsRecycled.toLocaleString()} items.
          </h2>
          <p className="font-body text-[14px] text-pure-white/90">
            Ranked #{myRank} overall in {activeDepartment} · {activeStreakDays}-day recycling & energy streak.
          </p>
        </div>
        <div className="shrink-0">
          <button
            type="button"
            onClick={() => navigate(isFacultyAdmin ? 'my-impact' : 'activities')}
            className="px-6 py-2.5 rounded-full bg-light-lime text-deep-forest font-label text-[14px] font-bold hover:bg-[#FCD34D] transition-colors whitespace-nowrap shadow-sm cursor-pointer"
          >
            {isFacultyAdmin ? 'Open Admin Queue' : 'Earn More Points'}
          </button>
        </div>
      </section>

      {/* KPI Stat Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch">
        <article className="stagger-in rounded-[20px] bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-6 shadow-sm flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <span className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Total EcoPoints Earned
            </span>
            <span className="w-9 h-9 rounded-[12px] bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container inline-flex items-center justify-center">
              <Star className="w-4 h-4" />
            </span>
          </div>
          <p className="font-headline text-[28px] leading-[34px] font-bold text-deep-forest dark:text-dark-on-surface tabular-nums">
            {totalEcoPoints.toLocaleString()}
          </p>
          <span className="font-body text-[12px] text-light-tertiary dark:text-dark-tertiary font-semibold">
            +14.2% vs last week
          </span>
        </article>

        <article className="stagger-in rounded-[20px] bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-6 shadow-sm flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <span className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Electricity Saved
            </span>
            <span className="w-9 h-9 rounded-[12px] bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container inline-flex items-center justify-center">
              <Zap className="w-4 h-4" />
            </span>
          </div>
          <p className="font-headline text-[28px] leading-[34px] font-bold text-deep-forest dark:text-dark-on-surface tabular-nums">
            {electricitySavedKwh.toLocaleString()} kWh
          </p>
          <span className="font-body text-[12px] text-light-tertiary dark:text-dark-tertiary font-semibold tabular-nums">
            {Math.round(totalCo2Kg).toLocaleString()} kg CO₂ avoided
          </span>
        </article>

        <article className="stagger-in rounded-[20px] bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-6 shadow-sm flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <span className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Items Recycled
            </span>
            <span className="w-9 h-9 rounded-[12px] bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container inline-flex items-center justify-center">
              <Recycle className="w-4 h-4" />
            </span>
          </div>
          <p className="font-headline text-[28px] leading-[34px] font-bold text-deep-forest dark:text-dark-on-surface tabular-nums">
            {itemsRecycled.toLocaleString()}
          </p>
          <span className="font-body text-[12px] text-light-primary dark:text-dark-primary font-semibold">
            74.2% campus waste diverted
          </span>
        </article>

        <article className="stagger-in rounded-[20px] bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-6 shadow-sm flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <span className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Active Students
            </span>
            <span className="w-9 h-9 rounded-[12px] bg-light-info-container dark:bg-dark-info-container text-light-on-info-container dark:text-dark-on-info-container inline-flex items-center justify-center">
              <Users className="w-4 h-4" />
            </span>
          </div>
          <p className="font-headline text-[28px] leading-[34px] font-bold text-deep-forest dark:text-dark-on-surface tabular-nums">
            {totalParticipants.toLocaleString()}
          </p>
          <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Across 14 campus departments
          </span>
        </article>
      </section>

      {/* Quick Individual vs Team Participation Check */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
        <button
          type="button"
          onClick={() => navigate('activities')}
          className="rounded-[20px] bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-5 shadow-sm flex items-center justify-between gap-4 text-left hover:border-light-primary/60 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <span className="w-10 h-10 rounded-[12px] bg-light-secondary-container text-deep-forest inline-flex items-center justify-center shrink-0">
              <User className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <p className="font-title text-[15px] font-semibold text-deep-forest dark:text-dark-on-surface">
                Individual Participation
              </p>
              <p className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {individualActions.filter((a) => joinedActivityIds.includes(a.id)).length}/{individualActions.length} joined · {myIndividualLogs} submitted
              </p>
            </div>
          </div>
          <span className="font-label text-[12px] font-semibold text-light-primary dark:text-dark-primary shrink-0">
            Check
          </span>
        </button>

        <button
          type="button"
          onClick={() => navigate('activities')}
          className="rounded-[20px] bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-5 shadow-sm flex items-center justify-between gap-4 text-left hover:border-light-primary/60 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <span className="w-10 h-10 rounded-[12px] bg-light-tertiary-container text-deep-forest inline-flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <p className="font-title text-[15px] font-semibold text-deep-forest dark:text-dark-on-surface truncate">
                Team Participation {myTeam ? `· ${myTeam.name}` : ''}
              </p>
              <p className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {teamActions.filter((a) => joinedActivityIds.includes(a.id)).length}/{teamActions.length} joined · {myTeamLogs} submitted
                {myTeam ? ` · ${myTeam.code}` : ''}
              </p>
            </div>
          </div>
          <span className="font-label text-[12px] font-semibold text-light-primary dark:text-dark-primary shrink-0">
            Check
          </span>
        </button>
      </section>

      {/* Chart & Notifications */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 rounded-[20px] bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-6 shadow-sm flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-headline text-[18px] font-semibold text-deep-forest dark:text-dark-on-surface">
                Weekly Recycling & Electricity Savings
              </h3>
              <p className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Verified student check-ins (Mon – Sun) · {activePoint.day}: {activePoint.checkIns} logs ({activePoint.co2Kg} kg CO₂ saved)
              </p>
            </div>
            <span className="font-mono text-[12px] font-semibold text-light-primary dark:text-dark-primary tabular-nums">
              {activePoint.checkIns} / day
            </span>
          </div>

          <svg
            viewBox="0 0 640 220"
            className="w-full h-56"
            role="img"
            aria-label="Weekly student participation area chart"
          >
            <defs>
              <linearGradient id="ecoArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10B981" stopOpacity="0.42" />
                <stop offset="55%" stopColor="#0284C7" stopOpacity="0.14" />
                <stop offset="100%" stopColor="#0284C7" stopOpacity="0.02" />
              </linearGradient>
              <linearGradient id="ecoStroke" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#0284C7" />
                <stop offset="55%" stopColor="#059669" />
                <stop offset="100%" stopColor="#F59E0B" />
              </linearGradient>
            </defs>
            <line x1="40" y1="180" x2="610" y2="180" stroke="#C2D3E0" strokeOpacity="0.6" strokeWidth="1" />
            <line x1="40" y1="130" x2="610" y2="130" stroke="#C2D3E0" strokeOpacity="0.38" strokeDasharray="4 4" />
            <line x1="40" y1="80" x2="610" y2="80" stroke="#C2D3E0" strokeOpacity="0.38" strokeDasharray="4 4" />
            <path
              d="M55,145 L145,118 L235,126 L325,84 L415,62 L505,48 L595,36 L595,180 L55,180 Z"
              fill="url(#ecoArea)"
            />
            <polyline
              points="55,145 145,118 235,126 325,84 415,62 505,48 595,36"
              fill="none"
              stroke="url(#ecoStroke)"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {CHART_POINTS.map((pt, idx) => {
              const active = idx === selectedDayIndex;
              return (
                <g
                  key={WEEKLY_PARTICIPATION_SERIES[idx].day}
                  onMouseEnter={() => setSelectedDayIndex(idx)}
                  onClick={() => setSelectedDayIndex(idx)}
                  className="cursor-pointer"
                >
                  <circle cx={pt.x} cy={pt.y} r="14" fill="transparent" />
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={active ? 7 : 4.5}
                    fill={active ? '#F59E0B' : '#0B2545'}
                    stroke={active ? '#FFFFFF' : 'none'}
                    strokeWidth="2.5"
                  />
                  <text
                    x={pt.x}
                    y="202"
                    textAnchor="middle"
                    fill={active ? '#D97706' : '#647B93'}
                    fontSize="12"
                    fontWeight={active ? 700 : 500}
                    fontFamily="Manrope"
                  >
                    {WEEKLY_PARTICIPATION_SERIES[idx].day}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="lg:col-span-4 rounded-[20px] bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-6 shadow-sm flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="font-headline text-[18px] font-semibold text-deep-forest dark:text-dark-on-surface">
              Notifications
            </h3>
            <span className="font-mono text-[12px] font-semibold text-light-primary dark:text-dark-primary tabular-nums">
              {notifications.length}
            </span>
          </div>
          <ul className="flex flex-col gap-2.5">
            {notifications.map((item) => (
              <li
                key={item.id}
                className="rounded-[12px] bg-light-surface-container-low dark:bg-dark-surface-container-high p-3.5 flex flex-col gap-0.5"
              >
                <span className="font-label text-[13px] font-semibold text-deep-forest dark:text-dark-on-surface">
                  {item.title}
                </span>
                <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {item.detail}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Recent Campus Activities */}
      <section className="rounded-[20px] bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-6 shadow-sm flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-headline text-[18px] font-semibold text-deep-forest dark:text-dark-on-surface">
            Recent Campus Activities
          </h3>
          <button
            type="button"
            onClick={() => navigate('activities')}
            className="font-label text-[12px] font-semibold text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
          >
            Browse all activities
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {activities.slice(0, 3).map((act) => (
            <button
              key={act.id}
              type="button"
              onClick={() => navigate('activities')}
              className="rounded-[12px] bg-light-surface-container-low dark:bg-dark-surface-container-high p-4 flex items-center justify-between gap-3 text-left hover:bg-light-surface-container dark:hover:bg-dark-surface-container-highest transition-colors cursor-pointer"
            >
              <div className="min-w-0">
                <p className="font-title text-[15px] font-semibold text-deep-forest dark:text-dark-on-surface truncate">
                  {act.title}
                </p>
                <p className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate mt-0.5">
                  {act.location} · {act.participantCount} students
                </p>
              </div>
              <span className="font-mono text-[13px] font-semibold text-light-primary dark:text-dark-primary tabular-nums shrink-0">
                +{act.points}
              </span>
            </button>
          ))}
        </div>
      </section>
    </WorkspaceShell>
  );
}
