import { useMemo, useState } from 'react';
import { Check, Plus, Upload, User, Users } from 'lucide-react';
import { useEcoTrack } from '../context/EcoTrackContext';
import type { ActivityRecord } from '../lib/types';
import { Avatar } from '../components/Avatar';
import { CreateTeamModal } from '../components/CreateTeamModal';
import { SubmissionModal } from '../components/SubmissionModal';
import { WorkspaceShell } from '../components/WorkspaceShell';

export function ActivitiesAndTeams() {
  const {
    activities,
    teams,
    joinedActivityIds,
    mySubmissions,
    myTeam,
    joinActivity,
    joinTeamByCode,
  } = useEcoTrack();

  const [participationFilter, setParticipationFilter] = useState<'all' | 'individual' | 'team'>('all');
  const [topicFilter, setTopicFilter] = useState<'all' | 'recycling' | 'electricity'>('all');
  const [teamCode, setTeamCode] = useState('');
  const [joiningTeam, setJoiningTeam] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState<ActivityRecord | null>(null);
  const [createTeamOpen, setCreateTeamOpen] = useState(false);

  const individualActivities = useMemo(
    () => activities.filter((a) => a.type === 'individual'),
    [activities],
  );
  const teamActivities = useMemo(
    () => activities.filter((a) => a.type === 'team'),
    [activities],
  );

  const individualJoinedCount = useMemo(
    () => individualActivities.filter((a) => joinedActivityIds.includes(a.id)).length,
    [individualActivities, joinedActivityIds],
  );
  const teamJoinedCount = useMemo(
    () => teamActivities.filter((a) => joinedActivityIds.includes(a.id)).length,
    [teamActivities, joinedActivityIds],
  );

  const individualSubmissionCount = useMemo(() => {
    const teamIds = new Set(teamActivities.map((a) => a.id));
    return mySubmissions.filter((s) => !teamIds.has(s.activityId)).length;
  }, [mySubmissions, teamActivities]);

  const teamSubmissionCount = useMemo(() => {
    const teamIds = new Set(teamActivities.map((a) => a.id));
    return mySubmissions.filter((s) => teamIds.has(s.activityId)).length;
  }, [mySubmissions, teamActivities]);

  const visibleActivities = useMemo(() => {
    return activities.filter((a) => {
      if (participationFilter !== 'all' && a.type !== participationFilter) return false;
      if (topicFilter === 'recycling') {
        return a.category.toLowerCase().includes('recycl') || a.category.toLowerCase().includes('waste');
      }
      if (topicFilter === 'electricity') {
        return a.category.toLowerCase().includes('electr') || a.category.toLowerCase().includes('energy');
      }
      return true;
    });
  }, [activities, participationFilter, topicFilter]);

  const handleJoinTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    setJoiningTeam(true);
    try {
      const ok = await joinTeamByCode(teamCode);
      if (ok) setTeamCode('');
    } finally {
      setJoiningTeam(false);
    }
  };

  return (
    <WorkspaceShell
      title="Individual & Team Participation"
      subtitle="Check your individual and team progress across recycling and electricity-saving actions"
    >
      {/* Quick Individual vs Team Participation Checker */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
        <button
          type="button"
          onClick={() =>
            setParticipationFilter((prev) => (prev === 'individual' ? 'all' : 'individual'))
          }
          className={`rounded-[20px] border p-5 text-left shadow-sm transition-all flex items-center justify-between gap-4 cursor-pointer ${
            participationFilter === 'individual'
              ? 'bg-light-secondary-container/45 dark:bg-dark-secondary-container border-light-primary dark:border-dark-primary'
              : 'bg-light-surface-container-lowest dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary/60'
          }`}
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <span className="w-11 h-11 rounded-[14px] bg-light-secondary-container text-deep-forest inline-flex items-center justify-center shrink-0">
              <User className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <p className="font-headline text-[16px] font-bold text-deep-forest dark:text-dark-on-surface">
                Individual Participation
              </p>
              <p className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {individualJoinedCount}/{individualActivities.length} joined · {individualSubmissionCount} logs submitted
              </p>
            </div>
          </div>
          <span className="font-mono text-[12px] font-semibold text-light-primary dark:text-dark-primary shrink-0">
            {participationFilter === 'individual' ? 'Filtered' : 'Check'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setParticipationFilter((prev) => (prev === 'team' ? 'all' : 'team'))}
          className={`rounded-[20px] border p-5 text-left shadow-sm transition-all flex items-center justify-between gap-4 cursor-pointer ${
            participationFilter === 'team'
              ? 'bg-light-tertiary-container/50 dark:bg-dark-secondary-container border-light-primary dark:border-dark-primary'
              : 'bg-light-surface-container-lowest dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary/60'
          }`}
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <span className="w-11 h-11 rounded-[14px] bg-light-tertiary-container text-deep-forest inline-flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <p className="font-headline text-[16px] font-bold text-deep-forest dark:text-dark-on-surface truncate">
                Team Participation {myTeam ? `· ${myTeam.name}` : ''}
              </p>
              <p className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {teamJoinedCount}/{teamActivities.length} joined · {teamSubmissionCount} logs
                {myTeam ? ` · ${myTeam.totalPoints.toLocaleString()} team pts` : ' · Not in a team yet'}
              </p>
            </div>
          </div>
          <span className="font-mono text-[12px] font-semibold text-light-primary dark:text-dark-primary shrink-0">
            {participationFilter === 'team' ? 'Filtered' : 'Check'}
          </span>
        </button>
      </section>

      {/* Open Activities Grid */}
      <section className="flex flex-col gap-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h2 className="font-headline text-[18px] font-semibold text-deep-forest dark:text-dark-on-surface">
              Open Campus Actions
            </h2>
            <p className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Showing {visibleActivities.length} of {activities.length} actions
              {participationFilter !== 'all' ? ` · ${participationFilter === 'individual' ? 'Individual only' : 'Team only'}` : ''}
              {topicFilter !== 'all' ? ` · ${topicFilter === 'recycling' ? 'Recycling' : 'Electricity'}` : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="tablist"
              aria-label="Filter by participation type"
              className="inline-flex p-1 rounded-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant gap-1"
            >
              {(
                [
                  { id: 'all', label: `All (${activities.length})` },
                  { id: 'individual', label: `Individual (${individualActivities.length})` },
                  { id: 'team', label: `Team (${teamActivities.length})` },
                ] as const
              ).map((tab) => {
                const active = participationFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setParticipationFilter(tab.id)}
                    className={`px-3 py-1.5 rounded-full font-label text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-deep-forest'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div
              role="tablist"
              aria-label="Filter by sustainability topic"
              className="inline-flex p-1 rounded-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant gap-1"
            >
              {(
                [
                  { id: 'all', label: 'All Topics' },
                  { id: 'recycling', label: 'Recycling' },
                  { id: 'electricity', label: 'Electricity' },
                ] as const
              ).map((tab) => {
                const active = topicFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setTopicFilter(tab.id)}
                    className={`px-3 py-1.5 rounded-full font-label text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? tab.id === 'electricity'
                          ? 'bg-light-tertiary text-pure-white'
                          : 'bg-deep-forest text-fresh-mint'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-deep-forest'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 items-stretch">
          {visibleActivities.map((act) => {
            const joined = joinedActivityIds.includes(act.id);
            const isEnergy =
              act.category.toLowerCase().includes('electr') ||
              act.category.toLowerCase().includes('energy');
            return (
              <article
                key={act.id}
                className="rounded-[20px] bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-6 shadow-sm flex flex-col justify-between gap-4"
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2 text-[12px]">
                    <span className="inline-flex items-center gap-1.5 font-label font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant capitalize">
                      {act.type === 'team' ? (
                        <Users className={`w-3.5 h-3.5 ${isEnergy ? 'text-light-tertiary dark:text-dark-tertiary' : 'text-emerald'}`} />
                      ) : (
                        <User className={`w-3.5 h-3.5 ${isEnergy ? 'text-light-tertiary dark:text-dark-tertiary' : 'text-emerald'}`} />
                      )}
                      {act.type} · {act.category}
                    </span>
                    <span className={`font-mono font-semibold tabular-nums ${isEnergy ? 'text-light-tertiary dark:text-dark-tertiary' : 'text-light-primary dark:text-dark-primary'}`}>
                      +{act.points} pts
                    </span>
                  </div>
                  <h3 className="font-title text-[16px] font-semibold text-deep-forest dark:text-dark-on-surface">
                    {act.title}
                  </h3>
                  <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {act.description}
                  </p>
                  <p className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {act.location} · {act.co2Kg} kg CO₂
                  </p>
                </div>

                <footer className="pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-2">
                  <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {act.endsLabel}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedActivity(act)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-light-outline-variant dark:border-dark-outline-variant text-deep-forest dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high font-label text-[12px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Evidence</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void joinActivity(act)}
                      className={`inline-flex items-center gap-1 px-4 py-2 rounded-full font-label text-[12px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        joined
                          ? 'bg-deep-forest text-fresh-mint'
                          : 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-emerald'
                      }`}
                    >
                      {joined && <Check className="w-3.5 h-3.5" />}
                      <span>{joined ? 'Joined' : 'Join Activity'}</span>
                    </button>
                  </div>
                </footer>
              </article>
            );
          })}
        </div>
      </section>

      {/* Team Management Section */}
      <section className="flex flex-col gap-4 pt-2">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-headline text-[18px] font-semibold text-deep-forest dark:text-dark-on-surface">
              Campus Sustainability Teams
            </h2>
            <p className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Join with a 6-character team code or create your own squad
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <form onSubmit={(e) => void handleJoinTeam(e)} className="flex items-center gap-2">
              <input
                type="text"
                maxLength={12}
                value={teamCode}
                onChange={(e) => setTeamCode(e.target.value.toUpperCase())}
                placeholder="Enter code (e.g. ECO-742)"
                aria-label="Team joining code"
                className="w-48 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-4 py-2 font-mono text-[13px] text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              />
              <button
                type="submit"
                disabled={joiningTeam}
                className="px-4 py-2 rounded-full bg-deep-forest text-fresh-mint font-label text-[12px] font-semibold hover:bg-emerald disabled:opacity-60 transition-colors whitespace-nowrap cursor-pointer"
              >
                {joiningTeam ? 'Joining...' : 'Join Team'}
              </button>
            </form>

            <button
              type="button"
              onClick={() => setCreateTeamOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[12px] font-semibold hover:bg-emerald transition-colors whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Team</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {teams.map((team) => {
            const isMine = myTeam?.id === team.id;
            const pct = Math.min(100, Math.max(8, Math.round((team.totalPoints / Math.max(1, team.goalPoints)) * 100)));
            return (
              <article
                key={team.id}
                className="rounded-[20px] bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-6 shadow-sm flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-title text-[16px] font-semibold text-deep-forest dark:text-dark-on-surface truncate">
                      {team.name}
                    </h3>
                    <p className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      {team.memberCount} members · {isMine ? 'Your Team' : team.department}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-[6px] bg-light-surface-container dark:bg-dark-surface-container-high font-mono text-[12px] font-semibold text-deep-forest dark:text-dark-on-surface shrink-0">
                    {team.code}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <div className="flex -space-x-2">
                    {(team.memberAvatars && team.memberAvatars.length > 0
                      ? team.memberAvatars
                      : [{ name: team.name, src: '' }]
                    ).map((m) => (
                      <Avatar
                        key={m.name}
                        name={m.name}
                        src={m.src}
                        sizeClass="w-8 h-8"
                        ringClass="ring-2 ring-pure-white dark:ring-dark-surface-container"
                      />
                    ))}
                  </div>
                  <span className="font-mono text-[13px] font-semibold text-light-primary dark:text-dark-primary tabular-nums">
                    {team.totalPoints.toLocaleString()} pts
                  </span>
                </div>

                <div className="w-full h-2.5 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-highest overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <SubmissionModal activity={selectedActivity} onClose={() => setSelectedActivity(null)} />
      <CreateTeamModal open={createTeamOpen} onClose={() => setCreateTeamOpen(false)} />
    </WorkspaceShell>
  );
}
