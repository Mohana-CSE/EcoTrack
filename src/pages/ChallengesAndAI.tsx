import React, { useEffect, useRef, useState } from 'react';
import { Bot, Check, Send } from 'lucide-react';
import { useEcoTrack } from '../context/EcoTrackContext';
import type { ChatEntry } from '../lib/types';
import { WorkspaceShell } from '../components/WorkspaceShell';

const SUGGESTED_PROMPTS = [
  'Fastest way to earn 200 pts?',
  'Tips to save electricity in dorms',
  'What goes in blue recycling bins?',
];

export function ChallengesAndAI() {
  const {
    challenges,
    logChallengeStep,
    navigate,
    activeDisplayName,
    activeDepartment,
    activeTeamName,
    activeEcoPoints,
    activeStreakDays,
    activeCompletedCount,
    activePendingCount,
  } = useEcoTrack();

  const firstName = activeDisplayName.split(' ')[0] || 'Student';
  const pointsToGold = Math.max(0, 3000 - activeEcoPoints);

  const [messages, setMessages] = useState<ChatEntry[]>([
    {
      id: 'welcome-1',
      role: 'assistant',
      text: `Hi ${firstName}! ${
        pointsToGold > 0
          ? `You are ${pointsToGold.toLocaleString()} points away from Gold Canopy tier.`
          : 'You have reached Gold Canopy tier!'
      } Ask me about recycling sorting rules, cutting dorm electricity use, or earning points faster this week.`,
    },
    {
      id: 'seed-user-1',
      role: 'user',
      text: 'Where can I recycle dead batteries near Engineering Hall?',
    },
    {
      id: 'seed-ai-1',
      role: 'assistant',
      text: 'There is a certified e-waste & battery kiosk on the 1st floor of Engineering Hall next to Room 104. Scanning the drop-off QR code earns +110 EcoPoints after admin verification.',
    },
  ]);

  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [chatError, setChatError] = useState('');
  const [lastFailedPrompt, setLastFailedPrompt] = useState('');
  const [checkingId, setCheckingId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, sending]);

  const sendMessage = async (rawText: string, isRetry = false) => {
    const text = rawText.trim();
    if (!text || sending) return;

    setChatError('');
    setLastFailedPrompt('');
    const nextHistory = messages.slice(-8).map((m) => ({ role: m.role, text: m.text }));
    if (!isRetry) {
      const userMsg: ChatEntry = {
        id: `u-${Date.now()}`,
        role: 'user',
        text,
      };
      setMessages((prev) => [...prev, userMsg]);
      setInput('');
    }
    setSending(true);

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: isRetry ? nextHistory.slice(0, -1) : nextHistory,
          context: {
            displayName: activeDisplayName,
            department: activeDepartment,
            teamName: activeTeamName,
            ecoPoints: activeEcoPoints,
            streakDays: activeStreakDays,
            completedCount: activeCompletedCount,
            pendingCount: activePendingCount,
            activeChallenges: challenges
              .filter((c) => c.currentCount < c.targetCount)
              .map((c) => `${c.title} (${c.currentCount}/${c.targetCount}, +${c.points} pts)`),
          },
        }),
      });

      const rawBody = await response.text();
      let data: { reply?: string; error?: string } = {};
      if (rawBody) {
        try {
          data = JSON.parse(rawBody) as { reply?: string; error?: string };
        } catch {
          data = {};
        }
      }

      if (!response.ok || !data.reply) {
        setLastFailedPrompt(text);
        setChatError(data.error || 'EcoAI could not respond right now. Please try again.');
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.reply || '',
        },
      ]);
    } catch {
      setLastFailedPrompt(text);
      setChatError('Network error reaching EcoAI. Please check your connection and try again.');
    } finally {
      setSending(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleCheckIn = async (challengeId: string) => {
    const target = challenges.find((c) => c.id === challengeId);
    if (!target) return;
    setCheckingId(challengeId);
    try {
      await logChallengeStep(target);
    } finally {
      setCheckingId(null);
    }
  };

  return (
    <WorkspaceShell
      title="Challenges & EcoAI Assistant"
      subtitle="Build recycling & electricity-saving streaks and earn bonus EcoPoints"
      ctaLabel="Browse Actions"
      onCtaClick={() => navigate('activities')}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Daily & Weekly Challenges */}
        <section className="lg:col-span-6 flex flex-col gap-4">
          <h2 className="font-headline text-[18px] font-semibold text-deep-forest dark:text-dark-on-surface">
            Daily & Weekly Challenges
          </h2>

          {challenges.map((chl) => {
            const done = chl.currentCount >= chl.targetCount;
            const pct = Math.round((chl.currentCount / Math.max(1, chl.targetCount)) * 100);
            const remaining = Math.max(0, chl.targetCount - chl.currentCount);
            return (
              <article
                key={chl.id}
                className="rounded-[20px] bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-6 shadow-sm flex flex-col gap-2.5"
              >
                <div className="flex items-center justify-between gap-2 text-[12px]">
                  <span
                    className={`font-label font-semibold ${
                      done
                        ? 'text-light-primary dark:text-dark-primary'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  >
                    {chl.cadence === 'daily' ? 'Daily' : 'Weekly'} ·{' '}
                    {done ? 'Completed' : `${chl.currentCount} / ${chl.targetCount} logged`}
                  </span>
                  <span className="font-mono font-semibold text-light-primary dark:text-dark-primary tabular-nums">
                    +{chl.points} pts
                  </span>
                </div>

                <h3 className="font-title text-[16px] font-semibold text-deep-forest dark:text-dark-on-surface">
                  {chl.title}
                </h3>

                <p className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {chl.endsLabel}
                  {!done && remaining > 0 ? ` · ${remaining} remaining` : ''}
                </p>

                <div className="w-full h-2.5 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-highest overflow-hidden mt-1">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#0284C7] via-emerald to-[#F59E0B] transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="flex items-center justify-end pt-1">
                  <button
                    type="button"
                    disabled={done || checkingId === chl.id}
                    onClick={() => void handleCheckIn(chl.id)}
                    className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full font-label text-[12px] font-semibold transition-colors ${
                      done
                        ? 'bg-light-secondary-container/70 dark:bg-dark-secondary-container text-deep-forest dark:text-dark-on-secondary-container cursor-default'
                        : 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-emerald cursor-pointer disabled:opacity-60'
                    }`}
                  >
                    {done && <Check className="w-3.5 h-3.5" />}
                    <span>
                      {done
                        ? 'Completed'
                        : checkingId === chl.id
                          ? 'Saving...'
                          : 'Log Check-In'}
                    </span>
                  </button>
                </div>
              </article>
            );
          })}
        </section>

        {/* Right Column: EcoAI Campus Assistant */}
        <section className="lg:col-span-6 rounded-[28px] bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant shadow-sm flex flex-col overflow-hidden">
          <div className="bg-gradient-to-r from-deep-forest via-[#0D4F6C] to-emerald text-pure-white p-4 sm:p-5 flex items-center gap-3">
            <span className="w-9 h-9 rounded-full bg-light-lime text-deep-forest inline-flex items-center justify-center shrink-0">
              <Bot className="w-5 h-5" />
            </span>
            <div>
              <h2 className="font-title text-[16px] font-semibold text-pure-white">
                EcoAI Campus Assistant
              </h2>
              <p className="font-body text-[12px] text-fresh-mint">
                Recycling & Energy-Saving Advisor
              </p>
            </div>
          </div>

          <div
            ref={scrollRef}
            className="p-4 sm:p-5 flex flex-col gap-3 min-h-[340px] max-h-[440px] overflow-y-auto bg-light-surface-container-low/50 dark:bg-dark-surface-container-low"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`max-w-[85%] rounded-[18px] p-3.5 font-body text-[14px] leading-[22px] whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'self-end rounded-tr-[4px] bg-light-primary text-light-on-primary'
                    : 'self-start rounded-tl-[4px] bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface'
                }`}
              >
                {msg.text}
              </div>
            ))}

            {sending && (
              <div
                aria-label="EcoAI is typing"
                className="self-start rounded-[18px] rounded-tl-[4px] bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-4 py-3 flex items-center gap-1.5"
              >
                <span className="w-2 h-2 rounded-full bg-emerald typing-dot-1" />
                <span className="w-2 h-2 rounded-full bg-emerald typing-dot-2" />
                <span className="w-2 h-2 rounded-full bg-emerald typing-dot-3" />
              </div>
            )}

            {chatError && (
              <div
                role="alert"
                className="self-stretch rounded-[12px] bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container px-3.5 py-2.5 font-body text-[12px] flex items-center justify-between gap-3"
              >
                <span>{chatError}</span>
                {lastFailedPrompt && (
                  <button
                    type="button"
                    disabled={sending}
                    onClick={() => void sendMessage(lastFailedPrompt, true)}
                    className="font-label font-semibold underline whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                  >
                    Retry
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="px-4 py-2.5 border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap gap-2">
            {SUGGESTED_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={sending}
                onClick={() => void sendMessage(prompt)}
                className="px-3 py-1.5 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high text-deep-forest dark:text-dark-on-surface font-label text-[12px] font-semibold hover:bg-fresh-mint dark:hover:bg-dark-secondary-container transition-colors cursor-pointer disabled:opacity-50"
              >
                {prompt}
              </button>
            ))}
          </div>

          <form
            onSubmit={handleFormSubmit}
            className="p-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask EcoAI about campus sustainability..."
              aria-label="Message EcoAI"
              maxLength={2000}
              className="flex-1 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant px-4 py-2.5 font-body text-[14px] text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              aria-label="Send message"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-primary text-light-on-primary hover:bg-emerald disabled:opacity-50 transition-colors shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </section>
      </div>
    </WorkspaceShell>
  );
}
