import React, {useState} from 'react';
import {ArrowRight} from 'lucide-react';

interface WelcomeScreenProps {
  onComplete: (name: string, age: number) => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({onComplete}) => {
  const [name, setName] = useState<string>('');
  const [ageInput, setAgeInput] = useState<string>('');
  const [error, setError] = useState<string>('');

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

    const trimmedAge = ageInput.trim();
    if (!trimmedAge) {
      setError('Please enter your age.');
      return;
    }
    const parsedAge = Number(trimmedAge);
    if (!Number.isInteger(parsedAge) || parsedAge < 10 || parsedAge > 80) {
      setError('Please enter a valid age between 10 and 80.');
      return;
    }

    setError('');
    onComplete(trimmedName, parsedAge);
  };

  return (
    <div className="min-h-screen bg-[#090B0E] text-[#F1F5F9] flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="font-display text-sm font-bold tracking-wider uppercase text-[#14F1C9]">
            Zeen Fit
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight">
            Welcome! Let&apos;s build your discipline routine.
          </h1>
          <p className="text-sm text-slate-400">
            No account needed. Everything stays on your device.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="rounded-3xl bg-[#111419] border border-white/[0.08] p-6 sm:p-7 space-y-5"
        >
          <div className="space-y-2">
            <label
              htmlFor="welcome-name"
              className="block text-sm font-semibold text-slate-200"
            >
              Your Name
            </label>
            <input
              id="welcome-name"
              type="text"
              maxLength={20}
              autoFocus
              autoComplete="given-name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g. Alex"
              className="w-full min-h-[54px] px-4 rounded-xl bg-[#090B0E] border border-white/[0.12] text-base text-white placeholder:text-slate-500 focus:outline-none focus:border-[#14F1C9]"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="welcome-age"
              className="block text-sm font-semibold text-slate-200"
            >
              Your Age
            </label>
            <input
              id="welcome-age"
              type="number"
              inputMode="numeric"
              min={10}
              max={80}
              value={ageInput}
              onChange={(e) => {
                setAgeInput(e.target.value);
                if (error) setError('');
              }}
              placeholder="10 – 80"
              className="w-full min-h-[54px] px-4 rounded-xl bg-[#090B0E] border border-white/[0.12] text-base font-mono-num text-white placeholder:text-slate-500 focus:outline-none focus:border-[#14F1C9]"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="text-sm font-medium text-[#EF4444] bg-[#EF4444]/10 border border-[#EF4444]/25 rounded-xl px-4 py-3"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full min-h-[56px] rounded-2xl bg-[#14F1C9] hover:bg-[#10d9b4] text-[#090B0E] font-bold text-base flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <span>Get Started</span>
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </form>
      </div>
    </div>
  );
};
