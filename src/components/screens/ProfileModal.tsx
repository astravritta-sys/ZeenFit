import React, {useState} from 'react';
import {Trash2, User, X} from 'lucide-react';
import {UserProfile} from '../../types/fitness';

interface ProfileModalProps {
  profile: UserProfile;
  onSaveProfile: (name: string, age: number) => void;
  onResetAllData: () => void;
  onClose: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  profile,
  onSaveProfile,
  onResetAllData,
  onClose,
}) => {
  const [name, setName] = useState<string>(profile.name);
  const [ageInput, setAgeInput] = useState<string>(String(profile.age));
  const [error, setError] = useState<string>('');
  const [confirmReset, setConfirmReset] = useState<boolean>(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Please enter your name.');
      return;
    }
    if (trimmedName.length > 20) {
      setError('Name must be 20 characters or less.');
      return;
    }

    const parsedAge = Number(ageInput.trim());
    if (!Number.isInteger(parsedAge) || parsedAge < 10 || parsedAge > 80) {
      setError('Please enter a valid age between 10 and 80.');
      return;
    }

    setError('');
    onSaveProfile(trimmedName, parsedAge);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
    >
      <div className="w-full sm:max-w-md bg-[#111419] border border-white/[0.1] rounded-t-3xl sm:rounded-2xl p-6 space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-[#14F1C9]/12 flex items-center justify-center">
              <User className="h-4 w-4 text-[#14F1C9]" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="profile-modal-title"
                className="font-display text-lg font-bold text-white"
              >
                Your Profile
              </h2>
              <p className="text-xs text-slate-400">
                Adjusts your greeting, sleep goal &amp; workout volume
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile"
            className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/[0.06] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="profile-name"
              className="block text-sm font-semibold text-slate-200"
            >
              Name
            </label>
            <input
              id="profile-name"
              type="text"
              maxLength={20}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              className="w-full min-h-[50px] px-4 rounded-xl bg-[#090B0E] border border-white/[0.12] text-base text-white focus:outline-none focus:border-[#14F1C9]"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="profile-age"
              className="block text-sm font-semibold text-slate-200"
            >
              Age
            </label>
            <input
              id="profile-age"
              type="number"
              inputMode="numeric"
              min={10}
              max={80}
              value={ageInput}
              onChange={(e) => {
                setAgeInput(e.target.value);
                if (error) setError('');
              }}
              className="w-full min-h-[50px] px-4 rounded-xl bg-[#090B0E] border border-white/[0.12] text-base font-mono-num text-white focus:outline-none focus:border-[#14F1C9]"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="text-sm font-medium text-[#EF4444] bg-[#EF4444]/10 border border-[#EF4444]/25 rounded-xl px-4 py-2.5"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full min-h-[50px] rounded-xl bg-[#14F1C9] hover:bg-[#10d9b4] text-[#090B0E] font-bold text-base transition-colors cursor-pointer"
          >
            Save Changes
          </button>
        </form>

        <div className="border-t border-white/[0.08] pt-4">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="w-full min-h-[48px] px-4 rounded-xl bg-[#EF4444]/10 hover:bg-[#EF4444]/15 border border-[#EF4444]/25 flex items-center justify-center gap-2 text-sm font-semibold text-[#EF4444] cursor-pointer"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>Reset all data</span>
            </button>
          ) : (
            <div className="rounded-xl bg-[#EF4444]/10 border border-[#EF4444]/30 p-4 space-y-3">
              <p className="text-xs text-slate-200 leading-relaxed">
                Are you sure you want to reset all data? Your name, routine,
                workouts, and sleep logs will be cleared.
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="flex-1 min-h-[44px] rounded-xl bg-white/[0.06] text-xs font-semibold text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onResetAllData();
                    setConfirmReset(false);
                    onClose();
                  }}
                  className="flex-1 min-h-[44px] rounded-xl bg-[#EF4444] text-xs font-bold text-white cursor-pointer"
                >
                  Yes, Reset All
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
