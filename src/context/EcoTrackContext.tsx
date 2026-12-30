import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  isSignInWithEmailLink,
  onAuthStateChanged,
  RecaptchaVerifier,
  sendEmailVerification,
  sendPasswordResetEmail,
  sendSignInLinkToEmail,
  signInWithEmailAndPassword,
  signInWithEmailLink,
  signInWithPhoneNumber,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
  type ConfirmationResult,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  googleProvider,
  handleFirestoreError,
  isOfflineFirestoreError,
  OperationType,
  testConnection,
} from '../lib/firebase';
import {
  BASELINE_ACTIVITIES,
  BASELINE_CHALLENGES,
  BASELINE_PEERS,
  BASELINE_SUBMISSIONS,
  BASELINE_TEAMS,
  formatShortDate,
  generateTeamCode,
} from '../lib/campusData';
import { ASSETS } from '../lib/assets';
import type {
  ActivityRecord,
  ChallengeRecord,
  PageRoute,
  PublicProfile,
  SubmissionRecord,
  TeamRecord,
  ToastMessage,
  UserProfile,
} from '../lib/types';

interface SubmitEvidenceInput {
  activityId: string;
  activityTitle: string;
  sourceType: 'activity' | 'challenge';
  points: number;
  co2Kg: number;
  description: string;
  evidenceUrl: string;
  evidenceNote: string;
}

interface CreateTeamInput {
  name: string;
  department: string;
  description: string;
}

interface RegistrationDefaults {
  loginRole?: 'student' | 'admin';
  displayName?: string;
  department?: string;
  yearLevel?: string;
}

interface EmailRegistrationInput {
  displayName: string;
  email: string;
  password: string;
  department: string;
  yearLevel: string;
}

interface UpdateProfileInput {
  displayName: string;
  department: string;
  yearLevel: string;
}

interface EcoTrackContextValue {
  route: PageRoute;
  navigate: (next: PageRoute) => void;
  darkMode: boolean;
  toggleDarkMode: () => void;

  authReady: boolean;
  firebaseUser: FirebaseUser | null;
  userProfile: UserProfile | null;
  publicProfile: PublicProfile | null;
  isFacultyAdmin: boolean;
  isAuthenticated: boolean;
  authBusy: boolean;
  authError: string;
  clearAuthError: () => void;
  signInWithGoogle: (defaults?: RegistrationDefaults) => Promise<boolean>;
  signInWithEmail: (email: string, password: string) => Promise<boolean>;
  registerStudentWithEmail: (input: EmailRegistrationInput) => Promise<boolean>;
  sendPhoneOtp: (phoneNumber: string, containerId: string, defaults?: RegistrationDefaults) => Promise<boolean>;
  verifyPhoneOtp: (code: string) => Promise<boolean>;
  resetPhoneOtp: () => void;
  phoneOtpSent: boolean;
  phoneOtpTarget: string;
  sendEmailSignInLink: (email: string, defaults?: RegistrationDefaults) => Promise<boolean>;
  completeEmailSignInLink: (email?: string) => Promise<boolean>;
  resetEmailLink: () => void;
  emailLinkSent: boolean;
  emailLinkTarget: string;
  emailLinkPending: boolean;
  sendPasswordReset: (email: string) => Promise<boolean>;
  resendVerificationEmail: () => Promise<boolean>;
  refreshEmailVerification: () => Promise<boolean>;
  signOut: () => Promise<void>;
  updateMyProfile: (input: UpdateProfileInput) => Promise<void>;

  activities: ActivityRecord[];
  teams: TeamRecord[];
  challenges: ChallengeRecord[];
  leaderboardProfiles: PublicProfile[];
  mySubmissions: SubmissionRecord[];
  reviewQueueSubmissions: SubmissionRecord[];
  joinedActivityIds: string[];
  myTeam: TeamRecord | null;
  catalogSeeded: boolean;
  seeding: boolean;

  activeDisplayName: string;
  activeDepartment: string;
  activeYearLevel: string;
  activeAvatarUrl: string;
  activeEcoPoints: number;
  activeCompletedCount: number;
  activeCo2OffsetKg: number;
  activeStreakDays: number;
  activePendingCount: number;
  activeTeamName: string;

  joinActivity: (activity: ActivityRecord) => Promise<void>;
  submitParticipation: (input: SubmitEvidenceInput) => Promise<boolean>;
  createTeam: (input: CreateTeamInput) => Promise<TeamRecord | null>;
  joinTeamByCode: (code: string) => Promise<boolean>;
  logChallengeStep: (challenge: ChallengeRecord) => Promise<void>;
  reviewSubmission: (
    submission: SubmissionRecord,
    decision: 'approved' | 'rejected',
    reviewNote: string,
  ) => Promise<boolean>;
  seedCampusCatalog: () => Promise<void>;

  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  pushToast: (tone: ToastMessage['tone'], title: string, description?: string) => void;
}

const EcoTrackContext = createContext<EcoTrackContextValue | null>(null);

const VALID_ROUTES: PageRoute[] = [
  'landing',
  'auth',
  'dashboard',
  'my-impact',
  'activities',
  'challenges',
  'leaderboards',
];

function parseRouteFromHash(): PageRoute {
  const cleaned = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
  if (VALID_ROUTES.includes(cleaned as PageRoute)) {
    return cleaned as PageRoute;
  }
  return 'landing';
}

function makeDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}-${Date.now().toString(36)}-${rand}`;
}

function toMs(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (typeof val === 'object' && val !== null && 'seconds' in val) {
    return Number((val as { seconds: number }).seconds) * 1000;
  }
  return Date.now();
}

export function EcoTrackProvider({ children }: { children: React.ReactNode }) {
  const [route, setRoute] = useState<PageRoute>(() => parseRouteFromHash());
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('ecotrack-theme') === 'dark';
    } catch {
      return false;
    }
  });

  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [publicProfile, setPublicProfile] = useState<PublicProfile | null>(null);
  const [isAdminDoc, setIsAdminDoc] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [phoneOtpSent, setPhoneOtpSent] = useState(false);
  const [phoneOtpTarget, setPhoneOtpTarget] = useState('');
  const [emailLinkSent, setEmailLinkSent] = useState(false);
  const [emailLinkTarget, setEmailLinkTarget] = useState('');
  const [emailLinkPending, setEmailLinkPending] = useState(false);
  const profileInitRef = useRef<Map<string, Promise<void>>>(new Map());
  const pendingDefaultsRef = useRef<RegistrationDefaults | null>(null);
  const recaptchaRef = useRef<RecaptchaVerifier | null>(null);
  const confirmationRef = useRef<ConfirmationResult | null>(null);

  const [fsActivities, setFsActivities] = useState<ActivityRecord[]>([]);
  const [fsTeams, setFsTeams] = useState<TeamRecord[]>([]);
  const [fsChallenges, setFsChallenges] = useState<ChallengeRecord[]>([]);
  const [fsProfiles, setFsProfiles] = useState<PublicProfile[]>([]);
  const [fsMySubmissions, setFsMySubmissions] = useState<SubmissionRecord[]>([]);
  const [fsAllSubmissions, setFsAllSubmissions] = useState<SubmissionRecord[]>([]);
  const [fsChallengeProgress, setFsChallengeProgress] = useState<
    Record<string, { currentCount: number; completed: boolean }>
  >({});
  const [catalogSeeded, setCatalogSeeded] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const [joinedActivityIds, setJoinedActivityIds] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem('ecotrack-joined-activities');
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback(
    (tone: ToastMessage['tone'], title: string, description?: string) => {
      const id = makeDocId('toast');
      setToasts((prev) => [...prev.slice(-3), { id, tone, title, description }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    [],
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const navigate = useCallback((next: PageRoute) => {
    setRoute(next);
    window.location.hash = `#/${next}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onHashChange = () => setRoute(parseRouteFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem('ecotrack-theme', darkMode ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [darkMode]);

  const toggleDarkMode = useCallback(() => setDarkMode((prev) => !prev), []);

  useEffect(() => {
    if (!authReady || !firebaseUser) return;
    void testConnection();
  }, [authReady, firebaseUser]);

  const isFacultyAdmin = useMemo(() => {
    if (!firebaseUser) return false;
    return (
      isAdminDoc ||
      (firebaseUser.emailVerified &&
        firebaseUser.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase())
    );
  }, [firebaseUser, isAdminDoc]);

  const ensureUserProfiles = useCallback(async (user: FirebaseUser): Promise<boolean> => {
    const uid = user.uid;
    if (!auth.currentUser || auth.currentUser.uid !== uid) {
      return false;
    }

    const inFlight = profileInitRef.current.get(uid);
    if (inFlight) {
      await inFlight;
      return (
        user.emailVerified &&
        user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()
      );
    }

    let resolvedAdmin =
      user.emailVerified &&
      user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();

    const run = (async () => {
      const defaults = pendingDefaultsRef.current;
      pendingDefaultsRef.current = null;

      const isPhoneVerified = Boolean(user.phoneNumber && user.phoneNumber.length >= 7);
      const isAccountVerified = Boolean(user.emailVerified || isPhoneVerified);
      const email = (user.email || user.phoneNumber || user.providerData[0]?.email || '')
        .trim()
        .slice(0, 254);
      const fallbackName = email.includes('@')
        ? email.split('@')[0]
        : user.phoneNumber
          ? `Student ${user.phoneNumber.slice(-4)}`
          : 'EcoTrack Student';
      const customName = defaults?.displayName?.trim() || '';
      const displayName = (customName || user.displayName || fallbackName || 'EcoTrack Student')
        .trim()
        .slice(0, 80);
      const department = (defaults?.department?.trim() || 'Environmental Engineering').slice(0, 80);
      const yearLevel = (defaults?.yearLevel?.trim() || 'Junior').slice(0, 40);
      const avatarUrl = (user.photoURL || '').slice(0, 500);

      // Populate local React state immediately from verified Auth info so UI is responsive even if Firestore is slow/offline
      setUserProfile((prev) =>
        prev && prev.uid === uid
          ? prev
          : {
              uid,
              email,
              displayName,
              department,
              yearLevel,
              role: 'student',
              teamId: '',
            },
      );
      setPublicProfile((prev) =>
        prev && prev.uid === uid
          ? prev
          : {
              uid,
              displayName,
              department,
              yearLevel,
              teamId: '',
              teamName: '',
              avatarUrl,
              ecoPoints: 0,
              completedCount: 0,
              co2OffsetKg: 0,
              streakDays: 0,
              isPublic: true,
            },
      );

      // Ensure the Auth ID token is ready before making authenticated Firestore calls
      try {
        await user.getIdToken();
      } catch {
        // Proceed only if still signed in below
      }
      if (!auth.currentUser || auth.currentUser.uid !== uid) {
        return;
      }

      try {
        const adminSnap = await getDoc(doc(db, 'admins', uid));
        const hasAdminDoc = adminSnap.exists();
        setIsAdminDoc(hasAdminDoc);
        resolvedAdmin = resolvedAdmin || hasAdminDoc;
      } catch {
        setIsAdminDoc(false);
      }

      if (!auth.currentUser || auth.currentUser.uid !== uid) {
        return;
      }

      const userRef = doc(db, 'users', uid);
      const pubRef = doc(db, 'publicProfiles', uid);
      let userExists = false;
      let pubExists = false;
      let currentOp: OperationType = OperationType.GET;

      try {
        const userSnap = await getDoc(userRef);
        if (!auth.currentUser || auth.currentUser.uid !== uid) return;
        userExists = userSnap.exists();
        if (!userExists) {
          if (isAccountVerified && email.length >= 3) {
            currentOp = OperationType.CREATE;
            const newUser = {
              uid,
              email,
              displayName,
              department,
              yearLevel,
              role: 'student' as const,
              teamId: '',
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            };
            await setDoc(userRef, newUser);
            setUserProfile({
              uid,
              email,
              displayName,
              department,
              yearLevel,
              role: 'student',
              teamId: '',
            });
          }
        } else {
          const d = userSnap.data() ?? {};
          setUserProfile({
            uid: String(d.uid || uid),
            email: String(d.email || email),
            displayName: String(d.displayName || displayName),
            department: String(d.department || 'Environmental Engineering'),
            yearLevel: String(d.yearLevel || 'Junior'),
            role: d.role === 'faculty' ? 'faculty' : 'student',
            teamId: String(d.teamId || ''),
          });
        }
      } catch (error) {
        if (!auth.currentUser || auth.currentUser.uid !== uid) return;
        if (isOfflineFirestoreError(error)) {
          console.warn('Firestore unavailable while syncing user profile; using Auth profile locally.');
          return;
        }
        handleFirestoreError(error, currentOp, `users/${uid}`);
      }

      if (!auth.currentUser || auth.currentUser.uid !== uid) return;
      currentOp = OperationType.GET;

      try {
        const pubSnap = await getDoc(pubRef);
        if (!auth.currentUser || auth.currentUser.uid !== uid) return;
        pubExists = pubSnap.exists();
        if (!pubExists) {
          if (isAccountVerified) {
            currentOp = OperationType.CREATE;
            const newPub = {
              uid,
              displayName,
              department,
              yearLevel,
              teamId: '',
              teamName: '',
              avatarUrl,
              ecoPoints: 0,
              completedCount: 0,
              co2OffsetKg: 0,
              streakDays: 0,
              isPublic: true,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            };
            await setDoc(pubRef, newPub);
            setPublicProfile({
              uid,
              displayName,
              department,
              yearLevel,
              teamId: '',
              teamName: '',
              avatarUrl,
              ecoPoints: 0,
              completedCount: 0,
              co2OffsetKg: 0,
              streakDays: 0,
              isPublic: true,
            });
          }
        } else {
          const d = pubSnap.data() ?? {};
          setPublicProfile({
            uid: String(d.uid || uid),
            displayName: String(d.displayName || displayName),
            department: String(d.department || 'Environmental Engineering'),
            yearLevel: String(d.yearLevel || 'Junior'),
            teamId: String(d.teamId || ''),
            teamName: String(d.teamName || ''),
            avatarUrl: String(d.avatarUrl || avatarUrl),
            ecoPoints: Number(d.ecoPoints || 0),
            completedCount: Number(d.completedCount || 0),
            co2OffsetKg: Number(d.co2OffsetKg || 0),
            streakDays: Number(d.streakDays || 0),
            isPublic: Boolean(d.isPublic),
          });
        }
      } catch (error) {
        if (!auth.currentUser || auth.currentUser.uid !== uid) return;
        if (isOfflineFirestoreError(error)) {
          console.warn('Firestore unavailable while syncing public profile; using local defaults.');
          return;
        }
        handleFirestoreError(error, currentOp, `publicProfiles/${uid}`);
      }

      if (!auth.currentUser || auth.currentUser.uid !== uid) return;

      // If user explicitly registered with chosen profile fields and profile already existed, apply them
      if (defaults && (userExists || pubExists) && isAccountVerified) {
        const nextName = (defaults.displayName?.trim() || displayName).slice(0, 80);
        const nextDept = (defaults.department?.trim() || department).slice(0, 80);
        const nextYear = (defaults.yearLevel?.trim() || yearLevel).slice(0, 40);
        if (nextName.length >= 1 && nextDept.length >= 2) {
          const batch = writeBatch(db);
          if (userExists) {
            batch.update(userRef, {
              displayName: nextName,
              department: nextDept,
              yearLevel: nextYear,
              updatedAt: serverTimestamp(),
            });
          }
          if (pubExists) {
            batch.update(pubRef, {
              displayName: nextName,
              department: nextDept,
              yearLevel: nextYear,
              updatedAt: serverTimestamp(),
            });
          }
          await batch.commit();
          setUserProfile((prev) =>
            prev ? { ...prev, displayName: nextName, department: nextDept, yearLevel: nextYear } : prev,
          );
          setPublicProfile((prev) =>
            prev ? { ...prev, displayName: nextName, department: nextDept, yearLevel: nextYear } : prev,
          );
        }
      }
    })();

    profileInitRef.current.set(uid, run);
    try {
      await run;
    } finally {
      profileInitRef.current.delete(uid);
    }
    return resolvedAdmin;
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      if (user) {
        setAuthReady(true);
        void ensureUserProfiles(user).catch((error) => {
          if (!auth.currentUser || auth.currentUser.uid !== user.uid) return;
          if (isOfflineFirestoreError(error)) {
            console.warn('EcoTrack profile sync deferred (Firestore temporarily unreachable).');
            return;
          }
          console.error('EcoTrack profile sync error:', error);
        });
      } else {
        profileInitRef.current.clear();
        pendingDefaultsRef.current = null;
        setUserProfile(null);
        setPublicProfile(null);
        setIsAdminDoc(false);
        setFsActivities([]);
        setFsTeams([]);
        setFsChallenges([]);
        setFsProfiles([]);
        setFsMySubmissions([]);
        setFsAllSubmissions([]);
        setFsChallengeProgress({});
        setAuthReady(true);
      }
    });
    return unsub;
  }, [ensureUserProfiles]);

  // Live Firestore subscriptions when authenticated
  const uid = firebaseUser?.uid;
  useEffect(() => {
    if (!authReady || !uid) return;

    const unsubs: Array<() => void> = [];

    // Seed meta check (one-time get)
    void getDoc(doc(db, 'seedMeta', 'campus_v1'))
      .then((snap) => setCatalogSeeded(snap.exists() && Boolean(snap.data()?.seeded)))
      .catch(() => setCatalogSeeded(false));

    // Public profiles (for live leaderboard)
    const profilesQ = query(
      collection(db, 'publicProfiles'),
      where('isPublic', '==', true),
      limit(50),
    );
    unsubs.push(
      onSnapshot(
        profilesQ,
        (snap) => {
          const rows: PublicProfile[] = snap.docs.map((docSnap) => {
            const d = docSnap.data();
            return {
              uid: docSnap.id,
              displayName: String(d.displayName || 'Student'),
              department: String(d.department || 'Environmental Engineering'),
              yearLevel: String(d.yearLevel || 'Junior'),
              teamId: String(d.teamId || ''),
              teamName: String(d.teamName || ''),
              avatarUrl: String(d.avatarUrl || ''),
              ecoPoints: Number(d.ecoPoints || 0),
              completedCount: Number(d.completedCount || 0),
              co2OffsetKg: Number(d.co2OffsetKg || 0),
              streakDays: Number(d.streakDays || 0),
              isPublic: Boolean(d.isPublic),
            };
          });
          setFsProfiles(rows);
          const mine = rows.find((r) => r.uid === uid);
          if (mine) setPublicProfile(mine);
        },
        (error) => {
          console.warn('publicProfiles listener:', error.message);
        },
      ),
    );

    // Teams
    const teamsQ = query(collection(db, 'teams'), where('isPublic', '==', true), limit(50));
    unsubs.push(
      onSnapshot(
        teamsQ,
        (snap) => {
          const rows: TeamRecord[] = snap.docs.map((docSnap) => {
            const d = docSnap.data();
            return {
              id: docSnap.id,
              name: String(d.name || 'Team'),
              code: String(d.code || 'ECO-000'),
              department: String(d.department || 'Environmental Engineering'),
              description: String(d.description || ''),
              creatorId: String(d.creatorId || ''),
              memberCount: Number(d.memberCount || 1),
              totalPoints: Number(d.totalPoints || 0),
              goalPoints: Number(d.goalPoints || 5000),
              isPublic: Boolean(d.isPublic),
            };
          });
          setFsTeams(rows);
        },
        (error) => {
          console.warn('teams listener:', error.message);
        },
      ),
    );

    // Activities
    const actsQ = query(collection(db, 'activities'), where('isActive', '==', true), limit(50));
    unsubs.push(
      onSnapshot(
        actsQ,
        (snap) => {
          const rows: ActivityRecord[] = snap.docs.map((docSnap) => {
            const d = docSnap.data();
            return {
              id: docSnap.id,
              title: String(d.title || 'Activity'),
              description: String(d.description || ''),
              type: d.type === 'team' ? 'team' : 'individual',
              category: String(d.category || 'Campus'),
              points: Number(d.points || 0),
              co2Kg: Number(d.co2Kg || 0),
              endsLabel: String(d.endsLabel || 'Open'),
              location: String(d.location || 'Campus'),
              participantCount: Number(d.participantCount || 0),
              isActive: Boolean(d.isActive),
            };
          });
          setFsActivities(rows);
        },
        (error) => {
          console.warn('activities listener:', error.message);
        },
      ),
    );

    // Challenges
    const chlQ = query(collection(db, 'challenges'), where('isActive', '==', true), limit(50));
    unsubs.push(
      onSnapshot(
        chlQ,
        (snap) => {
          const rows: ChallengeRecord[] = snap.docs.map((docSnap) => {
            const d = docSnap.data();
            return {
              id: docSnap.id,
              title: String(d.title || 'Challenge'),
              description: String(d.description || ''),
              cadence: d.cadence === 'daily' ? 'daily' : 'weekly',
              targetCount: Number(d.targetCount || 1),
              currentCount: 0,
              points: Number(d.points || 0),
              co2Kg: Number(d.co2Kg || 0),
              endsLabel: String(d.endsLabel || 'Active'),
              isActive: Boolean(d.isActive),
            };
          });
          setFsChallenges(rows);
        },
        (error) => {
          console.warn('challenges listener:', error.message);
        },
      ),
    );

    // User's challenge progress
    const progQ = query(
      collection(db, 'challengeProgress'),
      where('userId', '==', uid),
      limit(30),
    );
    unsubs.push(
      onSnapshot(
        progQ,
        (snap) => {
          const next: Record<string, { currentCount: number; completed: boolean }> = {};
          snap.docs.forEach((docSnap) => {
            const d = docSnap.data();
            next[String(d.challengeId)] = {
              currentCount: Number(d.currentCount || 0),
              completed: Boolean(d.completed),
            };
          });
          setFsChallengeProgress(next);
        },
        (error) => {
          console.warn('challengeProgress listener:', error.message);
        },
      ),
    );

    // User's own submissions
    const mySubsQ = query(
      collection(db, 'submissions'),
      where('userId', '==', uid),
      limit(50),
    );
    unsubs.push(
      onSnapshot(
        mySubsQ,
        (snap) => {
          const rows: SubmissionRecord[] = snap.docs
            .map((docSnap) => {
              const d = docSnap.data();
              const ms = toMs(d.createdAt);
              return {
                id: docSnap.id,
                userId: String(d.userId || uid),
                userName: String(d.userName || 'Student'),
                department: String(d.department || 'Environmental Engineering'),
                teamId: String(d.teamId || ''),
                teamName: String(d.teamName || ''),
                activityId: String(d.activityId || ''),
                activityTitle: String(d.activityTitle || 'Activity'),
                sourceType: d.sourceType === 'challenge' ? ('challenge' as const) : ('activity' as const),
                points: Number(d.points || 0),
                co2Kg: Number(d.co2Kg || 0),
                description: String(d.description || ''),
                evidenceUrl: String(d.evidenceUrl || ''),
                evidenceNote: String(d.evidenceNote || ''),
                status:
                  d.status === 'approved' || d.status === 'rejected'
                    ? (d.status as 'approved' | 'rejected')
                    : ('pending' as const),
                reviewedBy: String(d.reviewedBy || ''),
                reviewNote: String(d.reviewNote || ''),
                dateLabel: formatShortDate(ms),
                createdAtMs: ms,
              };
            })
            .sort((a, b) => b.createdAtMs - a.createdAtMs);
          setFsMySubmissions(rows);
        },
        (error) => {
          console.warn('my submissions listener:', error.message);
        },
      ),
    );

    // Faculty review queue listener (only when admin/faculty!)
    if (isFacultyAdmin) {
      const allSubsQ = query(collection(db, 'submissions'), limit(50));
      unsubs.push(
        onSnapshot(
          allSubsQ,
          (snap) => {
            const rows: SubmissionRecord[] = snap.docs
              .map((docSnap) => {
                const d = docSnap.data();
                const ms = toMs(d.createdAt);
                return {
                  id: docSnap.id,
                  userId: String(d.userId || ''),
                  userName: String(d.userName || 'Student'),
                  department: String(d.department || 'Environmental Engineering'),
                  teamId: String(d.teamId || ''),
                  teamName: String(d.teamName || ''),
                  activityId: String(d.activityId || ''),
                  activityTitle: String(d.activityTitle || 'Activity'),
                  sourceType:
                    d.sourceType === 'challenge' ? ('challenge' as const) : ('activity' as const),
                  points: Number(d.points || 0),
                  co2Kg: Number(d.co2Kg || 0),
                  description: String(d.description || ''),
                  evidenceUrl: String(d.evidenceUrl || ''),
                  evidenceNote: String(d.evidenceNote || ''),
                  status:
                    d.status === 'approved' || d.status === 'rejected'
                      ? (d.status as 'approved' | 'rejected')
                      : ('pending' as const),
                  reviewedBy: String(d.reviewedBy || ''),
                  reviewNote: String(d.reviewNote || ''),
                  dateLabel: formatShortDate(ms),
                  createdAtMs: ms,
                };
              })
              .sort((a, b) => b.createdAtMs - a.createdAtMs);
            setFsAllSubmissions(rows);
          },
          (error) => {
            console.warn('admin submissions listener:', error.message);
          },
        ),
      );
    }

    return () => {
      unsubs.forEach((fn) => fn());
    };
  }, [authReady, uid, isFacultyAdmin]);

  // Merge Firestore live data cleanly with baseline campus catalog
  const activities = useMemo(() => {
    const byId = new Map<string, ActivityRecord>();
    BASELINE_ACTIVITIES.forEach((a) => byId.set(a.id, a));
    fsActivities.forEach((a) => byId.set(a.id, a));
    return Array.from(byId.values());
  }, [fsActivities]);

  const teams = useMemo(() => {
    const byId = new Map<string, TeamRecord>();
    BASELINE_TEAMS.forEach((t) => byId.set(t.id, t));
    fsTeams.forEach((t) => {
      const existing = byId.get(t.id);
      byId.set(t.id, {
        ...t,
        memberAvatars: existing?.memberAvatars || t.memberAvatars,
      });
    });
    return Array.from(byId.values()).sort((a, b) => b.totalPoints - a.totalPoints);
  }, [fsTeams]);

  const challenges = useMemo(() => {
    const byId = new Map<string, ChallengeRecord>();
    BASELINE_CHALLENGES.forEach((c) => byId.set(c.id, c));
    fsChallenges.forEach((c) => byId.set(c.id, c));
    return Array.from(byId.values()).map((c) => {
      const progress = fsChallengeProgress[c.id];
      if (progress) {
        return {
          ...c,
          currentCount: Math.min(c.targetCount, progress.currentCount),
        };
      }
      return c;
    });
  }, [fsChallenges, fsChallengeProgress]);

  const leaderboardProfiles = useMemo(() => {
    const byId = new Map<string, PublicProfile>();
    BASELINE_PEERS.forEach((p) => byId.set(p.uid, p));
    fsProfiles.forEach((p) => byId.set(p.uid, p));
    return Array.from(byId.values()).sort((a, b) => b.ecoPoints - a.ecoPoints);
  }, [fsProfiles]);

  const mySubmissions = useMemo(() => {
    if (firebaseUser) return fsMySubmissions;
    return BASELINE_SUBMISSIONS;
  }, [firebaseUser, fsMySubmissions]);

  const reviewQueueSubmissions = useMemo(() => {
    if (isFacultyAdmin) return fsAllSubmissions;
    return [];
  }, [isFacultyAdmin, fsAllSubmissions]);

  const myTeam = useMemo(() => {
    const teamId = publicProfile?.teamId || userProfile?.teamId || '';
    if (teamId) {
      return teams.find((t) => t.id === teamId) || null;
    }
    if (!firebaseUser) {
      return teams.find((t) => t.id === 'team-solar-squad') || null;
    }
    return null;
  }, [publicProfile?.teamId, userProfile?.teamId, teams, firebaseUser]);

  const activeDisplayName = firebaseUser
    ? publicProfile?.displayName || userProfile?.displayName || firebaseUser.displayName || 'Student'
    : 'Maya Lin';
  const activeDepartment = firebaseUser
    ? publicProfile?.department || userProfile?.department || 'Environmental Engineering'
    : 'Environmental Engineering';
  const activeYearLevel = firebaseUser
    ? publicProfile?.yearLevel || userProfile?.yearLevel || 'Junior'
    : 'Junior';
  const activeAvatarUrl = firebaseUser
    ? publicProfile?.avatarUrl || firebaseUser.photoURL || ''
    : ASSETS.avatarMaya;
  const activeEcoPoints = firebaseUser ? publicProfile?.ecoPoints ?? 0 : 2840;
  const activeCompletedCount = firebaseUser ? publicProfile?.completedCount ?? 0 : 24;
  const activeCo2OffsetKg = firebaseUser ? publicProfile?.co2OffsetKg ?? 0 : 142;
  const activeStreakDays = firebaseUser ? publicProfile?.streakDays ?? 0 : 12;
  const activePendingCount = firebaseUser
    ? fsMySubmissions.filter((s) => s.status === 'pending').length
    : 2;
  const activeTeamName = firebaseUser
    ? myTeam?.name || publicProfile?.teamName || 'Not joined yet'
    : 'Solar Engineering Squad';

  const clearAuthError = useCallback(() => setAuthError(''), []);

  const signInWithGoogle = useCallback(
    async (defaults?: RegistrationDefaults): Promise<boolean> => {
      setAuthBusy(true);
      setAuthError('');
      pendingDefaultsRef.current = defaults ?? null;

      let signedInUser: FirebaseUser;
      try {
        const cred = await signInWithPopup(auth, googleProvider);
        signedInUser = cred.user;
      } catch (error: unknown) {
        pendingDefaultsRef.current = null;
        const code =
          typeof error === 'object' && error !== null && 'code' in error
            ? String((error as { code?: unknown }).code)
            : '';
        if (code === 'auth/popup-closed-by-user') {
          setAuthError('Sign-in window was closed before completing.');
        } else if (code === 'auth/popup-blocked') {
          setAuthError(
            'Your browser blocked the sign-in popup. Please allow popups for this site and try again.',
          );
        } else if (code === 'auth/cancelled-popup-request') {
          setAuthError('Another sign-in window is already open. Please close it and try again.');
        } else if (code === 'auth/unauthorized-domain') {
          setAuthError(
            'This domain is not authorized for sign-in yet. Add it in Firebase Console → Authentication → Settings → Authorized domains.',
          );
        } else if (code === 'auth/operation-not-allowed') {
          setAuthError(
            'Google sign-in is not enabled on this Firebase project yet. Enable Google under Authentication → Sign-in method.',
          );
        } else if (code === 'auth/network-request-failed') {
          setAuthError('Network error while contacting Google Sign-In. Check your connection and try again.');
        } else {
          setAuthError(
            `Unable to complete Google sign-in${code ? ` (${code})` : ''}. Please try again.`,
          );
        }
        setAuthBusy(false);
        return false;
      }

      let verifiedAdmin =
        signedInUser.emailVerified &&
        signedInUser.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();
      try {
        const syncResult = await Promise.race<boolean | null>([
          ensureUserProfiles(signedInUser),
          new Promise<null>((resolve) => window.setTimeout(() => resolve(null), 4000)),
        ]);
        if (typeof syncResult === 'boolean') {
          verifiedAdmin = syncResult;
        }
        const label =
          defaults?.displayName?.trim() || signedInUser.displayName || signedInUser.email || 'Student';
        if (defaults?.loginRole === 'admin') {
          if (verifiedAdmin) {
            pushToast(
              'success',
              'Signed in as Admin',
              `Welcome, ${label}. Open the Admin Verification Queue to review submissions.`,
            );
          } else {
            pushToast(
              'info',
              'Signed in as Student',
              'Admin verification is restricted to authorized campus admin accounts.',
            );
          }
        } else {
          pushToast(
            'success',
            'Signed in as Student',
            `Welcome, ${label}. Recycle & save electricity to earn EcoPoints!`,
          );
        }
      } catch (error: unknown) {
        if (isOfflineFirestoreError(error)) {
          console.warn('Firestore sync deferred after sign-in due to temporary offline state.');
        } else {
          console.warn('EcoTrack profile setup deferred after sign-in:', error);
        }
        pushToast(
          'info',
          'Signed in',
          'Your Google account is connected. Cloud sync will resume automatically when reachable.',
        );
      } finally {
        setAuthBusy(false);
      }

      navigate(defaults?.loginRole === 'admin' && verifiedAdmin ? 'my-impact' : 'dashboard');
      return true;
    },
    [ensureUserProfiles, navigate, pushToast],
  );

  const mapEmailAuthError = useCallback((error: unknown, fallback: string): string => {
    const code =
      typeof error === 'object' && error !== null && 'code' in error
        ? String((error as { code?: unknown }).code)
        : '';
    if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
      return 'Incorrect email or password. Please check your credentials and try again.';
    }
    if (code === 'auth/invalid-email') {
      return 'Please enter a valid email address.';
    }
    if (code === 'auth/email-already-in-use') {
      return 'An account with this email already exists. Switch to Sign In or use Google.';
    }
    if (code === 'auth/weak-password') {
      return 'Password must be at least 6 characters long.';
    }
    if (code === 'auth/too-many-requests') {
      return 'Too many attempts. Please wait a moment and try again.';
    }
    if (code === 'auth/operation-not-allowed') {
      return 'Email/password authentication is not enabled yet. Enable Email/Password in Firebase Console → Authentication → Sign-in method, or use Continue with Google above.';
    }
    if (code === 'auth/network-request-failed') {
      return 'Network error while contacting authentication servers. Check your connection and try again.';
    }
    return `${fallback}${code ? ` (${code})` : ''}.`;
  }, []);

  const signInWithEmail = useCallback(
    async (rawEmail: string, password: string): Promise<boolean> => {
      const email = rawEmail.trim();
      if (!email || !password) {
        setAuthError('Please enter both your email and password.');
        return false;
      }
      setAuthBusy(true);
      setAuthError('');
      try {
        const cred = await signInWithEmailAndPassword(auth, email, password);
        const signedInUser = cred.user;
        await Promise.race<boolean | null>([
          ensureUserProfiles(signedInUser),
          new Promise<null>((resolve) => window.setTimeout(() => resolve(null), 4000)),
        ]);
        const label = signedInUser.displayName || signedInUser.email || 'Student';
        pushToast(
          signedInUser.emailVerified ? 'success' : 'info',
          signedInUser.emailVerified ? 'Signed in as Student' : 'Verify your email to sync',
          signedInUser.emailVerified
            ? `Welcome back, ${label}!`
            : `Signed in as ${label}. Check your inbox to verify your email and unlock cloud submissions.`,
        );
        navigate('dashboard');
        return true;
      } catch (error: unknown) {
        setAuthError(mapEmailAuthError(error, 'Unable to sign in'));
        return false;
      } finally {
        setAuthBusy(false);
      }
    },
    [ensureUserProfiles, mapEmailAuthError, navigate, pushToast],
  );

  const registerStudentWithEmail = useCallback(
    async (input: EmailRegistrationInput): Promise<boolean> => {
      const email = input.email.trim();
      const displayName = input.displayName.trim().slice(0, 80);
      const department = input.department.trim().slice(0, 80);
      const yearLevel = input.yearLevel.trim().slice(0, 40);
      if (displayName.length < 2) {
        setAuthError('Please enter your full name (at least 2 characters).');
        return false;
      }
      if (!email || !email.includes('@')) {
        setAuthError('Please enter a valid student email address.');
        return false;
      }
      if (input.password.length < 6) {
        setAuthError('Password must be at least 6 characters long.');
        return false;
      }
      setAuthBusy(true);
      setAuthError('');
      pendingDefaultsRef.current = {
        loginRole: 'student',
        displayName,
        department,
        yearLevel,
      };
      try {
        const cred = await createUserWithEmailAndPassword(auth, email, input.password);
        const newUser = cred.user;
        try {
          await updateProfile(newUser, { displayName });
        } catch {
          // ignore non-fatal display name update error
        }
        try {
          await sendEmailVerification(newUser);
        } catch {
          // user can resend later from the signed-in panel
        }
        await Promise.race<boolean | null>([
          ensureUserProfiles(newUser),
          new Promise<null>((resolve) => window.setTimeout(() => resolve(null), 4000)),
        ]);
        pushToast(
          'success',
          'Student account created',
          `Verification link sent to ${email}. Check your inbox to unlock cloud point tracking.`,
        );
        navigate('dashboard');
        return true;
      } catch (error: unknown) {
        pendingDefaultsRef.current = null;
        setAuthError(mapEmailAuthError(error, 'Unable to create student account'));
        return false;
      } finally {
        setAuthBusy(false);
      }
    },
    [ensureUserProfiles, mapEmailAuthError, navigate, pushToast],
  );

  const sendPasswordReset = useCallback(
    async (rawEmail: string): Promise<boolean> => {
      const email = rawEmail.trim();
      if (!email || !email.includes('@')) {
        setAuthError('Enter your email address first so we can send a password reset link.');
        return false;
      }
      setAuthBusy(true);
      setAuthError('');
      try {
        await sendPasswordResetEmail(auth, email);
        pushToast('success', 'Reset link sent', `Check ${email} for instructions to reset your password.`);
        return true;
      } catch (error: unknown) {
        setAuthError(mapEmailAuthError(error, 'Unable to send password reset email'));
        return false;
      } finally {
        setAuthBusy(false);
      }
    },
    [mapEmailAuthError, pushToast],
  );

  const resendVerificationEmail = useCallback(async (): Promise<boolean> => {
    if (!auth.currentUser) return false;
    setAuthBusy(true);
    setAuthError('');
    try {
      await sendEmailVerification(auth.currentUser);
      pushToast(
        'success',
        'Verification email sent',
        `Check ${auth.currentUser.email || 'your inbox'} and click the link to verify.`,
      );
      return true;
    } catch (error: unknown) {
      setAuthError(mapEmailAuthError(error, 'Unable to resend verification email'));
      return false;
    } finally {
      setAuthBusy(false);
    }
  }, [mapEmailAuthError, pushToast]);

  const refreshEmailVerification = useCallback(async (): Promise<boolean> => {
    if (!auth.currentUser) return false;
    setAuthBusy(true);
    setAuthError('');
    try {
      await auth.currentUser.reload();
      await auth.currentUser.getIdToken(true);
      const refreshed = auth.currentUser;
      setFirebaseUser(refreshed);
      if (refreshed.emailVerified) {
        await ensureUserProfiles(refreshed);
        pushToast('success', 'Email verified', 'Your student account is now fully synced with EcoTrack.');
        return true;
      }
      pushToast('info', 'Not verified yet', 'Click the link in your verification email, then refresh again.');
      return false;
    } catch (error: unknown) {
      setAuthError(mapEmailAuthError(error, 'Unable to refresh verification status'));
      return false;
    } finally {
      setAuthBusy(false);
    }
  }, [ensureUserProfiles, mapEmailAuthError, pushToast]);

  const clearRecaptcha = useCallback(() => {
    if (recaptchaRef.current) {
      try {
        recaptchaRef.current.clear();
      } catch {
        // ignore cleanup error
      }
      recaptchaRef.current = null;
    }
  }, []);

  const resetPhoneOtp = useCallback(() => {
    confirmationRef.current = null;
    setPhoneOtpSent(false);
    setPhoneOtpTarget('');
    setAuthError('');
    clearRecaptcha();
  }, [clearRecaptcha]);

  const sendPhoneOtp = useCallback(
    async (
      rawPhone: string,
      containerId: string,
      defaults?: RegistrationDefaults,
    ): Promise<boolean> => {
      const cleaned = rawPhone.replace(/[^\d+]/g, '').trim();
      if (!/^\+[1-9]\d{6,14}$/.test(cleaned)) {
        setAuthError(
          'Enter your phone number with country code, for example +15550100001 or +919876543210.',
        );
        return false;
      }
      setAuthBusy(true);
      setAuthError('');
      pendingDefaultsRef.current = defaults ?? { loginRole: 'student' };

      try {
        clearRecaptcha();
        const verifier = new RecaptchaVerifier(auth, containerId, {
          size: 'invisible',
        });
        recaptchaRef.current = verifier;
        const result = await signInWithPhoneNumber(auth, cleaned, verifier);
        confirmationRef.current = result;
        setPhoneOtpSent(true);
        setPhoneOtpTarget(cleaned);
        pushToast('success', 'OTP sent', `Enter the 6-digit verification code sent to ${cleaned}.`);
        return true;
      } catch (error: unknown) {
        pendingDefaultsRef.current = null;
        clearRecaptcha();
        const code =
          typeof error === 'object' && error !== null && 'code' in error
            ? String((error as { code?: unknown }).code)
            : '';
        if (code === 'auth/operation-not-allowed') {
          setAuthError(
            'Phone OTP is not enabled yet. Enable Phone under Firebase Console → Authentication → Sign-in method (or use the Email Verification tab).',
          );
        } else if (code === 'auth/billing-not-enabled') {
          setAuthError(
            'Live SMS requires billing on Firebase, or add a free test phone number in Firebase Console → Authentication → Sign-in method → Phone. You can also use Email Verification.',
          );
        } else if (code === 'auth/invalid-phone-number') {
          setAuthError('Please enter a valid phone number with country code (e.g. +919876543210).');
        } else if (code === 'auth/quota-exceeded') {
          setAuthError('SMS quota exceeded for now. Try a test number or use Email Verification.');
        } else if (code === 'auth/too-many-requests') {
          setAuthError('Too many OTP requests. Please wait a minute and try again.');
        } else if (code === 'auth/captcha-check-failed' || code === 'auth/unauthorized-domain') {
          setAuthError(
            'Domain verification failed for reCAPTCHA. Ensure this domain is added in Firebase Console → Authentication → Settings → Authorized domains.',
          );
        } else {
          setAuthError(`Could not send OTP${code ? ` (${code})` : ''}. Please try again.`);
        }
        return false;
      } finally {
        setAuthBusy(false);
      }
    },
    [clearRecaptcha, pushToast],
  );

  const verifyPhoneOtp = useCallback(
    async (rawCode: string): Promise<boolean> => {
      const code = rawCode.replace(/\D/g, '').trim();
      if (code.length < 6) {
        setAuthError('Please enter the 6-digit OTP code.');
        return false;
      }
      if (!confirmationRef.current) {
        setAuthError('OTP session expired. Please request a new code.');
        setPhoneOtpSent(false);
        return false;
      }
      setAuthBusy(true);
      setAuthError('');
      try {
        const cred = await confirmationRef.current.confirm(code);
        const signedInUser = cred.user;
        const chosenName = pendingDefaultsRef.current?.displayName?.trim();
        if (chosenName) {
          try {
            await updateProfile(signedInUser, { displayName: chosenName });
          } catch {
            // non-fatal
          }
        }
        await Promise.race<boolean | null>([
          ensureUserProfiles(signedInUser),
          new Promise<null>((resolve) => window.setTimeout(() => resolve(null), 4000)),
        ]);
        confirmationRef.current = null;
        setPhoneOtpSent(false);
        setPhoneOtpTarget('');
        clearRecaptcha();
        pushToast(
          'success',
          'Verified & signed in',
          'Welcome to EcoTrack! Log recycling and electricity-saving actions to earn points.',
        );
        navigate('dashboard');
        return true;
      } catch (error: unknown) {
        const errCode =
          typeof error === 'object' && error !== null && 'code' in error
            ? String((error as { code?: unknown }).code)
            : '';
        if (errCode === 'auth/invalid-verification-code') {
          setAuthError('Incorrect OTP code. Please double-check and try again.');
        } else if (errCode === 'auth/code-expired') {
          setAuthError('This OTP code has expired. Request a new code.');
          setPhoneOtpSent(false);
          confirmationRef.current = null;
        } else {
          setAuthError(`Could not verify OTP${errCode ? ` (${errCode})` : ''}. Please try again.`);
        }
        return false;
      } finally {
        setAuthBusy(false);
      }
    },
    [clearRecaptcha, ensureUserProfiles, navigate, pushToast],
  );

  const EMAIL_LINK_STORAGE_KEY = 'ecotrack-email-link-address';
  const EMAIL_LINK_NAME_KEY = 'ecotrack-email-link-name';

  const resetEmailLink = useCallback(() => {
    setEmailLinkSent(false);
    setEmailLinkTarget('');
    setEmailLinkPending(false);
    setAuthError('');
  }, []);

  const sendEmailSignInLink = useCallback(
    async (rawEmail: string, defaults?: RegistrationDefaults): Promise<boolean> => {
      const email = rawEmail.trim();
      if (!email || !email.includes('@')) {
        setAuthError('Please enter a valid student email address.');
        return false;
      }
      setAuthBusy(true);
      setAuthError('');
      try {
        const actionCodeSettings = {
          url: `${window.location.origin}/#/auth`,
          handleCodeInApp: true,
        };
        await sendSignInLinkToEmail(auth, email, actionCodeSettings);
        try {
          window.localStorage.setItem(EMAIL_LINK_STORAGE_KEY, email);
          if (defaults?.displayName?.trim()) {
            window.localStorage.setItem(EMAIL_LINK_NAME_KEY, defaults.displayName.trim().slice(0, 80));
          } else {
            window.localStorage.removeItem(EMAIL_LINK_NAME_KEY);
          }
        } catch {
          // ignore storage errors
        }
        setEmailLinkSent(true);
        setEmailLinkTarget(email);
        pushToast(
          'success',
          'Verification link sent',
          `Open the sign-in email sent to ${email} to log in without a password.`,
        );
        return true;
      } catch (error: unknown) {
        const code =
          typeof error === 'object' && error !== null && 'code' in error
            ? String((error as { code?: unknown }).code)
            : '';
        if (code === 'auth/operation-not-allowed') {
          setAuthError(
            'Passwordless email link sign-in is not enabled yet. Enable Email/Password AND "Email link (passwordless sign-in)" under Firebase Console → Authentication → Sign-in method.',
          );
        } else if (code === 'auth/unauthorized-continue-uri' || code === 'auth/unauthorized-domain') {
          setAuthError(
            'This domain is not authorized for email sign-in links. Add it in Firebase Console → Authentication → Settings → Authorized domains.',
          );
        } else if (code === 'auth/invalid-email') {
          setAuthError('Please enter a valid email address.');
        } else if (code === 'auth/too-many-requests') {
          setAuthError('Too many email requests. Please wait a minute and try again.');
        } else {
          setAuthError(`Unable to send sign-in link${code ? ` (${code})` : ''}. Please try again.`);
        }
        return false;
      } finally {
        setAuthBusy(false);
      }
    },
    [pushToast],
  );

  const completeEmailSignInLink = useCallback(
    async (providedEmail?: string): Promise<boolean> => {
      if (!isSignInWithEmailLink(auth, window.location.href)) {
        return false;
      }
      let storedEmail = '';
      let storedName = '';
      try {
        storedEmail = window.localStorage.getItem(EMAIL_LINK_STORAGE_KEY) || '';
        storedName = window.localStorage.getItem(EMAIL_LINK_NAME_KEY) || '';
      } catch {
        // ignore storage errors
      }
      const targetEmail = (providedEmail || storedEmail).trim();
      if (!targetEmail || !targetEmail.includes('@')) {
        setEmailLinkPending(true);
        setRoute('auth');
        return false;
      }

      setAuthBusy(true);
      setAuthError('');
      pendingDefaultsRef.current = storedName
        ? { loginRole: 'student', displayName: storedName }
        : { loginRole: 'student' };

      try {
        const cred = await signInWithEmailLink(auth, targetEmail, window.location.href);
        const signedInUser = cred.user;
        try {
          window.localStorage.removeItem(EMAIL_LINK_STORAGE_KEY);
          window.localStorage.removeItem(EMAIL_LINK_NAME_KEY);
        } catch {
          // ignore
        }
        if (storedName && !signedInUser.displayName) {
          try {
            await updateProfile(signedInUser, { displayName: storedName });
          } catch {
            // non-fatal
          }
        }
        // Clean query parameters from URL so refreshes don't re-attempt the consumed link
        window.history.replaceState({}, document.title, `${window.location.pathname}#/dashboard`);
        await Promise.race<boolean | null>([
          ensureUserProfiles(signedInUser),
          new Promise<null>((resolve) => window.setTimeout(() => resolve(null), 4000)),
        ]);
        setEmailLinkPending(false);
        setEmailLinkSent(false);
        setEmailLinkTarget('');
        pushToast(
          'success',
          'Email verified & signed in',
          `Welcome, ${signedInUser.displayName || targetEmail}!`,
        );
        navigate('dashboard');
        return true;
      } catch (error: unknown) {
        pendingDefaultsRef.current = null;
        const code =
          typeof error === 'object' && error !== null && 'code' in error
            ? String((error as { code?: unknown }).code)
            : '';
        if (code === 'auth/expired-action-code' || code === 'auth/invalid-action-code') {
          setAuthError('This sign-in link has expired or was already used. Request a new email link.');
        } else if (code === 'auth/invalid-email') {
          setAuthError('That email does not match the link. Please enter the email you requested it with.');
        } else {
          setAuthError(`Could not complete email sign-in${code ? ` (${code})` : ''}.`);
        }
        setEmailLinkPending(true);
        setRoute('auth');
        return false;
      } finally {
        setAuthBusy(false);
      }
    },
    [ensureUserProfiles, navigate, pushToast],
  );

  // Auto-complete Firebase passwordless email sign-in link when returning from inbox
  useEffect(() => {
    if (isSignInWithEmailLink(auth, window.location.href)) {
      void completeEmailSignInLink();
    }
  }, [completeEmailSignInLink]);

  const signOut = useCallback(async () => {
    profileInitRef.current.clear();
    pendingDefaultsRef.current = null;
    confirmationRef.current = null;
    setPhoneOtpSent(false);
    setPhoneOtpTarget('');
    setEmailLinkSent(false);
    setEmailLinkTarget('');
    setEmailLinkPending(false);
    clearRecaptcha();
    await firebaseSignOut(auth);
    pushToast('info', 'Signed out', 'You can continue exploring campus stats anytime.');
    navigate('landing');
  }, [clearRecaptcha, navigate, pushToast]);

  const updateMyProfile = useCallback(
    async (input: UpdateProfileInput) => {
      if (!firebaseUser) {
        pushToast('info', 'Sign in required', 'Sign in with Google to save your campus profile.');
        navigate('auth');
        return;
      }
      const displayName = input.displayName.trim().slice(0, 80);
      const department = input.department.trim().slice(0, 80);
      const yearLevel = input.yearLevel.trim().slice(0, 40);
      if (!displayName || !department) {
        pushToast('error', 'Missing details', 'Please provide your name and department.');
        return;
      }
      const batch = writeBatch(db);
      batch.update(doc(db, 'users', firebaseUser.uid), {
        displayName,
        department,
        yearLevel,
        updatedAt: serverTimestamp(),
      });
      batch.update(doc(db, 'publicProfiles', firebaseUser.uid), {
        displayName,
        department,
        yearLevel,
        updatedAt: serverTimestamp(),
      });
      try {
        await batch.commit();
        setUserProfile((prev) => (prev ? { ...prev, displayName, department, yearLevel } : prev));
        setPublicProfile((prev) => (prev ? { ...prev, displayName, department, yearLevel } : prev));
        pushToast('success', 'Profile updated', `${displayName} · ${department}`);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `users/${firebaseUser.uid}`);
      }
    },
    [firebaseUser, navigate, pushToast],
  );

  const joinActivity = useCallback(
    async (activity: ActivityRecord) => {
      if (!firebaseUser) {
        pushToast('info', 'Sign in to join', 'Sign in with Google to track joined activities.');
        navigate('auth');
        return;
      }
      if (joinedActivityIds.includes(activity.id)) {
        pushToast('info', 'Already joined', `You are enrolled in ${activity.title}.`);
        return;
      }

      const nextJoined = [...joinedActivityIds, activity.id];
      setJoinedActivityIds(nextJoined);
      try {
        window.localStorage.setItem('ecotrack-joined-activities', JSON.stringify(nextJoined));
      } catch {
        // ignore storage errors
      }

      if (!activity.isBaseline) {
        try {
          await updateDoc(doc(db, 'activities', activity.id), {
            participantCount: increment(1),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          console.warn('Could not increment activity count:', error);
        }
      }
      pushToast('success', 'Activity joined', `Submit evidence anytime to earn +${activity.points} EcoPoints.`);
    },
    [firebaseUser, joinedActivityIds, navigate, pushToast],
  );

  const submitParticipation = useCallback(
    async (input: SubmitEvidenceInput): Promise<boolean> => {
      if (!firebaseUser) {
        pushToast('info', 'Sign in required', 'Sign in with Google to submit evidence for review.');
        navigate('auth');
        return false;
      }

      const description = input.description.trim().slice(0, 600);
      if (description.length < 5) {
        pushToast('error', 'Description too short', 'Please add at least 5 characters describing your action.');
        return false;
      }

      const submissionId = makeDocId('sub');
      const clampedPoints = Math.min(500, Math.max(5, Math.round(input.points)));
      const clampedCo2 = Math.min(100, Math.max(0, Number(input.co2Kg)));

      const payload = {
        userId: firebaseUser.uid,
        userName: activeDisplayName.slice(0, 80),
        department: activeDepartment.slice(0, 80),
        teamId: (myTeam?.id || '').slice(0, 128),
        teamName: (myTeam?.name || '').slice(0, 80),
        activityId: input.activityId.slice(0, 128),
        activityTitle: input.activityTitle.slice(0, 120),
        sourceType: input.sourceType,
        points: clampedPoints,
        co2Kg: clampedCo2,
        description,
        evidenceUrl: input.evidenceUrl.trim().slice(0, 500),
        evidenceNote: input.evidenceNote.trim().slice(0, 200),
        status: 'pending' as const,
        reviewedBy: '',
        reviewNote: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      try {
        await setDoc(doc(db, 'submissions', submissionId), payload);
        pushToast(
          'success',
          'Submission sent for review',
          `Faculty will verify "${input.activityTitle}" before awarding +${clampedPoints} EcoPoints.`,
        );
        return true;
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `submissions/${submissionId}`);
      }
    },
    [firebaseUser, activeDisplayName, activeDepartment, myTeam, navigate, pushToast],
  );

  const createTeam = useCallback(
    async (input: CreateTeamInput): Promise<TeamRecord | null> => {
      if (!firebaseUser) {
        pushToast('info', 'Sign in required', 'Sign in with Google to create a campus team.');
        navigate('auth');
        return null;
      }
      const name = input.name.trim().slice(0, 80);
      const department = input.department.trim().slice(0, 80);
      const description = input.description.trim().slice(0, 300);
      if (name.length < 2) {
        pushToast('error', 'Team name required', 'Enter a team name of at least 2 characters.');
        return null;
      }

      const teamId = makeDocId('team');
      const code = generateTeamCode(name);
      const batch = writeBatch(db);
      const teamRef = doc(db, 'teams', teamId);
      const memberRef = doc(db, 'teams', teamId, 'members', firebaseUser.uid);

      batch.set(teamRef, {
        name,
        code,
        department,
        description,
        creatorId: firebaseUser.uid,
        memberCount: 1,
        totalPoints: 0,
        goalPoints: 5000,
        isPublic: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      batch.set(memberRef, {
        uid: firebaseUser.uid,
        teamId,
        displayName: activeDisplayName.slice(0, 80),
        department,
        role: 'captain',
        joinedAt: serverTimestamp(),
      });
      batch.update(doc(db, 'users', firebaseUser.uid), {
        teamId,
        updatedAt: serverTimestamp(),
      });
      batch.update(doc(db, 'publicProfiles', firebaseUser.uid), {
        teamId,
        teamName: name,
        updatedAt: serverTimestamp(),
      });

      try {
        await batch.commit();
        pushToast('success', 'Team created', `Share code ${code} with your teammates to join ${name}.`);
        return {
          id: teamId,
          name,
          code,
          department,
          description,
          creatorId: firebaseUser.uid,
          memberCount: 1,
          totalPoints: 0,
          goalPoints: 5000,
          isPublic: true,
        };
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `teams/${teamId}`);
      }
    },
    [firebaseUser, activeDisplayName, navigate, pushToast],
  );

  const joinTeamByCode = useCallback(
    async (rawCode: string): Promise<boolean> => {
      if (!firebaseUser) {
        pushToast('info', 'Sign in required', 'Sign in with Google to join a team.');
        navigate('auth');
        return false;
      }
      const code = rawCode.trim().toUpperCase();
      if (!code) {
        pushToast('error', 'Enter a team code', 'Try codes like SOL-918, ECO-742, or ZRO-305.');
        return false;
      }
      const target = teams.find((t) => t.code.toUpperCase() === code);
      if (!target) {
        pushToast('error', 'Team code not found', `No active campus team matches "${code}".`);
        return false;
      }

      if (target.isBaseline) {
        // Materialize baseline team association on user's profile (no mutation on missing FS team doc)
        const batch = writeBatch(db);
        batch.update(doc(db, 'users', firebaseUser.uid), {
          teamId: target.id,
          updatedAt: serverTimestamp(),
        });
        batch.update(doc(db, 'publicProfiles', firebaseUser.uid), {
          teamId: target.id,
          teamName: target.name,
          updatedAt: serverTimestamp(),
        });
        try {
          await batch.commit();
          setUserProfile((prev) => (prev ? { ...prev, teamId: target.id } : prev));
          setPublicProfile((prev) =>
            prev ? { ...prev, teamId: target.id, teamName: target.name } : prev,
          );
          pushToast('success', 'Joined team', `You are now part of ${target.name} (${target.code}).`);
          return true;
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, `users/${firebaseUser.uid}`);
        }
      }

      const memberRef = doc(db, 'teams', target.id, 'members', firebaseUser.uid);
      const existingMember = await getDoc(memberRef);
      if (existingMember.exists()) {
        pushToast('info', 'Already a member', `You are already on ${target.name}.`);
        return true;
      }

      const batch = writeBatch(db);
      batch.set(memberRef, {
        uid: firebaseUser.uid,
        teamId: target.id,
        displayName: activeDisplayName.slice(0, 80),
        department: activeDepartment.slice(0, 80),
        role: 'member',
        joinedAt: serverTimestamp(),
      });
      batch.update(doc(db, 'teams', target.id), {
        memberCount: increment(1),
        updatedAt: serverTimestamp(),
      });
      batch.update(doc(db, 'users', firebaseUser.uid), {
        teamId: target.id,
        updatedAt: serverTimestamp(),
      });
      batch.update(doc(db, 'publicProfiles', firebaseUser.uid), {
        teamId: target.id,
        teamName: target.name,
        updatedAt: serverTimestamp(),
      });
      try {
        await batch.commit();
        pushToast('success', 'Joined team', `Welcome to ${target.name} (${target.code}).`);
        return true;
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `teams/${target.id}`);
      }
    },
    [firebaseUser, teams, activeDisplayName, activeDepartment, navigate, pushToast],
  );

  const logChallengeStep = useCallback(
    async (challenge: ChallengeRecord) => {
      if (!firebaseUser) {
        pushToast('info', 'Sign in required', 'Sign in with Google to log challenge check-ins.');
        navigate('auth');
        return;
      }
      if (challenge.currentCount >= challenge.targetCount) {
        pushToast('info', 'Challenge complete', `You already completed ${challenge.title}.`);
        return;
      }

      const nextCount = Math.min(challenge.targetCount, challenge.currentCount + 1);
      const completed = nextCount >= challenge.targetCount;
      const progressId = `${firebaseUser.uid}_${challenge.id}`;
      const progressRef = doc(db, 'challengeProgress', progressId);

      try {
        const snap = await getDoc(progressRef);
        if (!snap.exists()) {
          await setDoc(progressRef, {
            userId: firebaseUser.uid,
            challengeId: challenge.id,
            challengeTitle: challenge.title.slice(0, 120),
            currentCount: nextCount,
            targetCount: challenge.targetCount,
            completed,
            updatedAt: serverTimestamp(),
          });
        } else {
          await updateDoc(progressRef, {
            currentCount: nextCount,
            completed,
            updatedAt: serverTimestamp(),
          });
        }

        if (completed) {
          await submitParticipation({
            activityId: challenge.id,
            activityTitle: challenge.title,
            sourceType: 'challenge',
            points: challenge.points,
            co2Kg: challenge.co2Kg,
            description: `Completed ${nextCount}/${challenge.targetCount} check-ins for "${challenge.title}".`,
            evidenceUrl: '',
            evidenceNote: 'Automatic challenge completion check-in',
          });
        } else {
          pushToast(
            'success',
            'Check-in recorded',
            `${challenge.title}: ${nextCount} / ${challenge.targetCount} completed.`,
          );
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `challengeProgress/${progressId}`);
      }
    },
    [firebaseUser, navigate, pushToast, submitParticipation],
  );

  const reviewSubmission = useCallback(
    async (
      submission: SubmissionRecord,
      decision: 'approved' | 'rejected',
      reviewNote: string,
    ): Promise<boolean> => {
      if (!firebaseUser || !isFacultyAdmin) {
        pushToast('error', 'Faculty access required', 'Only faculty administrators can verify submissions.');
        return false;
      }
      if (submission.status !== 'pending') {
        pushToast('info', 'Already reviewed', 'This submission has already reached a final status.');
        return false;
      }

      const batch = writeBatch(db);
      const subRef = doc(db, 'submissions', submission.id);
      batch.update(subRef, {
        status: decision,
        reviewedBy: firebaseUser.uid,
        reviewNote: reviewNote.trim().slice(0, 300),
        updatedAt: serverTimestamp(),
      });

      if (decision === 'approved') {
        const pubRef = doc(db, 'publicProfiles', submission.userId);
        batch.update(pubRef, {
          ecoPoints: increment(submission.points),
          completedCount: increment(1),
          co2OffsetKg: increment(submission.co2Kg),
          streakDays: increment(1),
          updatedAt: serverTimestamp(),
        });

        if (submission.teamId && fsTeams.some((t) => t.id === submission.teamId)) {
          const teamRef = doc(db, 'teams', submission.teamId);
          batch.update(teamRef, {
            totalPoints: increment(submission.points),
            updatedAt: serverTimestamp(),
          });
        }
      }

      try {
        await batch.commit();
        pushToast(
          decision === 'approved' ? 'success' : 'info',
          decision === 'approved' ? 'Submission verified' : 'Submission rejected',
          decision === 'approved'
            ? `+${submission.points} EcoPoints awarded to ${submission.userName}.`
            : `${submission.userName}'s submission was returned.`,
        );
        return true;
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `submissions/${submission.id}`);
      }
    },
    [firebaseUser, isFacultyAdmin, fsTeams, pushToast],
  );

  const seedCampusCatalog = useCallback(async () => {
    if (!firebaseUser || !isFacultyAdmin || seeding) return;
    setSeeding(true);
    try {
      const sentinelRef = doc(db, 'seedMeta', 'campus_v1');
      const snap = await getDoc(sentinelRef);
      if (snap.exists() && snap.data()?.seeded) {
        setCatalogSeeded(true);
        pushToast('info', 'Catalog already initialized', 'All campus activities and challenges are live.');
        return;
      }

      const batch = writeBatch(db);
      BASELINE_ACTIVITIES.forEach((act) => {
        batch.set(doc(db, 'activities', act.id), {
          title: act.title,
          description: act.description,
          type: act.type,
          category: act.category,
          points: act.points,
          co2Kg: act.co2Kg,
          endsLabel: act.endsLabel,
          location: act.location,
          participantCount: act.participantCount,
          isActive: true,
          createdBy: firebaseUser.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });

      BASELINE_CHALLENGES.forEach((chl) => {
        batch.set(doc(db, 'challenges', chl.id), {
          title: chl.title,
          description: chl.description,
          cadence: chl.cadence,
          targetCount: chl.targetCount,
          points: chl.points,
          co2Kg: chl.co2Kg,
          endsLabel: chl.endsLabel,
          isActive: true,
          createdBy: firebaseUser.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });

      batch.set(sentinelRef, {
        seeded: true,
        seededBy: firebaseUser.uid,
        seededAt: serverTimestamp(),
      });

      await batch.commit();
      // Refresh catalog read explicitly
      await getDocs(query(collection(db, 'activities'), where('isActive', '==', true), limit(20)));
      setCatalogSeeded(true);
      pushToast('success', 'Campus catalog synced', 'Activities and challenges are now persisted in Firestore.');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'seedMeta/campus_v1');
    } finally {
      setSeeding(false);
    }
  }, [firebaseUser, isFacultyAdmin, seeding, pushToast]);

  const value: EcoTrackContextValue = {
    route,
    navigate,
    darkMode,
    toggleDarkMode,
    authReady,
    firebaseUser,
    userProfile,
    publicProfile,
    isFacultyAdmin,
    isAuthenticated: Boolean(firebaseUser),
    authBusy,
    authError,
    clearAuthError,
    signInWithGoogle,
    signInWithEmail,
    registerStudentWithEmail,
    sendPhoneOtp,
    verifyPhoneOtp,
    resetPhoneOtp,
    phoneOtpSent,
    phoneOtpTarget,
    sendEmailSignInLink,
    completeEmailSignInLink,
    resetEmailLink,
    emailLinkSent,
    emailLinkTarget,
    emailLinkPending,
    sendPasswordReset,
    resendVerificationEmail,
    refreshEmailVerification,
    signOut,
    updateMyProfile,
    activities,
    teams,
    challenges,
    leaderboardProfiles,
    mySubmissions,
    reviewQueueSubmissions,
    joinedActivityIds,
    myTeam,
    catalogSeeded,
    seeding,
    activeDisplayName,
    activeDepartment,
    activeYearLevel,
    activeAvatarUrl,
    activeEcoPoints,
    activeCompletedCount,
    activeCo2OffsetKg,
    activeStreakDays,
    activePendingCount,
    activeTeamName,
    joinActivity,
    submitParticipation,
    createTeam,
    joinTeamByCode,
    logChallengeStep,
    reviewSubmission,
    seedCampusCatalog,
    toasts,
    dismissToast,
    pushToast,
  };

  return <EcoTrackContext.Provider value={value}>{children}</EcoTrackContext.Provider>;
}

export function useEcoTrack(): EcoTrackContextValue {
  const ctx = useContext(EcoTrackContext);
  if (!ctx) throw new Error('useEcoTrack must be used within EcoTrackProvider');
  return ctx;
}
