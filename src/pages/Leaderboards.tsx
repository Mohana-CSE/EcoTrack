import { useMemo, useState } from 'react';
import { useEcoTrack } from '../context/EcoTrackContext';
import { BASELINE_DEPARTMENT_TOTALS } from '../lib/campusData';
import { Avatar } from '../components/Avatar';
import { WorkspaceShell } from '../components/WorkspaceShell';

type Scope = 'individual' | 'teams' | 'departments';
type Timeframe = 'term' | 'month' | 'week';

const TIMEFRAME_FACTOR: Record<Timeframe, number> = {
  term: 1,
  month: 0.36,
  week: 0.12,
};

export function Leaderboards() {
  const {
    leaderboardProfiles,
    teams,
    navigate,
    firebaseUser,
    activeDisplayName,
  } = useEcoTrack();
  const [scope, setScope] = useState<Scope>('individual');
  const [timeframe, setTimeframe] = useState<Timeframe>('term');

  const factor = TIMEFRAME_FACTOR[timeframe];

  const scaledIndividuals = useMemo(
    () =>
      leaderboardProfiles
        .map((p) => ({
          ...p,
          displayPoints: Math.round(p.ecoPoints * factor),
        }))
        .sort((a, b) => b.displayPoints - a.displayPoints),
    [leaderboardProfiles, factor],
  );

  const scaledTeams = useMemo(
    () =>
      teams
        .map((t) => ({
          ...t,
          displayPoints: Math.round(t.totalPoints * factor),
        }))
        .sort((a, b) => b.displayPoints - a.displayPoints),
    [teams, factor],
  );

  const departmentRankings = useMemo(() => {
    const totals = new Map<string, number>();
    BASELINE_DEPARTMENT_TOTALS.forEach((d) => totals.set(d.name, d.points));
    leaderboardProfiles
      .filter((p) => !p.isBaseline)
      .forEach((p) => {
        totals.set(p.department, (totals.get(p.department) || 0) + p.ecoPoints);
      });
    return Array.from(totals.entries())
      .map(([name, pts]) => ({ name, displayPoints: Math.round(pts * factor) }))
      .sort((a, b) => b.displayPoints - a.displayPoints);
  }, [leaderboardProfiles, factor]);

  const top3 = scaledIndividuals.slice(0, 3);
  const restIndividuals = scaledIndividuals.slice(3);

  return (
    <WorkspaceShell
      title="Campus Leaderboards"
      subtitle="Top sustainability contributors across individuals, teams, and departments"
      ctaLabel="Earn Points"
      onCtaClick={() => navigate('challenges')}
    >
      {/* Tabs & Timeframe */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Leaderboard scope"
          className="inline-flex p-1 rounded-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant gap-1"
        >
          {(
            [
              ['individual', 'Individual'],
              ['teams', 'Teams'],
              ['departments', 'Departments'],
            ] as const
          ).map(([key, label]) => {
            const active = scope === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setScope(key)}
                className={`px-4 py-2 rounded-full font-label text-[12px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-deep-forest'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <select
          aria-label="Timeframe filter"
          value={timeframe}
          onChange={(e) => setTimeframe(e.target.value as Timeframe)}
          className="rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-4 py-2 font-label text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-light-primary"
        >
          <option value="term">Fall Semester 2026</option>
          <option value="month">This Month</option>
          <option value="week">This Week</option>
        </select>
      </div>

      {/* Individual Panel */}
      {scope === 'individual' && (
        <section className="flex flex-col gap-6">
          {/* Podium Top 3 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            {top3[1] && (
              <article className="order-2 md:order-1 rounded-[28px] bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-6 shadow-sm flex flex-col items-center text-center gap-2.5">
                <span className="font-mono text-[13px] font-semibold text-deep-forest dark:text-dark-on-surface">
                  #2
                </span>
                <Avatar
                  name={top3[1].displayName}
                  src={top3[1].avatarUrl}
                  sizeClass="w-16 h-16"
                  ringClass="ring-4 ring-light-secondary-container"
                />
                <h2 className="font-title text-[16px] font-semibold text-deep-forest dark:text-dark-on-surface">
                  {top3[1].displayName}
                </h2>
                <p className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {top3[1].department}
                </p>
                <p className="font-headline text-[22px] font-bold text-light-primary dark:text-dark-primary tabular-nums">
                  {top3[1].displayPoints.toLocaleString()} pts
                </p>
              </article>
            )}

            {top3[0] && (
              <article className="order-1 md:order-2 rounded-[28px] bg-gradient-to-br from-deep-forest via-[#0D4F6C] to-emerald text-pure-white p-8 shadow-md flex flex-col items-center text-center gap-2.5">
                <span className="font-mono text-[13px] font-semibold text-light-lime">
                  #1 Champion
                </span>
                <Avatar
                  name={top3[0].displayName}
                  src={top3[0].avatarUrl}
                  sizeClass="w-20 h-20"
                  ringClass="ring-4 ring-light-lime"
                />
                <h2 className="font-headline text-[18px] font-semibold text-pure-white">
                  {top3[0].displayName}
                </h2>
                <p className="font-body text-[12px] text-fresh-mint">
                  {top3[0].department}
                </p>
                <p className="font-headline text-[28px] font-bold text-light-lime tabular-nums">
                  {top3[0].displayPoints.toLocaleString()} pts
                </p>
              </article>
            )}

            {top3[2] && (
              <article className="order-3 rounded-[28px] bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-6 shadow-sm flex flex-col items-center text-center gap-2.5">
                <span className="font-mono text-[13px] font-semibold text-deep-forest dark:text-dark-on-surface">
                  #3
                </span>
                <Avatar
                  name={top3[2].displayName}
                  src={top3[2].avatarUrl}
                  sizeClass="w-16 h-16"
                  ringClass="ring-4 ring-light-tertiary-container"
                />
                <h2 className="font-title text-[16px] font-semibold text-deep-forest dark:text-dark-on-surface">
                  {top3[2].displayName}
                </h2>
                <p className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {top3[2].department}
                </p>
                <p className="font-headline text-[22px] font-bold text-light-primary dark:text-dark-primary tabular-nums">
                  {top3[2].displayPoints.toLocaleString()} pts
                </p>
              </article>
            )}
          </div>

          {/* Remaining Ranked List */}
          <div className="rounded-[20px] bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant divide-y divide-light-outline-variant dark:divide-dark-outline-variant shadow-sm overflow-hidden">
            {restIndividuals.map((person, idx) => {
              const isYou = firebaseUser
                ? person.uid === firebaseUser.uid
                : person.displayName === activeDisplayName;
              return (
                <div
                  key={person.uid}
                  className={`p-4 sm:p-5 flex items-center justify-between gap-4 ${
                    isYou
                      ? 'bg-light-secondary-container/40 dark:bg-dark-surface-container-high'
                      : ''
                  }`}
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <span className="font-mono text-[13px] font-semibold text-deep-forest dark:text-dark-on-surface w-8 tabular-nums shrink-0">
                      #{idx + 4}
                    </span>
                    <Avatar name={person.displayName} src={person.avatarUrl} sizeClass="w-10 h-10" />
                    <div className="min-w-0">
                      <p className="font-title text-[16px] font-semibold text-deep-forest dark:text-dark-on-surface truncate">
                        {person.displayName}
                        {isYou ? ' (You)' : ''}
                      </p>
                      <p className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate tabular-nums">
                        {person.department} · {person.streakDays}-day streak
                      </p>
                    </div>
                  </div>
                  <span
                    className={`font-mono text-[13px] font-semibold tabular-nums shrink-0 ${
                      isYou
                        ? 'text-light-primary dark:text-dark-primary'
                        : 'text-deep-forest dark:text-dark-on-surface'
                    }`}
                  >
                    {person.displayPoints.toLocaleString()} pts
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Teams Panel */}
      {scope === 'teams' && (
        <section className="rounded-[20px] bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant divide-y divide-light-outline-variant dark:divide-dark-outline-variant shadow-sm overflow-hidden">
          {scaledTeams.map((team, idx) => (
            <div key={team.id} className="p-4 sm:p-5 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="font-title text-[16px] font-semibold text-deep-forest dark:text-dark-on-surface truncate">
                  #{idx + 1} {team.name}
                </p>
                <p className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  {team.department} · {team.memberCount} members · {team.code}
                </p>
              </div>
              <span
                className={`font-mono text-[13px] font-semibold tabular-nums shrink-0 ${
                  idx === 0
                    ? 'text-light-primary dark:text-dark-primary'
                    : 'text-deep-forest dark:text-dark-on-surface'
                }`}
              >
                {team.displayPoints.toLocaleString()} pts
              </span>
            </div>
          ))}
        </section>
      )}

      {/* Departments Panel */}
      {scope === 'departments' && (
        <section className="rounded-[20px] bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant divide-y divide-light-outline-variant dark:divide-dark-outline-variant shadow-sm overflow-hidden">
          {departmentRankings.map((dept, idx) => (
            <div key={dept.name} className="p-4 sm:p-5 flex items-center justify-between gap-4">
              <span className="font-title text-[16px] font-semibold text-deep-forest dark:text-dark-on-surface truncate">
                #{idx + 1} {dept.name}
              </span>
              <span
                className={`font-mono text-[13px] font-semibold tabular-nums shrink-0 ${
                  idx === 0
                    ? 'text-light-primary dark:text-dark-primary'
                    : 'text-deep-forest dark:text-dark-on-surface'
                }`}
              >
                {dept.displayPoints.toLocaleString()} pts
              </span>
            </div>
          ))}
        </section>
      )}
    </WorkspaceShell>
  );
}
