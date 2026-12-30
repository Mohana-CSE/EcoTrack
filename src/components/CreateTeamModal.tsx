import React, { useState } from 'react';
import { Users, X } from 'lucide-react';
import { useEcoTrack } from '../context/EcoTrackContext';
import { DEPARTMENTS } from '../lib/campusData';

interface CreateTeamModalProps {
  open: boolean;
  onClose: () => void;
}

export function CreateTeamModal({ open, onClose }: CreateTeamModalProps) {
  const { createTeam, activeDepartment, isAuthenticated, navigate } = useEcoTrack();
  const [name, setName] = useState('');
  const [department, setDepartment] = useState<string>(activeDepartment || DEPARTMENTS[0]);
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!isAuthenticated) {
      onClose();
      navigate('auth');
      return;
    }
    if (name.trim().length < 2) {
      setError('Team name must be at least 2 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await createTeam({
        name: name.trim(),
        department,
        description: description.trim(),
      });
      if (created) {
        setName('');
        setDescription('');
        onClose();
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-team-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <button
        type="button"
        aria-label="Close modal"
        onClick={onClose}
        className="fixed inset-0 bg-deep-forest/50"
      />
      <div className="relative z-10 w-full max-w-md rounded-[24px] bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant shadow-xl p-6 sm:p-8 flex flex-col gap-5 stagger-in">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-label text-[12px] font-semibold text-light-primary dark:text-dark-primary">
              Campus Sustainability Squad
            </p>
            <h2
              id="create-team-title"
              className="font-headline text-[20px] font-bold text-deep-forest dark:text-dark-on-surface mt-1"
            >
              Create a New Team
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high text-light-on-surface-variant cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="flex flex-col gap-4" noValidate>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface">
              Team name
            </span>
            <input
              type="text"
              required
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Canopy Compost Crew"
              className="w-full rounded-[12px] bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant px-3.5 py-2.5 font-body text-[14px] text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface">
              Primary department
            </span>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full rounded-[12px] bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant px-3.5 py-2.5 font-body text-[14px] text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
            >
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface">
              Team focus (optional)
            </span>
            <textarea
              rows={2}
              maxLength={300}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Share what sustainability projects your squad plans to lead."
              className="w-full rounded-[12px] bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant px-3.5 py-2.5 font-body text-[14px] text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none resize-none"
            />
          </label>

          <p className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            A unique 6-character join code will be generated automatically so classmates can join your squad.
          </p>

          {error && (
            <p
              role="alert"
              className="rounded-[8px] bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container font-body text-[12px] px-3 py-2"
            >
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-full border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-label text-[13px] font-semibold hover:bg-light-surface-container-low transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-deep-forest text-fresh-mint font-label text-[13px] font-semibold hover:bg-emerald disabled:opacity-60 transition-colors cursor-pointer"
            >
              <Users className="w-4 h-4" />
              <span>{submitting ? 'Creating...' : 'Create Team'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
