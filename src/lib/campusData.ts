import { ASSETS } from './assets';
import type {
  ActivityRecord,
  ChallengeRecord,
  PublicProfile,
  SubmissionRecord,
  TeamRecord,
} from './types';

export const DEPARTMENTS = [
  'Environmental Engineering',
  'Architecture & Urban Design',
  'Computer Science',
  'Biological Sciences',
  'Civil Engineering',
  'Mechanical Engineering',
] as const;

export const YEAR_LEVELS = [
  'Freshman',
  'Sophomore',
  'Junior',
  'Senior',
  'Graduate',
  'Faculty',
] as const;

export const BASELINE_ACTIVITIES: ActivityRecord[] = [
  {
    id: 'act-bottle-recycling',
    title: 'Plastic & Can Recycling Drop',
    description:
      'Rinse and deposit plastic bottles or aluminum cans at any campus blue bin kiosk and submit a photo.',
    type: 'individual',
    category: 'Recycling',
    points: 80,
    co2Kg: 7,
    endsLabel: 'Daily · Open 24/7',
    location: 'Student Union & Dorm Recycling Bays',
    participantCount: 284,
    isActive: true,
    isBaseline: true,
  },
  {
    id: 'act-lab-lights-off',
    title: 'Lab Lights-Off Patrol',
    description:
      'Verify idle monitors, power strips, and overhead lighting are turned off after evening classes.',
    type: 'team',
    category: 'Electricity',
    points: 120,
    co2Kg: 18,
    endsLabel: 'Thu 8:30 PM',
    location: 'Engineering & Science Halls',
    participantCount: 68,
    isActive: true,
    isBaseline: true,
  },
  {
    id: 'act-ewaste-drop',
    title: 'E-Waste & Battery Recycling',
    description:
      'Bring dead batteries, tangled chargers, or broken cables to the certified campus e-waste kiosk.',
    type: 'individual',
    category: 'Recycling',
    points: 110,
    co2Kg: 9,
    endsLabel: 'Open Mon–Fri',
    location: 'Engineering Hall Room 104',
    participantCount: 142,
    isActive: true,
    isBaseline: true,
  },
  {
    id: 'act-unplug-dorm',
    title: 'Phantom Load Unplug Audit',
    description:
      'Unplug idle chargers, printers, and AC units in common rooms during peak evening hours.',
    type: 'individual',
    category: 'Electricity',
    points: 95,
    co2Kg: 14,
    endsLabel: 'Ends Sun 10:00 PM',
    location: 'All Residence Halls',
    participantCount: 196,
    isActive: true,
    isBaseline: true,
  },
  {
    id: 'act-cardboard-drive',
    title: 'Paper & Cardboard Recycling Drive',
    description:
      'Flatten shipping boxes and sort clean study notes into dry-paper recycling bins with your squad.',
    type: 'team',
    category: 'Recycling',
    points: 220,
    co2Kg: 21,
    endsLabel: 'Sat 11:00 AM',
    location: 'Library Commons & Dorm Docks',
    participantCount: 54,
    isActive: true,
    isBaseline: true,
  },
  {
    id: 'act-daylight-study',
    title: 'Daylight Study Hour Challenge',
    description:
      'Study by window light with overhead lamps switched off in group lounges for 2 continuous hours.',
    type: 'team',
    category: 'Electricity',
    points: 150,
    co2Kg: 16,
    endsLabel: 'Ends Fri 5:00 PM',
    location: 'North Quad Study Lounges',
    participantCount: 112,
    isActive: true,
    isBaseline: true,
  },
];

export const BASELINE_TEAMS: TeamRecord[] = [
  {
    id: 'team-solar-squad',
    name: 'Power Savers Guild',
    code: 'SOL-918',
    department: 'Environmental Engineering',
    description: 'Running evening lights-off patrols and cutting standby electricity use across Engineering Hall.',
    creatorId: 'baseline-maya',
    memberCount: 18,
    totalPoints: 4820,
    goalPoints: 5800,
    isPublic: true,
    memberAvatars: [
      { name: 'Maya Lin', src: ASSETS.avatarMaya },
      { name: 'Liam Patel', src: ASSETS.avatarLiam },
      { name: 'Priya Nair', src: ASSETS.avatarPriya },
    ],
    isBaseline: true,
  },
  {
    id: 'team-green-roof',
    name: 'Campus Recycle Crew',
    code: 'ECO-742',
    department: 'Architecture & Urban Design',
    description: 'Sorting plastics, cardboard, and e-waste across studio floors to hit zero landfill targets.',
    creatorId: 'baseline-priya',
    memberCount: 14,
    totalPoints: 4310,
    goalPoints: 5800,
    isPublic: true,
    memberAvatars: [
      { name: 'Priya Nair', src: ASSETS.avatarPriya },
      { name: 'Marcus Cole', src: '' },
    ],
    isBaseline: true,
  },
  {
    id: 'team-zero-waste',
    name: 'Volt & Bin Collective',
    code: 'ZRO-305',
    department: 'Biological Sciences',
    description: 'Balancing weekly dorm recycling drives with peak-hour electricity reduction streaks.',
    creatorId: 'baseline-liam',
    memberCount: 22,
    totalPoints: 3980,
    goalPoints: 5800,
    isPublic: true,
    memberAvatars: [
      { name: 'Liam Patel', src: ASSETS.avatarLiam },
      { name: 'Marcus Cole', src: '' },
    ],
    isBaseline: true,
  },
];

