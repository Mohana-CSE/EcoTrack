import React, { useState } from 'react';
import { Camera, Send, X } from 'lucide-react';
import { useEcoTrack } from '../context/EcoTrackContext';
import type { ActivityRecord } from '../lib/types';

interface SubmissionModalProps {
  activity: ActivityRecord | null;
  onClose: () => void;
}

const EVIDENCE_OPTIONS = [
  'Campus QR rack scan',
  'Photo of completed action',
  'Dining kiosk return receipt',
  'Energy shutdown checklist',
];

export function SubmissionModal({ activity, onClose }: SubmissionModalProps) {
  const { submitParticipation, isAuthenticated, navigate } = useEcoTrack();
  const [description, setDescription] = useState('');
  const [evidenceNote, setEvidenceNote] = useState(EVIDENCE_OPTIONS[0]);
  const [evidenceUrl, setEvidenceUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!activity) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!isAuthenticated) {
      onClose();
      navigate('auth');
      return;
    }

    if (description.trim().length < 5) {
      setError('Please describe what you did in at least 5 characters.');
      return;
    }
    if (evidenceUrl.trim() && !/^https?:\/\/\S+$/i.test(evidenceUrl.trim())) {
      setError('Photo evidence link must start with https:// or http:// (or leave it blank).');
      return;
    }

    setSubmitting(true);
    try {
      const ok = await submitParticipation({
        activityId: activity.id,
        activityTitle: activity.title,
        sourceType: 'activity',
        points: activity.points,
        co2Kg: activity.co2Kg,
        description: description.trim(),
        evidenceNote,
        evidenceUrl: evidenceUrl.trim(),
      });
      if (ok) {
        setDescription('');
        setEvidenceUrl('');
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
      aria-labelledby="submission-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <button
        type="button"
        aria-label="Close modal"
        onClick={onClose}
        className="fixed inset-0 bg-deep-forest/50"
      />
      <div className="relative z-10 w-full max-w-lg rounded-[24px] bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant shadow-xl p-6 sm:p-8 flex flex-col gap-5 stagger-in">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-label text-[12px] font-semibold text-light-primary dark:text-dark-primary">
              Submit Participation Evidence · +{activity.points} EcoPoints
            </p>
            <h2
              id="submission-modal-title"
              className="font-headline text-[20px] font-bold text-deep-forest dark:text-dark-on-surface mt-1"
            >
              {activity.title}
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
              What did you complete?
            </span>
            <textarea
              rows={3}
              required
              maxLength={600}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g., Biked to Science Plaza 3 mornings in a row and scanned Rack QR #12."
              className="w-full rounded-[12px] bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant px-3.5 py-2.5 font-body text-[14px] text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/70 focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none resize-none"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface">
              Verification proof type
            </span>
            <select
              value={evidenceNote}
              onChange={(e) => setEvidenceNote(e.target.value)}
              className="w-full rounded-[12px] bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant px-3.5 py-2.5 font-body text-[14px] text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
            >
              {EVIDENCE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface inline-flex items-center gap-1.5">
              <Camera className="w-3.5 h-3.5" />
              Photo evidence link (optional)
            </span>
            <input
              type="url"
              maxLength={500}
              value={evidenceUrl}
              onChange={(e) => setEvidenceUrl(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-[12px] bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant px-3.5 py-2.5 font-body text-[14px] text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/70 focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
            />
          </label>

          <p className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            EcoPoints (+{activity.points}) and CO₂ offset ({activity.co2Kg} kg) are added once a faculty reviewer verifies your submission.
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
              className="px-4 py-2.5 rounded-full border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-label text-[13px] font-semibold hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[13px] font-semibold hover:bg-emerald disabled:opacity-60 transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>{submitting ? 'Submitting...' : 'Submit for Review'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
