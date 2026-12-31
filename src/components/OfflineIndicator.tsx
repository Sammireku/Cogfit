import React, { useEffect, useRef, useState } from 'react';
import { WifiOff, RefreshCw, X } from 'lucide-react';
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

interface OfflineIndicatorProps {
  suppressInArena?: boolean;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({
  suppressInArena = false,
}) => {
  const isOnline = useOnlineStatus();
  const { isSyncing, pendingCount, triggerSync } = useBackgroundSync();
  const [justReconnected, setJustReconnected] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const wasOfflineRef = useRef(!isOnline);

  useEffect(() => {
    if (!isOnline) {
      wasOfflineRef.current = true;
      setDismissed(false);
      setJustReconnected(false);
      return;
    }

    if (wasOfflineRef.current || (pendingCount > 0 && !dismissed)) {
      wasOfflineRef.current = false;
      setJustReconnected(true);
      const timer = window.setTimeout(() => {
        setJustReconnected(false);
        setDismissed(true);
      }, 3500);
      return () => window.clearTimeout(timer);
    }
  }, [isOnline, pendingCount, dismissed]);

  if (suppressInArena || dismissed) {
    return null;
  }

  // Only show online banner briefly on reconnect or while actively syncing
  const showOnlineBanner = isOnline && (isSyncing || justReconnected);
  if (isOnline && !showOnlineBanner) {
    return null;
  }

  return (
    <div className="fixed top-16 right-3 sm:right-5 z-30 pointer-events-none max-w-[calc(100vw-1.5rem)] sm:max-w-sm flex flex-col gap-2">
      {/* Offline Mode Alert */}
      {!isOnline && (
        <div className="pointer-events-auto flex items-center gap-2.5 rounded-2xl bg-amber-600/95 border border-amber-400/40 px-3 py-2 text-xs font-medium text-white shadow-lg backdrop-blur-md">
          <WifiOff className="w-4 h-4 text-amber-100 shrink-0" />
          <div className="min-w-0 flex-1">
            <div className="font-bold flex items-center gap-1.5 truncate">
              <span>Offline Session Active</span>
              {pendingCount > 0 && (
                <span className="bg-amber-950/60 text-amber-100 px-1.5 py-0.5 text-[10px] font-mono rounded-md tabular-nums">
                  {pendingCount} queued
                </span>
              )}
            </div>
            <div className="text-[10px] text-amber-100 truncate">
              Trials saved locally and synced on reconnect.
            </div>
          </div>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            className="p-1 rounded-lg hover:bg-white/15 text-amber-100 hover:text-white transition-colors cursor-pointer shrink-0"
            aria-label="Dismiss offline notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Syncing or Reconnected Notification */}
      {showOnlineBanner && (
        <div className="pointer-events-auto flex items-center gap-2.5 rounded-2xl bg-[#1E1B4B]/95 border border-cyan-400/35 px-3 py-2 text-xs font-medium text-white shadow-lg backdrop-blur-md">
          <RefreshCw className={`w-4 h-4 text-cyan-300 shrink-0 ${isSyncing ? 'animate-spin' : ''}`} />
          <div className="min-w-0 flex-1">
            <div className="font-bold flex items-center gap-1.5 text-cyan-200 truncate">
              <span>{isSyncing ? 'Syncing progress...' : 'Network Restored'}</span>
              {pendingCount > 0 && (
                <span className="bg-cyan-950/80 text-cyan-200 border border-cyan-500/30 px-1.5 py-0.5 text-[10px] font-mono rounded-md tabular-nums">
                  {pendingCount} pending
                </span>
              )}
            </div>
          </div>
          {!isSyncing && pendingCount > 0 && (
            <button
              type="button"
              onClick={() => triggerSync()}
              className="px-2 py-1 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-[10px] transition-colors cursor-pointer shrink-0 whitespace-nowrap"
            >
              Sync
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setJustReconnected(false);
              setDismissed(true);
            }}
            className="p-1 rounded-lg hover:bg-white/15 text-slate-300 hover:text-white transition-colors cursor-pointer shrink-0"
            aria-label="Dismiss network restored notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};
