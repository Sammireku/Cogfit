import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Brain, UserCheck, Lock, AlertCircle } from 'lucide-react';
import { ResponsiveModalShell } from './ResponsiveModalShell';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const { loginWithGoogle, loginAsGuest, loading } = useAuth();
  const [authError, setAuthError] = useState<string | null>(null);

  if (!isOpen) return null;

  const formatAuthError = (err: unknown): string => {
    const code = (err as { code?: string })?.code || '';
    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
      return 'Sign-in window was closed before completing.';
    }
    if (code === 'auth/popup-blocked') {
      return 'Popup was blocked by your browser. Please allow popups and try again.';
    }
    if (code === 'auth/operation-not-allowed') {
      return 'This sign-in method is not enabled yet. Try Google Sign-In or continue locally.';
    }
    if (code === 'auth/network-request-failed') {
      return 'Network error. Check your connection and try again.';
    }
    return 'Could not sign in right now. Your progress remains safely saved on this device.';
  };

  return (
    <ResponsiveModalShell
      isOpen={isOpen}
      onClose={() => {
        setAuthError(null);
        onClose();
      }}
      variant="dark"
      maxWidthClass="max-w-md"
      title="Sync Your Progress"
      subtitle="Cloud backup & multi-device profile sync"
      icon={
        <div className="w-9 h-9 rounded-xl bg-blue-600/20 text-blue-400 flex items-center justify-center border border-blue-500/30">
          <Brain className="w-5 h-5" />
        </div>
      }
    >
      <div className="space-y-5">
        <p className="text-xs sm:text-sm text-slate-300 text-center leading-relaxed">
          Sign in to back up all player profiles in one compact cloud save, or continue locally and export free backups anytime.
        </p>

        {authError && (
          <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-xs text-rose-200 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span>{authError}</span>
          </div>
        )}

        <div className="space-y-3">
          <button
            type="button"
            onClick={async () => {
              setAuthError(null);
              try {
                await loginWithGoogle();
                onClose();
              } catch (err) {
                setAuthError(formatAuthError(err));
              }
            }}
            disabled={loading}
            className="w-full py-3.5 px-4 bg-white hover:bg-slate-100 disabled:opacity-60 text-slate-900 font-bold rounded-xl transition-all flex items-center justify-center gap-3 text-sm shadow-md cursor-pointer"
          >
            <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>Sign In with Google</span>
          </button>

          <button
            type="button"
            onClick={async () => {
              setAuthError(null);
              try {
                await loginAsGuest();
                onClose();
              } catch (err) {
                setAuthError(formatAuthError(err));
              }
            }}
            disabled={loading}
            className="w-full py-3 px-4 bg-slate-800 hover:bg-slate-700 disabled:opacity-60 text-slate-200 font-semibold rounded-xl transition-all flex items-center justify-center gap-2 text-xs cursor-pointer"
          >
            <UserCheck className="w-4 h-4 text-emerald-400" />
            <span>Continue as Guest</span>
          </button>
        </div>

        <div className="flex items-center gap-2 text-[11px] text-slate-400 justify-center font-mono">
          <Lock className="w-3 h-3" />
          <span>Compact Firestore Sync · Private &amp; Secure</span>
        </div>
      </div>
    </ResponsiveModalShell>
  );
};
