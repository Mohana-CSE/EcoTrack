import React, { useState } from 'react';
import {
  Bot,
  LayoutDashboard,
  Leaf,
  LogOut,
  Menu,
  Moon,
  Sun,
  Trophy,
  User,
  Users,
  X,
} from 'lucide-react';
import { useEcoTrack } from '../context/EcoTrackContext';
import type { PageRoute } from '../lib/types';
import { Avatar } from './Avatar';
import { BrandLogo } from './BrandLogo';

interface WorkspaceShellProps {
  title: string;
  subtitle: string;
  ctaLabel?: string;
  ctaIcon?: React.ReactNode;
  onCtaClick?: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{ route: PageRoute; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { route: 'dashboard', label: 'Overview', icon: LayoutDashboard },
  { route: 'my-impact', label: 'My Impact', icon: User },
  { route: 'activities', label: 'Activities & Teams', icon: Users },
  { route: 'challenges', label: 'Challenges & AI', icon: Bot },
  { route: 'leaderboards', label: 'Leaderboards', icon: Trophy },
];

export function WorkspaceShell({
  title,
  subtitle,
  ctaLabel = 'Log Eco-Action',
  ctaIcon,
  onCtaClick,
  children,
}: WorkspaceShellProps) {
  const {
    route,
    navigate,
    darkMode,
    toggleDarkMode,
    isAuthenticated,
    isFacultyAdmin,
    signOut,
    activeDisplayName,
    activeAvatarUrl,
    activeEcoPoints,
  } = useEcoTrack();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (next: PageRoute) => {
    setMobileOpen(false);
    navigate(next);
  };

  const handleCta = () => {
    if (onCtaClick) {
      onCtaClick();
    } else {
      navigate('challenges');
    }
  };

  const sidebarContent = (
    <>
      <div className="flex flex-col gap-8">
        <div className="flex items-center justify-between">
          <BrandLogo compact onClick={() => handleNav('landing')} />
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-full border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav aria-label="Workspace navigation" className="flex flex-col gap-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = route === item.route;
            return (
              <button
                key={item.route}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => handleNav(item.route)}
                className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-[12px] font-label text-[14px] font-semibold transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="flex flex-col gap-2.5">
        <button
          type="button"
          onClick={() => handleNav('my-impact')}
          className="w-full rounded-[20px] bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-3.5 flex items-center gap-3 text-left hover:border-light-primary/50 dark:hover:border-dark-primary/50 transition-colors cursor-pointer"
        >
          <Avatar name={activeDisplayName} src={activeAvatarUrl} sizeClass="w-10 h-10" />
          <div className="min-w-0 flex-1">
            <p className="font-label text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
              {activeDisplayName}
            </p>
            <p className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums truncate">
              {activeEcoPoints.toLocaleString()} EcoPoints
              {isAuthenticated ? (isFacultyAdmin ? ' · Admin' : ' · Student') : ''}
            </p>
          </div>
        </button>

        {isAuthenticated ? (
          <button
            type="button"
            onClick={() => void signOut()}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container font-label text-[13px] font-semibold transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => handleNav('auth')}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-deep-forest dark:text-dark-on-secondary-container hover:opacity-90 font-label text-[13px] font-semibold transition-opacity cursor-pointer"
          >
            <span>Student / Admin Login</span>
          </button>
        )}
      </div>
    </>
  );

  return (
    <div className="min-h-screen flex bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-[260px] lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-r border-light-outline-variant dark:border-dark-outline-variant p-6 justify-between overflow-y-auto">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <button
            type="button"
            aria-label="Dismiss menu backdrop"
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-deep-forest/40"
          />
          <aside className="relative z-10 flex flex-col w-[268px] max-w-[85vw] h-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-r border-light-outline-variant dark:border-dark-outline-variant p-6 justify-between overflow-y-auto shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-light-surface/95 dark:bg-dark-surface/95 border-b border-light-outline-variant dark:border-dark-outline-variant px-4 sm:px-8 h-20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container shrink-0 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-headline text-[20px] sm:text-[22px] leading-[28px] font-bold tracking-[-0.2px] text-deep-forest dark:text-dark-on-surface truncate">
                {title}
              </h1>
              <p className="font-body text-[12px] leading-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                {subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-150 cursor-pointer"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={handleCta}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[12px] font-semibold hover:bg-emerald transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {ctaIcon || <Leaf className="w-4 h-4" />}
              <span>{ctaLabel}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto flex flex-col gap-6">
          {children}
        </main>
      </div>
    </div>
  );
}
