import { useMemo, useState } from 'react';
import {
  BatteryCharging,
  Check,
  Database,
  Lock,
  Pencil,
  Recycle,
  ShieldCheck,
  X,
  Zap,
} from 'lucide-react';
import { useEcoTrack } from '../context/EcoTrackContext';
import { DEPARTMENTS, getTierInfo, YEAR_LEVELS } from '../lib/campusData';
import type { SubmissionRecord } from '../lib/types';
import { Avatar } from '../components/Avatar';
import { WorkspaceShell } from '../components/WorkspaceShell';

export function StudentDashboard() {
  const {
    isAuthenticated,
    isFacultyAdmin,
    activeDisplayName,
    activeDepartment,
    activeYearLevel,
    activeAvatarUrl,
    activeEcoPoints,
    activeCompletedCount,
    activeCo2OffsetKg,
    activePendingCount,
    activeTeamName,
    activities,
    mySubmissions,
    reviewQueueSubmissions,
    reviewSubmission,
    updateMyProfile,
    catalogSeeded,
    seeding,
    seedCampusCatalog,
    navigate,
  } = useEcoTrack();

  const tier = getTierInfo(activeEcoPoints);
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(activeDisplayName);
  const [editDept, setEditDept] = useState(activeDepartment);
  const [editYear, setEditYear] = useState(activeYearLevel);
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});
  const [busySubId, setBusySubId] = useState<string | null>(null);
  const [queueModeFilter, setQueueModeFilter] = useState<'all' | 'individual' | 'team'>('all');
  const [historyModeFilter, setHistoryModeFilter] = useState<'all' | 'individual' | 'team'>('all');

  const teamActivityIds = useMemo(
    () => new Set(activities.filter((a) => a.type === 'team').map((a) => a.id)),
    [activities],
  );
  const getSubmissionMode = (sub: SubmissionRecord): 'individual' | 'team' =>
    teamActivityIds.has(sub.activityId) ? 'team' : 'individual';

  const badges = [
    {
      title: 'Recycling Hero',
      detail: 'Bottles & cans sorted',
      unlocked: !isAuthenticated || activeCompletedCount >= 1,
      icon: Recycle,
      tone: 'bg-emerald text-pure-white',
    },
    {
      title: 'Lights-Off Saver',
      detail: 'Dorm power check-in',
      unlocked: !isAuthenticated || activeEcoPoints >= 100,
      icon: Zap,
      tone: 'bg-deep-forest text-light-lime',
    },
    {
      title: 'E-Waste Champion',
      detail: 'Batteries recycled',
      unlocked: !isAuthenticated || activeEcoPoints >= 250,
      icon: BatteryCharging,
      tone: 'bg-emerald text-pure-white',
    },
    {
      title: 'Power Audit Captain',
      detail: 'Lab unplug streak',
      unlocked: !isAuthenticated || activeCompletedCount >= 3,
      icon: Zap,
      tone: 'bg-deep-forest text-fresh-mint',
    },
  ];
  const unlockedCount = badges.filter((b) => b.unlocked).length;

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateMyProfile({
      displayName: editName,
      department: editDept,
      yearLevel: editYear,
    });
    setEditing(false);
  };

  const handleReview = async (sub: SubmissionRecord, decision: 'approved' | 'rejected') => {
    setBusySubId(sub.id);
    try {
      await reviewSubmission(sub, decision, reviewNotes[sub.id] || '');
    } finally {
      setBusySubId(null);
    }
  };

  const pendingQueue = useMemo(
    () => reviewQueueSubmissions.filter((s) => s.status === 'pending'),
    [reviewQueueSubmissions],
  );
  const filteredPendingQueue = useMemo(
    () =>
      queueModeFilter === 'all'
        ? pendingQueue
        : pendingQueue.filter((s) => getSubmissionMode(s) === queueModeFilter),
    [pendingQueue, queueModeFilter, teamActivityIds],
  );
  const pendingIndividualCount = useMemo(
    () => pendingQueue.filter((s) => getSubmissionMode(s) === 'individual').length,
    [pendingQueue, teamActivityIds],
  );
  const pendingTeamCount = pendingQueue.length - pendingIndividualCount;

  const historyIndividualCount = useMemo(
    () => mySubmissions.filter((s) => getSubmissionMode(s) === 'individual').length,
    [mySubmissions, teamActivityIds],
  );
  const historyTeamCount = mySubmissions.length - historyIndividualCount;
  const filteredHistory = useMemo(
    () =>
      historyModeFilter === 'all'
        ? mySubmissions
        : mySubmissions.filter((s) => getSubmissionMode(s) === historyModeFilter),
    [mySubmissions, historyModeFilter, teamActivityIds],
  );

  return (
    <WorkspaceShell
      title="Student Impact Profile"
      subtitle={`${activeDepartment} · ${activeYearLevel}`}
    >
      {/* Personal Summary & Tier Progress */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 rounded-[24px] bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-6 shadow-sm flex flex-col justify-between gap-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-4 min-w-0">
              <Avatar
                name={activeDisplayName}
                src={activeAvatarUrl}
                sizeClass="w-16 h-16"
                ringClass="ring-4 ring-fresh-mint"
              />
              <div className="min-w-0">
                <h2 className="font-headline text-[22px] leading-[28px] font-bold text-deep-forest dark:text-dark-on-surface truncate">
                  {activeDisplayName}
                </h2>
                <p className="font-body text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                  Team: {activeTeamName}
                </p>
              </div>
            </div>
            {isAuthenticated && (
              <button
                type="button"
                onClick={() => {
                  setEditName(activeDisplayName);
                  setEditDept(activeDepartment);
                  setEditYear(activeYearLevel);
                  setEditing((prev) => !prev);
                }}
                aria-label="Edit profile"
                className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant hover:text-deep-forest cursor-pointer shrink-0"
              >
                <Pencil className="w-4 h-4" />
              </button>
            )}
          </div>

          {editing ? (
            <form onSubmit={(e) => void handleSaveProfile(e)} className="flex flex-col gap-3">
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                maxLength={80}
                placeholder="Display name"
                className="rounded-[12px] bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 font-body text-[14px] text-light-on-surface dark:text-dark-on-surface"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <select
                  value={editDept}
                  onChange={(e) => setEditDept(e.target.value)}
                  className="rounded-[12px] bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 font-body text-[13px] text-light-on-surface dark:text-dark-on-surface"
                >
                  {DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
                <select
                  value={editYear}
                  onChange={(e) => setEditYear(e.target.value)}
                  className="rounded-[12px] bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 font-body text-[13px] text-light-on-surface dark:text-dark-on-surface"
                >
                  {YEAR_LEVELS.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="px-3.5 py-1.5 rounded-full border border-light-outline-variant text-[12px] font-label font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-full bg-light-primary text-light-on-primary text-[12px] font-label font-semibold cursor-pointer"
                >
                  Save
                </button>
              </div>
            </form>
          ) : (
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-[12px] font-semibold text-deep-forest dark:text-dark-on-surface">
                  {tier.nextName} Tier Progress
                </span>
                <span className="font-mono text-[13px] font-semibold text-light-primary dark:text-dark-primary tabular-nums">
                  {activeEcoPoints.toLocaleString()} / {tier.nextTarget.toLocaleString()} pts
                </span>
              </div>
              <div className="w-full h-3 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-highest overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald to-light-lime transition-all duration-300"
                  style={{ width: `${tier.progressPct}%` }}
                />
              </div>
              <p className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {tier.remaining > 0
                  ? `${tier.remaining.toLocaleString()} EcoPoints away from ${tier.nextName} status`
                  : `${tier.name} status achieved`}
              </p>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4 items-stretch">
          <article className="rounded-[20px] bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-6 shadow-sm flex flex-col justify-between">
            <span className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Personal EcoPoints
            </span>
            <p className="font-headline text-[28px] leading-[34px] font-bold text-deep-forest dark:text-dark-on-surface tabular-nums my-2">
              {activeEcoPoints.toLocaleString()}
            </p>
            <span className="font-body text-[12px] text-light-primary dark:text-dark-primary">
              {activeEcoPoints >= 2500 ? 'Top 5% Campus' : 'Active Contributor'}
            </span>
          </article>

          <article className="rounded-[20px] bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-6 shadow-sm flex flex-col justify-between">
            <span className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Completed Activities
            </span>
            <p className="font-headline text-[28px] leading-[34px] font-bold text-deep-forest dark:text-dark-on-surface tabular-nums my-2">
              {activeCompletedCount}
            </p>
            <span className="font-body text-[12px] text-light-primary dark:text-dark-primary tabular-nums">
              {activeCo2OffsetKg} kg CO₂ offset
            </span>
          </article>

          <article className="rounded-[20px] bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-6 shadow-sm flex flex-col justify-between">
            <span className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Pending Submissions
            </span>
            <p className="font-headline text-[28px] leading-[34px] font-bold text-deep-forest dark:text-dark-on-surface tabular-nums my-2">
              {activePendingCount}
            </p>
            <span className="font-body text-[12px] text-light-warning dark:text-dark-warning">
              {activePendingCount > 0 ? 'Under Review' : 'All caught up'}
            </span>
          </article>
        </div>
      </section>

      {/* Faculty Verification Panel (Visible strictly to Faculty / Admin) */}
      {isFacultyAdmin && (
        <section className="rounded-[20px] bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-6 shadow-sm flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-[12px] bg-deep-forest text-fresh-mint inline-flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </span>
              <div>
                <h3 className="font-headline text-[18px] font-semibold text-deep-forest dark:text-dark-on-surface">
                  Admin Verification Queue
                </h3>
                <p className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Approve or reject recycling & electricity-saving proofs to award verified EcoPoints
                </p>
              </div>
            </div>

            {!catalogSeeded && (
              <button
                type="button"
                disabled={seeding}
                onClick={() => void seedCampusCatalog()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-light-secondary-container text-deep-forest font-label text-[12px] font-semibold hover:opacity-90 disabled:opacity-60 cursor-pointer"
              >
                <Database className="w-3.5 h-3.5" />
                <span>{seeding ? 'Syncing...' : 'Sync Campus Catalog'}</span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div
              role="tablist"
              aria-label="Filter verification queue by participation type"
              className="inline-flex p-1 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant gap-1"
            >
              {(
                [
                  { id: 'all', label: `All (${pendingQueue.length})` },
                  { id: 'individual', label: `Individual (${pendingIndividualCount})` },
                  { id: 'team', label: `Team (${pendingTeamCount})` },
                ] as const
              ).map((tab) => {
                const active = queueModeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setQueueModeFilter(tab.id)}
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
          </div>

          {filteredPendingQueue.length === 0 ? (
            <p className="font-body text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant py-4">
              {pendingQueue.length === 0
                ? 'No student submissions are waiting for verification right now.'
                : `No ${queueModeFilter} submissions are waiting for verification right now.`}
            </p>
          ) : (
            <div className="flex flex-col divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
              {filteredPendingQueue.map((sub) => {
                const mode = getSubmissionMode(sub);
                return (
                  <div key={sub.id} className="py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="min-w-0 flex-1 flex flex-col gap-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-title text-[15px] font-semibold text-deep-forest dark:text-dark-on-surface">
                          {sub.activityTitle}
                        </p>
                        <span
                          className={`font-label text-[11px] font-semibold ${
                            mode === 'team'
                              ? 'text-emerald dark:text-dark-primary'
                              : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                          }`}
                        >
                          {mode === 'team'
                            ? `Team${sub.teamName ? ` · ${sub.teamName}` : ''}`
                            : 'Individual'}
                        </span>
                      </div>
                      <p className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {sub.userName} · {sub.department} · {sub.dateLabel} · +{sub.points} pts
                      </p>
                      <p className="font-body text-[13px] text-light-on-surface dark:text-dark-on-surface mt-1">
                        {sub.description}
                      </p>
                    {sub.evidenceUrl && (
                      <a
                        href={sub.evidenceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="font-body text-[12px] text-light-primary dark:text-dark-primary hover:underline"
                      >
                        View photo evidence link
                      </a>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <input
                      type="text"
                      maxLength={200}
                      value={reviewNotes[sub.id] || ''}
                      onChange={(e) =>
                        setReviewNotes((prev) => ({ ...prev, [sub.id]: e.target.value }))
                      }
                      placeholder="Optional note..."
                      className="rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant px-3 py-1.5 font-body text-[12px] w-44 focus:outline-none focus:border-light-primary"
                    />
                    <button
                      type="button"
                      disabled={busySubId === sub.id}
                      onClick={() => void handleReview(sub, 'approved')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-[12px] font-semibold hover:bg-emerald disabled:opacity-60 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Approve</span>
                    </button>
                    <button
                      type="button"
                      disabled={busySubId === sub.id}
                      onClick={() => void handleReview(sub, 'rejected')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-light-outline-variant dark:border-dark-outline-variant text-light-error dark:text-dark-error font-label text-[12px] font-semibold hover:bg-light-error-container/50 disabled:opacity-60 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Reject</span>
                    </button>
                  </div>
                </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Achievements & Badges */}
      <section className="rounded-[20px] bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-6 shadow-sm flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-headline text-[18px] font-semibold text-deep-forest dark:text-dark-on-surface">
            Achievements & Badges
          </h3>
          <span className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            {unlockedCount} of {badges.length} unlocked
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {badges.map((badge) => {
            const Icon = badge.icon;
            return (
              <div
                key={badge.title}
                className={`rounded-[20px] border p-4 flex items-center gap-3 ${
                  badge.unlocked
                    ? 'bg-light-surface-container-low dark:bg-dark-surface-container-high border-fresh-mint/60 dark:border-dark-primary/30'
                    : 'bg-light-surface-container-lowest dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant opacity-65'
                }`}
              >
                <span
                  className={`w-11 h-11 rounded-full inline-flex items-center justify-center shrink-0 ${
                    badge.unlocked ? badge.tone : 'bg-light-surface-container text-light-on-surface-variant'
                  }`}
                >
                  {badge.unlocked ? <Icon className="w-5 h-5" /> : <Lock className="w-4 h-4" />}
                </span>
                <div className="min-w-0">
                  <p className="font-title text-[15px] font-semibold text-deep-forest dark:text-dark-on-surface truncate">
                    {badge.title}
                  </p>
                  <p className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                    {badge.detail}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Participation History Table */}
      <section className="rounded-[20px] bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-6 shadow-sm flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-headline text-[18px] font-semibold text-deep-forest dark:text-dark-on-surface">
              Participation History
            </h3>
            <p className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {historyIndividualCount} individual · {historyTeamCount} team submission{historyTeamCount === 1 ? '' : 's'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div
              role="tablist"
              aria-label="Filter participation history by type"
              className="inline-flex p-1 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant gap-1"
            >
              {(
                [
                  { id: 'all', label: `All (${mySubmissions.length})` },
                  { id: 'individual', label: `Individual (${historyIndividualCount})` },
                  { id: 'team', label: `Team (${historyTeamCount})` },
                ] as const
              ).map((tab) => {
                const active = historyModeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setHistoryModeFilter(tab.id)}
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
            <button
              type="button"
              onClick={() => navigate('activities')}
              className="font-label text-[12px] font-semibold text-light-primary dark:text-dark-primary hover:underline cursor-pointer whitespace-nowrap"
            >
              Submit new activity
            </button>
          </div>
        </div>

        {filteredHistory.length === 0 ? (
          <div className="py-8 text-center flex flex-col items-center gap-3">
            <p className="font-body text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {mySubmissions.length === 0
                ? 'No participation submissions logged yet. Join an activity to earn your first verified EcoPoints.'
                : `No ${historyModeFilter} submissions logged yet.`}
            </p>
            <button
              type="button"
              onClick={() => navigate('activities')}
              className="px-5 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-[13px] font-semibold hover:bg-emerald cursor-pointer"
            >
              Browse Activities
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant">
                  <th className="py-3 pr-4 font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Activity
                  </th>
                  <th className="py-3 px-4 font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Type
                  </th>
                  <th className="py-3 px-4 font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Date
                  </th>
                  <th className="py-3 px-4 font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Status
                  </th>
                  <th className="py-3 pl-4 font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                    Points
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                {filteredHistory.map((sub) => {
                  const mode = getSubmissionMode(sub);
                  return (
                    <tr key={sub.id} className="hover:bg-light-surface-container-low/50 dark:hover:bg-dark-surface-container-high/40">
                      <td className="py-3.5 pr-4">
                        <p className="font-title text-[15px] font-semibold text-deep-forest dark:text-dark-on-surface">
                          {sub.activityTitle}
                        </p>
                        {sub.reviewNote && (
                          <p className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                            Reviewer: {sub.reviewNote}
                          </p>
                        )}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`font-label text-[12px] font-semibold ${
                            mode === 'team'
                              ? 'text-emerald dark:text-dark-primary'
                              : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                          }`}
                        >
                          {mode === 'team' ? 'Team' : 'Individual'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-body text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums whitespace-nowrap">
                        {sub.dateLabel}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`font-label text-[12px] font-semibold ${
                            sub.status === 'approved'
                              ? 'text-light-primary dark:text-dark-primary'
                              : sub.status === 'rejected'
                                ? 'text-light-error dark:text-dark-error'
                                : 'text-light-warning dark:text-dark-warning'
                          }`}
                        >
                          {sub.status === 'approved'
                            ? 'Verified'
                            : sub.status === 'rejected'
                              ? 'Rejected'
                              : 'Pending'}
                        </span>
                      </td>
                      <td
                        className={`py-3.5 pl-4 font-mono text-[13px] font-semibold text-right tabular-nums whitespace-nowrap ${
                          sub.status === 'approved'
                            ? 'text-light-primary dark:text-dark-primary'
                            : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                        }`}
                      >
                        {sub.status === 'rejected' ? '0' : `+${sub.points}`}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </WorkspaceShell>
  );
}