export const BASELINE_CHALLENGES: ChallengeRecord[] = [
  {
    id: 'chl-recycle-bottles',
    title: 'Recycle 5 Bottles or Cans',
    description: 'Rinse and deposit 5 clean recyclables at any blue campus bin and log your check-in.',
    cadence: 'daily',
    targetCount: 1,
    currentCount: 1,
    points: 60,
    co2Kg: 3,
    endsLabel: 'Recycling · Blue Bins Campus-Wide · Verified today at 9:14 AM',
    isActive: true,
    isBaseline: true,
  },
  {
    id: 'chl-lights-off',
    title: 'Dorm Lights-Off Hour',
    description: 'Switch off overhead lights and AC in empty study or dorm rooms for 60 minutes daily.',
    cadence: 'daily',
    targetCount: 2,
    currentCount: 1,
    points: 75,
    co2Kg: 6,
    endsLabel: 'Electricity · Ends tonight 11:00 PM · All Residence Halls',
    isActive: true,
    isBaseline: true,
  },
  {
    id: 'chl-unplug-labs',
    title: 'Unplug Idle Lab Workstations',
    description: 'Power down monitors, chargers, and bench gear before leaving evening labs.',
    cadence: 'weekly',
    targetCount: 4,
    currentCount: 1,
    points: 180,
    co2Kg: 22,
    endsLabel: 'Electricity · Ends Friday 6:00 PM · Engineering & Science Halls',
    isActive: true,
    isBaseline: true,
  },
  {
    id: 'chl-paper-ewaste',
    title: 'Cardboard & E-Waste Drop Week',
    description: 'Recycle flattened boxes, notebooks, or dead batteries at Library & Eng Hall kiosks.',
    cadence: 'weekly',
    targetCount: 3,
    currentCount: 0,
    points: 200,
    co2Kg: 16,
    endsLabel: 'Recycling · Ends Sunday 11:59 PM',
    isActive: true,
    isBaseline: true,
  },
];

export const BASELINE_PEERS: PublicProfile[] = [
  {
    uid: 'peer-priya',
    displayName: 'Priya Nair',
    department: 'Architecture & Urban Design',
    yearLevel: 'Senior',
    teamId: 'team-green-roof',
    teamName: 'Campus Recycle Crew',
    avatarUrl: ASSETS.avatarPriya,
    ecoPoints: 3490,
    completedCount: 31,
    co2OffsetKg: 184,
    streakDays: 18,
    isPublic: true,
    isBaseline: true,
  },
  {
    uid: 'peer-liam',
    displayName: 'Liam Patel',
    department: 'Computer Science',
    yearLevel: 'Junior',
    teamId: 'team-zero-waste',
    teamName: 'Volt & Bin Collective',
    avatarUrl: ASSETS.avatarLiam,
    ecoPoints: 3180,
    completedCount: 27,
    co2OffsetKg: 162,
    streakDays: 14,
    isPublic: true,
    isBaseline: true,
  },
  {
    uid: 'peer-marcus',
    displayName: 'Marcus Cole',
    department: 'Biological Sciences',
    yearLevel: 'Senior',
    teamId: 'team-zero-waste',
    teamName: 'Volt & Bin Collective',
    avatarUrl: '',
    ecoPoints: 2960,
    completedCount: 25,
    co2OffsetKg: 148,
    streakDays: 11,
    isPublic: true,
    isBaseline: true,
  },
  {
    uid: 'peer-maya',
    displayName: 'Maya Lin',
    department: 'Environmental Engineering',
    yearLevel: 'Junior',
    teamId: 'team-solar-squad',
    teamName: 'Power Savers Guild',
    avatarUrl: ASSETS.avatarMaya,
    ecoPoints: 2840,
    completedCount: 24,
    co2OffsetKg: 142,
    streakDays: 12,
    isPublic: true,
    isBaseline: true,
  },
  {
    uid: 'peer-elena',
    displayName: 'Elena Brooks',
    department: 'Civil Engineering',
    yearLevel: 'Sophomore',
    teamId: 'team-solar-squad',
    teamName: 'Power Savers Guild',
    avatarUrl: '',
    ecoPoints: 2690,
    completedCount: 22,
    co2OffsetKg: 129,
    streakDays: 9,
    isPublic: true,
    isBaseline: true,
  },
];

