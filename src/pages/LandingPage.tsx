import { useEffect, useState } from 'react';
import { ArrowRight, BarChart3, Bot, MapPin, Users } from 'lucide-react';
import { useEcoTrack } from '../context/EcoTrackContext';
import { ASSETS } from '../lib/assets';
import { MONTHLY_CO2_SERIES } from '../lib/campusData';
import { Avatar } from '../components/Avatar';
import { BrandLogo } from '../components/BrandLogo';

function useAnimatedValue(target: number, durationMs = 700): number {
  const [val, setVal] = useState(target);
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setVal(target);
      return;
    }
    const start = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setVal(target * eased);
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target, durationMs]);
  return val;
}

export function LandingPage() {
  const { navigate, isAuthenticated, leaderboardProfiles } = useEcoTrack();
  const [hoveredMonth, setHoveredMonth] = useState<string | null>('Dec');

  const extraCo2Kg = leaderboardProfiles
    .filter((p) => !p.isBaseline)
    .reduce((acc, p) => acc + p.co2OffsetKg, 0);
  const extraStudents = leaderboardProfiles.filter((p) => !p.isBaseline).length;
  const extraCompleted = leaderboardProfiles
    .filter((p) => !p.isBaseline)
    .reduce((acc, p) => acc + p.completedCount, 0);

  const co2Tons = useAnimatedValue(42.8 + extraCo2Kg / 1000);
  const students = useAnimatedValue(3840 + extraStudents);
  const actions = useAnimatedValue(19420 + extraCompleted);
  const wastePct = useAnimatedValue(74);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      {/* Top Site Navigation (Clean 3-Zone Contract) */}
      <header className="sticky top-0 z-40 bg-light-surface/95 backdrop-blur-sm border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-20 flex items-center justify-between gap-8">
          <BrandLogo onClick={() => navigate('landing')} />

          <nav aria-label="Primary" className="hidden md:flex items-center gap-8">
            <button
              type="button"
              onClick={() => scrollToSection('about')}
              className="font-label text-[14px] font-semibold text-light-on-surface-variant hover:text-light-primary transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              About
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('features')}
              className="font-label text-[14px] font-semibold text-light-on-surface-variant hover:text-light-primary transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('how-it-works')}
              className="font-label text-[14px] font-semibold text-light-on-surface-variant hover:text-light-primary transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('impact')}
              className="font-label text-[14px] font-semibold text-light-on-surface-variant hover:text-light-primary transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Campus Impact
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate(isAuthenticated ? 'dashboard' : 'auth')}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2.5 rounded-full text-deep-forest hover:bg-light-surface-container-high font-label text-[14px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isAuthenticated ? 'Dashboard' : 'Student / Admin Login'}
            </button>
            <button
              type="button"
              onClick={() => navigate('dashboard')}
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary shadow-sm hover:bg-emerald active:scale-[0.98] transition-all font-label text-[14px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              Get Started
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-deep-forest text-pure-white">
          <img
            src={ASSETS.heroCampusForest}
            alt="Sunlit university campus quad surrounded by lush green trees and solar pavilion"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-deep-forest/95 via-deep-forest/80 to-emerald/60" />

          {/* Floating Decorative Leaves */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <svg className="animate-leaf absolute top-16 right-16 w-12 h-12 text-fresh-mint/40" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17 8C8 10 5.9 16.17 3.82 21.34l1.89.66.95-2.3c.48.17.98.3 1.34.3C19 20 22 3 22 3c-1 2-8 2.25-13 3.25S2 11.5 2 13.5s1.75 3.75 1.75 3.75C7 8 17 8 17 8Z" />
            </svg>
            <svg className="animate-leaf-slow absolute bottom-20 left-12 w-10 h-10 text-light-lime/35" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17 8C8 10 5.9 16.17 3.82 21.34l1.89.66.95-2.3c.48.17.98.3 1.34.3C19 20 22 3 22 3c-1 2-8 2.25-13 3.25S2 11.5 2 13.5s1.75 3.75 1.75 3.75C7 8 17 8 17 8Z" />
            </svg>
            <svg className="animate-leaf absolute top-1/2 right-1/3 w-8 h-8 text-fresh-mint/30" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17 8C8 10 5.9 16.17 3.82 21.34l1.89.66.95-2.3c.48.17.98.3 1.34.3C19 20 22 3 22 3c-1 2-8 2.25-13 3.25S2 11.5 2 13.5s1.75 3.75 1.75 3.75C7 8 17 8 17 8Z" />
            </svg>
          </div>

          <div className="relative max-w-7xl mx-auto px-4 sm:px-8 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-7 flex flex-col gap-6">
              <p className="inline-flex items-center gap-2 self-start font-label text-[12px] font-semibold tracking-wide text-fresh-mint">
                <MapPin className="w-4 h-4 shrink-0" />
                <span>Recycle · Save Electricity · Earn EcoPoints</span>
              </p>

              <h1 className="font-headline text-[36px] sm:text-[48px] lg:text-[56px] leading-[1.1] tracking-[-1.2px] font-extrabold text-pure-white text-balance">
                Recycle Smart. Save Power. Earn Points.
              </h1>

              <p className="font-body text-[16px] leading-[26px] text-fresh-mint max-w-[58ch]">
                Students log bottle, paper, and e-waste recycling alongside dorm and lab electricity-saving habits. Admins verify every action and release EcoPoints across campus leaderboards.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={() => navigate('dashboard')}
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-fresh-mint text-deep-forest font-label text-[14px] font-semibold hover:bg-light-lime active:scale-[0.98] transition-all shadow-md cursor-pointer"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('impact')}
                  className="inline-flex items-center justify-center px-6 py-3.5 rounded-full border border-fresh-mint/40 text-pure-white hover:bg-pure-white/10 font-label text-[14px] font-semibold transition-colors cursor-pointer"
                >
                  View Campus Impact
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-[28px] bg-pure-white/10 backdrop-blur-sm border border-fresh-mint/25 p-6 flex flex-col gap-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-[12px] font-semibold text-light-lime">
                    Live Campus Pulse
                  </span>
                  <span className="font-body text-[12px] font-semibold text-fresh-mint">
                    Fall Term Active
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-[20px] bg-deep-forest/75 border border-fresh-mint/15 p-4">
                    <p className="font-body text-[12px] text-fresh-mint">Electricity Saved</p>
                    <p className="font-headline text-[24px] sm:text-[26px] leading-[32px] font-bold text-pure-white tabular-nums mt-1">
                      18,450 kWh
                    </p>
                  </div>
                  <div className="rounded-[20px] bg-deep-forest/75 border border-fresh-mint/15 p-4">
                    <p className="font-body text-[12px] text-fresh-mint">Items Recycled</p>
                    <p className="font-headline text-[24px] sm:text-[26px] leading-[32px] font-bold text-pure-white tabular-nums mt-1">
                      {Math.round(14200 + extraCompleted * 5).toLocaleString()}
                    </p>
                  </div>
                  <div className="rounded-[20px] bg-deep-forest/75 border border-fresh-mint/15 p-4">
                    <p className="font-body text-[12px] text-fresh-mint">CO₂ Avoided</p>
                    <p className="font-headline text-[24px] sm:text-[26px] leading-[32px] font-bold text-pure-white tabular-nums mt-1">
                      {co2Tons.toFixed(1)} t
                    </p>
                  </div>
                  <div className="rounded-[20px] bg-deep-forest/75 border border-fresh-mint/15 p-4">
                    <p className="font-body text-[12px] text-fresh-mint">Waste Diverted</p>
                    <p className="font-headline text-[24px] sm:text-[26px] leading-[32px] font-bold text-pure-white tabular-nums mt-1">
                      {Math.round(wastePct)}%
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* About EcoTrack */}
        <section id="about" className="py-16 lg:py-20 max-w-7xl mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6">
              <img
                src={ASSETS.campusSolarGarden}
                alt="University students tending a sunlit rooftop campus garden with solar panels"
                referrerPolicy="no-referrer"
                className="w-full h-80 sm:h-96 object-cover rounded-[28px] shadow-md border border-light-outline-variant"
              />
            </div>
            <div className="lg:col-span-6 flex flex-col gap-4">
              <span className="font-label text-[12px] font-semibold text-light-primary">
                About EcoTrack
              </span>
              <h2 className="font-headline text-[28px] lg:text-[40px] leading-[1.15] tracking-[-0.8px] font-bold text-deep-forest text-balance">
                Rewarding every recycled item and kilowatt saved.
              </h2>
              <p className="font-body text-[16px] leading-[26px] text-light-on-surface-variant">
                Everyday dorm and lab actions add up fast—sorting bottles and batteries, flattening cardboard, unplugging idle chargers, and turning off empty-room lights. EcoTrack tracks it all and rewards verified effort with EcoPoints.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-5">
                  <p className="font-title text-[16px] font-semibold text-deep-forest">
                    Verified Impact
                  </p>
                  <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant mt-1">
                    Faculty verification of photo, QR rack, and meter check-ins ensures every EcoPoint reflects real savings.
                  </p>
                </div>
                <div className="rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-5">
                  <p className="font-title text-[16px] font-semibold text-deep-forest">
                    AI Sustainability Coach
                  </p>
                  <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant mt-1">
                    EcoAI recommends tailored daily habits based on your dorm, major, and weekly challenges.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Sustainability Features */}
        <section id="features" className="py-16 lg:py-20 bg-light-surface-container-low border-y border-light-outline-variant">
          <div className="max-w-7xl mx-auto px-4 sm:px-8">
            <div className="max-w-2xl mb-10">
              <span className="font-label text-[12px] font-semibold text-light-primary">
                Platform Capabilities
              </span>
              <h2 className="font-headline text-[28px] lg:text-[40px] leading-[1.15] tracking-[-0.8px] font-bold text-deep-forest mt-2 text-balance">
                Everything your campus needs to stay engaged.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              <article className="rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-6 shadow-sm hover:-translate-y-0.5 transition-transform duration-150 flex flex-col gap-3">
                <span className="inline-flex items-center justify-center w-11 h-11 rounded-[16px] bg-light-secondary-container text-deep-forest">
                  <BarChart3 className="w-5 h-5" />
                </span>
                <h3 className="font-headline text-[18px] font-semibold text-deep-forest mt-1">
                  Real-Time Analytics
                </h3>
                <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant">
                  Track carbon offsets, water conservation, and waste diversion across residence halls and faculties.
                </p>
              </article>

              <article className="rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-6 shadow-sm hover:-translate-y-0.5 transition-transform duration-150 flex flex-col gap-3">
                <span className="inline-flex items-center justify-center w-11 h-11 rounded-[16px] bg-light-tertiary-container text-deep-forest">
                  <Users className="w-5 h-5" />
                </span>
                <h3 className="font-headline text-[18px] font-semibold text-deep-forest mt-1">
                  Team & Dorm Squads
                </h3>
                <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant">
                  Create squads with 6-character joining codes, pool EcoPoints, and compete in friendly department leagues.
                </p>
              </article>

              <article className="rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-6 shadow-sm hover:-translate-y-0.5 transition-transform duration-150 flex flex-col gap-3">
                <span className="inline-flex items-center justify-center w-11 h-11 rounded-[16px] bg-light-secondary-container text-deep-forest">
                  <Bot className="w-5 h-5" />
                </span>
                <h3 className="font-headline text-[18px] font-semibold text-deep-forest mt-1">
                  EcoAI Assistant
                </h3>
                <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant">
                  Get instant answers on campus recycling rules, lab energy tips, and custom challenge ideas.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="py-16 lg:py-20 max-w-7xl mx-auto px-4 sm:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="font-label text-[12px] font-semibold text-light-primary">
              How It Works
            </span>
            <h2 className="font-headline text-[28px] lg:text-[40px] leading-[1.15] tracking-[-0.8px] font-bold text-deep-forest mt-2 text-balance">
              Three steps from habit to impact
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-2">
              <span className="font-mono text-[13px] font-semibold text-light-primary">01.</span>
              <h3 className="font-headline text-[18px] font-semibold text-deep-forest">
                Student or Admin Login
              </h3>
              <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant">
                Students sign in with Google and select their department; admins sign in to review and verify campus submissions.
              </p>
            </div>
            <div className="rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-2">
              <span className="font-mono text-[13px] font-semibold text-light-primary">02.</span>
              <h3 className="font-headline text-[18px] font-semibold text-deep-forest">
                Recycle & Save Electricity
              </h3>
              <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant">
                Submit photo proof for plastic, paper, and e-waste recycling or lights-off and unplugging audits around campus.
              </p>
            </div>
            <div className="rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-2">
              <span className="font-mono text-[13px] font-semibold text-light-primary">03.</span>
              <h3 className="font-headline text-[18px] font-semibold text-deep-forest">
                Earn Verified EcoPoints
              </h3>
              <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant">
                Once an admin approves your proof, EcoPoints unlock badges, team boosts, and top leaderboard ranks.
              </p>
            </div>
          </div>
        </section>

        {/* Campus Environmental Impact */}
        <section id="impact" className="py-16 lg:py-20 bg-deep-forest text-pure-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-5 flex flex-col gap-4">
              <span className="font-label text-[12px] font-semibold text-light-lime">
                Campus Impact
              </span>
              <h2 className="font-headline text-[28px] lg:text-[40px] leading-[1.15] tracking-[-0.8px] font-bold text-pure-white text-balance">
                Measurable progress across every faculty.
              </h2>
              <p className="font-body text-[16px] leading-[26px] text-fresh-mint">
                Over 78% of participating students maintain a weekly streak, reducing single-use campus waste by 3.2 tons this semester.
              </p>
              <div className="flex items-center gap-4 pt-2">
                <div className="flex -space-x-3">
                  <Avatar name="Maya Lin" src={ASSETS.avatarMaya} ringClass="ring-2 ring-deep-forest" />
                  <Avatar name="Liam Patel" src={ASSETS.avatarLiam} ringClass="ring-2 ring-deep-forest" />
                  <Avatar name="Priya Nair" src={ASSETS.avatarPriya} ringClass="ring-2 ring-deep-forest" />
                  <Avatar name="Marcus Cole" ringClass="ring-2 ring-deep-forest" />
                </div>
                <span className="font-body text-[13px] font-medium text-light-lime tabular-nums">
                  {Math.round(students).toLocaleString()}+ students active this week
                </span>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-[28px] bg-pure-white/5 border border-fresh-mint/20 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-title text-[16px] font-semibold text-pure-white">
                      Monthly CO₂ Offset (kg)
                    </h3>
                    <p className="font-body text-[12px] text-fresh-mint">
                      Aug – Dec Academic Term
                      {hoveredMonth &&
                        (() => {
                          const found = MONTHLY_CO2_SERIES.find((m) => m.month === hoveredMonth);
                          return found ? ` · ${found.month}: ${found.kg.toLocaleString()} kg` : '';
                        })()}
                    </p>
                  </div>
                  <span className="font-mono text-[13px] font-semibold text-light-lime tabular-nums">
                    +34.2%
                  </span>
                </div>
                <svg
                  viewBox="0 0 540 190"
                  className="w-full h-48"
                  role="img"
                  aria-label="Monthly CO2 offset bar chart from August to December"
                >
                  <line x1="30" y1="155" x2="520" y2="155" stroke="#A7F3D0" strokeOpacity="0.22" strokeWidth="1" />
                  <line x1="30" y1="105" x2="520" y2="105" stroke="#A7F3D0" strokeOpacity="0.16" strokeWidth="1" strokeDasharray="4 4" />
                  <line x1="30" y1="55" x2="520" y2="55" stroke="#A7F3D0" strokeOpacity="0.16" strokeWidth="1" strokeDasharray="4 4" />
                  {MONTHLY_CO2_SERIES.map((item, idx) => {
                    const x = 55 + idx * 100;
                    const maxKg = 2400;
                    const barHeight = Math.round((item.kg / maxKg) * 130);
                    const y = 155 - barHeight;
                    const active = hoveredMonth === item.month;
                    return (
                      <g
                        key={item.month}
                        onMouseEnter={() => setHoveredMonth(item.month)}
                        className="cursor-pointer"
                      >
                        <rect
                          x={x}
                          y={y}
                          width="56"
                          height={barHeight}
                          rx="8"
                          fill={item.fill}
                          fillOpacity={active ? 1 : item.opacity}
                        />
                        <text
                          x={x + 28}
                          y="176"
                          textAnchor="middle"
                          fill={active ? '#FBBF24' : '#A7F3D0'}
                          fontSize="12"
                          fontWeight={active ? 700 : 500}
                          fontFamily="Manrope"
                        >
                          {item.month}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="py-16 lg:py-20 max-w-5xl mx-auto px-4 sm:px-8 text-center">
          <div className="rounded-[28px] bg-gradient-to-br from-fresh-mint/60 via-light-surface-container-lowest to-light-lime/60 border border-light-outline-variant p-8 lg:p-12 shadow-sm flex flex-col items-center gap-4">
            <h2 className="font-headline text-[28px] lg:text-[40px] leading-[1.15] tracking-[-0.8px] font-bold text-deep-forest text-balance">
              Ready to lead your campus sustainability movement?
            </h2>
            <p className="font-body text-[16px] leading-[26px] text-light-on-surface-variant max-w-xl">
              Create your EcoTrack profile in under a minute and start earning EcoPoints for every verified action on campus.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => navigate('auth')}
                className="inline-flex items-center justify-center px-7 py-3.5 rounded-full bg-light-primary text-light-on-primary font-label text-[14px] font-semibold hover:bg-emerald transition-colors shadow-sm cursor-pointer"
              >
                Student / Admin Login
              </button>
              <button
                type="button"
                onClick={() => navigate('dashboard')}
                className="inline-flex items-center justify-center px-6 py-3.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-deep-forest font-label text-[14px] font-semibold hover:bg-light-surface-container-low transition-colors cursor-pointer"
              >
                Open Live Dashboard
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-light-outline-variant bg-light-surface-container-low py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="font-body text-[12px] text-light-on-surface-variant">
            EcoTrack — Smart Campus Sustainability & Participation Tracker
          </span>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => navigate('dashboard')}
              className="font-body text-[12px] text-light-on-surface-variant hover:text-light-primary cursor-pointer"
            >
              Dashboard
            </button>
            <button
              type="button"
              onClick={() => navigate('activities')}
              className="font-body text-[12px] text-light-on-surface-variant hover:text-light-primary cursor-pointer"
            >
              Activities
            </button>
            <button
              type="button"
              onClick={() => navigate('leaderboards')}
              className="font-body text-[12px] text-light-on-surface-variant hover:text-light-primary cursor-pointer"
            >
              Leaderboards
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
