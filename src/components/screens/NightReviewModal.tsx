import React, {useState} from 'react';
import {CheckCircle2, Star, X, XCircle} from 'lucide-react';
import {NightReview} from '../../types/fitness';

interface NightReviewModalProps {
  date: string;
  userName?: string;
  tasksCompleted: number;
  totalTasks: number;
  workoutDone: boolean;
  existingReview?: NightReview;
  onSave: (review: NightReview) => void;
  onClose: () => void;
}

export const NightReviewModal: React.FC<NightReviewModalProps> = ({
  date,
  userName,
  tasksCompleted,
  totalTasks,
  workoutDone,
  existingReview,
  onSave,
  onClose,
}) => {
  const [rating, setRating] = useState<number>(existingReview?.rating ?? 4);
  const [note, setNote] = useState<string>(existingReview?.note ?? '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      date,
      tasksCompleted,
      totalTasks,
      workoutDone,
      rating,
      note: note.trim(),
    });
    onClose();
  };

  const cleanName = userName?.trim();

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="night-review-title"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full sm:max-w-md bg-[#111419] border border-white/[0.1] rounded-t-3xl sm:rounded-2xl p-6 space-y-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="night-review-title"
              className="font-display text-xl font-bold text-white"
            >
              {cleanName ? `How was your day, ${cleanName}?` : 'How was your day?'}
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Quick night check-in before you sleep.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close night review"
            className="min-h-[44px] min-w-[44px] -mt-2 -mr-2 rounded-xl flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/[0.06] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Today's automatic summary */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-white/[0.03] border border-white/[0.08] p-4">
            <div className="text-xs text-slate-400">Tasks done</div>
            <div className="font-mono-num text-2xl font-bold text-white mt-1">
              {tasksCompleted}/{totalTasks}
            </div>
          </div>

          <div className="rounded-xl bg-white/[0.03] border border-white/[0.08] p-4">
            <div className="text-xs text-slate-400">Workout</div>
            <div className="flex items-center gap-2 mt-1.5">
              {workoutDone ? (
                <>
                  <CheckCircle2
                    className="h-5 w-5 text-[#22C55E] shrink-0"
                    aria-hidden="true"
                  />
                  <span className="text-base font-bold text-[#22C55E]">Done</span>
                </>
              ) : (
                <>
                  <XCircle
                    className="h-5 w-5 text-slate-400 shrink-0"
                    aria-hidden="true"
                  />
                  <span className="text-base font-semibold text-slate-300">
                    Skipped
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* 1-5 Star Rating */}
        <div className="space-y-2.5">
          <label className="block text-sm font-semibold text-slate-200">
            Rate your day (1–5 stars)
          </label>
          <div className="flex items-center justify-between gap-2">
            {[1, 2, 3, 4, 5].map((num) => {
              const active = num <= rating;
              return (
                <button
                  key={num}
                  type="button"
                  onClick={() => setRating(num)}
                  aria-label={`Rate ${num} out of 5 stars`}
                  className={`flex-1 min-h-[52px] rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#F59E0B]/15 border-[#F59E0B]/50 text-[#F59E0B]'
                      : 'bg-white/[0.03] border-white/[0.08] text-slate-500 hover:text-slate-300'
                  }`}
                >
                  <Star
                    className={`h-6 w-6 ${active ? 'fill-[#F59E0B]' : ''}`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Optional 1-line note */}
        <div className="space-y-2">
          <label
            htmlFor="night-review-note"
            className="block text-sm font-semibold text-slate-200"
          >
            One-line note <span className="text-slate-500 font-normal">(optional)</span>
          </label>
          <input
            id="night-review-note"
            type="text"
            maxLength={120}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. Felt energized after my evening walk"
            className="w-full min-h-[48px] px-4 rounded-xl bg-[#090B0E] border border-white/[0.12] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#14F1C9]"
          />
        </div>

        <button
          type="submit"
          className="w-full min-h-[52px] rounded-xl bg-[#14F1C9] hover:bg-[#10d9b4] text-[#090B0E] font-bold text-base transition-colors cursor-pointer"
        >
          Save Night Review
        </button>
      </form>
    </div>
  );
};