export const BASELINE_SUBMISSIONS: SubmissionRecord[] = [
  {
    id: 'sub-baseline-1',
    userId: 'peer-maya',
    userName: 'Maya Lin',
    department: 'Environmental Engineering',
    teamId: 'team-solar-squad',
    teamName: 'Power Savers Guild',
    activityId: 'act-ewaste-drop',
    activityTitle: 'E-Waste & Battery Recycling',
    sourceType: 'activity',
    points: 110,
    co2Kg: 9,
    description: 'Dropped off 6 AA batteries and 2 broken USB-C cables at Engineering Hall Room 104 kiosk.',
    evidenceUrl: '',
    evidenceNote: 'Kiosk QR verification stamp',
    status: 'approved',
    reviewedBy: 'admin-seed',
    reviewNote: 'Verified at Room 104 drop kiosk.',
    dateLabel: 'Dec 28, 2026',
    createdAtMs: Date.now() - 1000 * 60 * 60 * 20,
    isBaseline: true,
  },
  {
    id: 'sub-baseline-2',
    userId: 'peer-maya',
    userName: 'Maya Lin',
    department: 'Environmental Engineering',
    teamId: 'team-solar-squad',
    teamName: 'Power Savers Guild',
    activityId: 'act-lab-lights-off',
    activityTitle: 'Lab Lights-Off Patrol',
    sourceType: 'activity',
    points: 120,
    co2Kg: 18,
    description: 'Powered down 14 idle monitors and turned off overhead lights in Lab 204 after 8 PM.',
    evidenceUrl: '',
    evidenceNote: 'Checklist photo submitted for admin review',
    status: 'pending',
    reviewedBy: '',
    reviewNote: '',
    dateLabel: 'Dec 26, 2026',
    createdAtMs: Date.now() - 1000 * 60 * 60 * 68,
    isBaseline: true,
  },
  {
    id: 'sub-baseline-3',
    userId: 'peer-maya',
    userName: 'Maya Lin',
    department: 'Environmental Engineering',
    teamId: 'team-solar-squad',
    teamName: 'Power Savers Guild',
    activityId: 'act-bottle-recycling',
    activityTitle: 'Plastic & Can Recycling Drop',
    sourceType: 'activity',
    points: 80,
    co2Kg: 7,
    description: 'Rinsed and recycled 12 plastic bottles and aluminum cans at Student Union blue bin.',
    evidenceUrl: '',
    evidenceNote: 'Blue bin station photo',
    status: 'approved',
    reviewedBy: 'admin-seed',
    reviewNote: 'Confirmed clean sorted recyclables.',
    dateLabel: 'Dec 24, 2026',
    createdAtMs: Date.now() - 1000 * 60 * 60 * 116,
    isBaseline: true,
  },
];

export const BASELINE_DEPARTMENT_TOTALS = [
  { name: 'Environmental Engineering', points: 42840 },
  { name: 'Architecture & Urban Design', points: 38190 },
  { name: 'Computer Science', points: 34520 },
  { name: 'Biological Sciences', points: 29480 },
  { name: 'Civil Engineering', points: 24110 },
];

export const MONTHLY_CO2_SERIES = [
  { month: 'Aug', kg: 940, fill: '#38BDF8', opacity: 0.75 },
  { month: 'Sep', kg: 1260, fill: '#2DD4BF', opacity: 0.85 },
  { month: 'Oct', kg: 1620, fill: '#10B981', opacity: 1 },
  { month: 'Nov', kg: 1940, fill: '#34D399', opacity: 1 },
  { month: 'Dec', kg: 2260, fill: '#FBBF24', opacity: 1 },
];

export const WEEKLY_PARTICIPATION_SERIES = [
  { day: 'Mon', checkIns: 380, co2Kg: 145 },
  { day: 'Tue', checkIns: 465, co2Kg: 178 },
  { day: 'Wed', checkIns: 440, co2Kg: 168 },
  { day: 'Thu', checkIns: 590, co2Kg: 215 },
  { day: 'Fri', checkIns: 660, co2Kg: 242 },
  { day: 'Sat', checkIns: 720, co2Kg: 264 },
  { day: 'Sun', checkIns: 785, co2Kg: 298 },
];

export function formatShortDate(ms: number): string {
  return new Date(ms).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function generateTeamCode(teamName: string): string {
  const letters = teamName
    .toUpperCase()
    .replace(/[^A-Z]/g, '')
    .slice(0, 3)
    .padEnd(3, 'E');
  const digits = Math.floor(100 + Math.random() * 900);
  return `${letters}-${digits}`;
}

export function getTierInfo(points: number): {
  name: string;
  nextName: string;
  nextTarget: number;
  progressPct: number;
  remaining: number;
} {
  if (points >= 5000) {
    return {
      name: 'Emerald Fellow',
      nextName: 'Campus Steward',
      nextTarget: 7500,
      progressPct: Math.min(100, (points / 7500) * 100),
      remaining: Math.max(0, 7500 - points),
    };
  }
  if (points >= 3000) {
    return {
      name: 'Gold Canopy',
      nextName: 'Emerald Fellow',
      nextTarget: 5000,
      progressPct: Math.min(100, ((points - 3000) / 2000) * 100),
      remaining: Math.max(0, 5000 - points),
    };
  }
  return {
    name: 'Gold Canopy',
    nextName: 'Gold Canopy',
    nextTarget: 3000,
    progressPct: Math.min(100, (points / 3000) * 100),
    remaining: Math.max(0, 3000 - points),
  };
}
