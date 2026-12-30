import React, { useEffect, useState } from 'react';
import { WifiOff, Wifi, RefreshCw, CloudCheck, AlertTriangle, Layers } from 'lucide-react';
import { useBackgroundSync } from '../hooks/useBackgroundSync';

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  const { isSyncing, pendingCount, triggerSync, lastSyncedAt } = useBackgroundSync();
  const [justReconnected, setJustReconnected] = useState(false);

  useEffect(() => {
    if (isOnline && pendingCount > 0) {
      setJustReconnected(true);
      const timer = setTimeout(() => setJustReconnected(false), 4000);
      return () => clearTimeout(timer);
    }
  }, [isOnline, pendingCount]);

  // If online, fully synced, and not reconnected, show nothing
  if (isOnline && pendingCount === 0 && !isSyncing && !justReconnected) {
    return null;
  }

  return (
    <div className="fixed bottom-4 left-4 z-50 flex flex-col gap-2">
      {/* Offline Mode Alert */}
      {!isOnline && (
        <div className="flex items-center gap-2.5 rounded-2xl bg-amber-600/95 border border-amber-400/40 px-3.5 py-2.5 text-xs font-medium text-white shadow-2xl backdrop-blur-md">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-200"></span>
          </span>
          <WifiOff className="w-4 h-4 text-amber-200 shrink-0" />
          <div>
            <div className="font-bold flex items-center gap-1.5">
              <span>Offline Session Active</span>
              {pendingCount > 0 && (
                <span className="bg-amber-950/60 text-amber-200 px-1.5 py-0.2 text-[10px] font-mono rounded-md">
                  {pendingCount} queued
                </span>
              )}
            </div>
            <div className="text-[10px] text-amber-100">
              Service Worker queueing trials. BPI & logs will push to Firebase on reconnect.
            </div>
          </div>
        </div>
      )}

      {/* Syncing or Reconnected Notification */}
      {isOnline && (isSyncing || pendingCount > 0) && (
        <div className="flex items-center gap-2.5 rounded-2xl bg-slate-900/95 border border-cyan-500/40 px-3.5 py-2.5 text-xs font-medium text-white shadow-2xl backdrop-blur-md">
          <RefreshCw className={`w-4 h-4 text-cyan-400 shrink-0 ${isSyncing ? 'animate-spin' : ''}`} />
          <div>
            <div className="font-bold flex items-center gap-1.5 text-cyan-300">
              <span>{isSyncing ? 'Syncing with Firebase...' : 'Network Restored'}</span>
              <span className="bg-cyan-950/80 text-cyan-300 border border-cyan-500/30 px-1.5 py-0.2 text-[10px] font-mono rounded-md">
                {pendingCount} pending
              </span>
            </div>
            <div className="text-[10px] text-slate-400">
              Pushing queued trials and recalculating BPI in the background.
            </div>
          </div>
          {!isSyncing && (
            <button
              onClick={() => triggerSync()}
              className="ml-1 px-2.5 py-1 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-[10px] font-mono transition-all"
            >
              Sync Now
            </button>
          )}
        </div>
      )}
    </div>
  );
};
