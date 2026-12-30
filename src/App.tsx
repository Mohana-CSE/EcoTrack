import { ErrorBoundary } from './components/ErrorBoundary';
import { ToastStack } from './components/ToastStack';
import { EcoTrackProvider, useEcoTrack } from './context/EcoTrackContext';
import { ActivitiesAndTeams } from './pages/ActivitiesAndTeams';
import { AuthPage } from './pages/AuthPage';
import { ChallengesAndAI } from './pages/ChallengesAndAI';
import { LandingPage } from './pages/LandingPage';
import { Leaderboards } from './pages/Leaderboards';
import { MainDashboard } from './pages/MainDashboard';
import { StudentDashboard } from './pages/StudentDashboard';

function EcoTrackRouter() {
  const { route } = useEcoTrack();

  switch (route) {
    case 'auth':
      return <AuthPage />;
    case 'dashboard':
      return <MainDashboard />;
    case 'my-impact':
      return <StudentDashboard />;
    case 'activities':
      return <ActivitiesAndTeams />;
    case 'challenges':
      return <ChallengesAndAI />;
    case 'leaderboards':
      return <Leaderboards />;
    case 'landing':
    default:
      return <LandingPage />;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <EcoTrackProvider>
        <EcoTrackRouter />
        <ToastStack />
      </EcoTrackProvider>
    </ErrorBoundary>
  );
}
