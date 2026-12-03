import React, { useState } from 'react';
import { X } from 'lucide-react';
import { UserProfile } from '../types/store';
import { computeInitials } from '../utils/storage';

interface GoogleAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  recentAccounts: UserProfile[];
  onSignIn: (profile: UserProfile) => void;
}

export function GoogleAuthModal({
  isOpen,
  onClose,
  recentAccounts,
  onSignIn,
}: GoogleAuthModalProps) {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid Google email address.');
      return;
    }

    const derivedName =
      name.trim() ||
      trimmedEmail
        .split('@')[0]
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (ch) => ch.toUpperCase());

    onSignIn({
      email: trimmedEmail,
      name: derivedName,
      avatarInitials: computeInitials(derivedName, trimmedEmail),
      signedInAt: new Date().toISOString(),
    });
    setEmail('');
    setName('');
    setError('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="google-auth-title"
    >
      <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-[#10141E] border border-slate-800 shadow-2xl overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Standard Google G SVG Mark */}
            <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            <h2 id="google-auth-title" className="font-display text-lg font-semibold text-white">
              Sign in with Google
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign in dialog"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {recentAccounts.length > 0 && (
            <div>
              <p className="text-xs font-medium text-slate-400 mb-2.5">
                Choose a Google account on this device
              </p>
              <div className="space-y-2">
                {recentAccounts.map((acc) => (
                  <button
                    key={acc.email}
                    type="button"
                    onClick={() => {
                      onSignIn({
                        ...acc,
                        signedInAt: new Date().toISOString(),
                      });
                      onClose();
                    }}
                    className="w-full min-h-[54px] px-3.5 py-2.5 rounded-xl bg-[#161C2A] hover:bg-[#1C2436] border border-slate-800 flex items-center gap-3 text-left transition-colors cursor-pointer"
                  >
                    <span className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-600 to-violet-600 text-white text-xs font-semibold flex items-center justify-center shrink-0">
                      {acc.avatarInitials}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-white truncate">{acc.name}</p>
                      <p className="text-xs text-slate-400 truncate">{acc.email}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="pt-2 border-t border-slate-800/80">
              <p className="text-xs font-medium text-slate-400 mb-3">
                Or continue with another Google account
              </p>
              <div className="space-y-3">
                <div>
                  <label htmlFor="google-email" className="block text-xs font-medium text-slate-300 mb-1.5">
                    Google Email Address
                  </label>
                  <input
                    id="google-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="you@gmail.com"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#090B10] border border-slate-700/80 focus:border-blue-500 focus:outline-none text-sm text-white placeholder:text-slate-500"
                  />
                </div>
                <div>
                  <label htmlFor="google-name" className="block text-xs font-medium text-slate-300 mb-1.5">
                    Display Name (optional)
                  </label>
                  <input
                    id="google-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#090B10] border border-slate-700/80 focus:border-blue-500 focus:outline-none text-sm text-white placeholder:text-slate-500"
                  />
                </div>
              </div>
            </div>

            {error && (
              <p className="text-xs text-rose-400 font-medium">{error}</p>
            )}

            <button
              type="submit"
              className="w-full min-h-[46px] px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Continue with Google
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
