export type PageRoute =
  | 'landing'
  | 'auth'
  | 'dashboard'
  | 'my-impact'
  | 'activities'
  | 'challenges'
  | 'leaderboards';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  department: string;
  yearLevel: string;
  role: 'student' | 'faculty';
  teamId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PublicProfile {
  uid: string;
  displayName: string;
  department: string;
  yearLevel: string;
  teamId: string;
  teamName: string;
  avatarUrl: string;
  ecoPoints: number;
  completedCount: number;
  co2OffsetKg: number;
  streakDays: number;
  isPublic: boolean;
  isBaseline?: boolean;
  updatedAt?: unknown;
}

export interface TeamRecord {
  id: string;
  name: string;
  code: string;
  department: string;
  description: string;
  creatorId: string;
  memberCount: number;
  totalPoints: number;
  goalPoints: number;
  isPublic: boolean;
  memberAvatars?: { name: string; src: string }[];
  isBaseline?: boolean;
}

export interface ActivityRecord {
  id: string;
  title: string;
  description: string;
  type: 'individual' | 'team';
  category: string;
  points: number;
  co2Kg: number;
  endsLabel: string;
  location: string;
  participantCount: number;
  isActive: boolean;
  isBaseline?: boolean;
}

export interface ChallengeRecord {
  id: string;
  title: string;
  description: string;
  cadence: 'daily' | 'weekly';
  targetCount: number;
  currentCount: number;
  points: number;
  co2Kg: number;
  endsLabel: string;
  isActive: boolean;
  isBaseline?: boolean;
}

export interface SubmissionRecord {
  id: string;
  userId: string;
  userName: string;
  department: string;
  teamId: string;
  teamName: string;
  activityId: string;
  activityTitle: string;
  sourceType: 'activity' | 'challenge';
  points: number;
  co2Kg: number;
  description: string;
  evidenceUrl: string;
  evidenceNote: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewedBy: string;
  reviewNote: string;
  dateLabel: string;
  createdAtMs: number;
  isBaseline?: boolean;
}

export interface ToastMessage {
  id: string;
  tone: 'success' | 'info' | 'error';
  title: string;
  description?: string;
}

export interface ChatEntry {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}
