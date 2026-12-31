import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { UserProfileAccount, PRESET_AVATARS } from '../types/multiuser';

const MAX_CLOUD_BACKUP_BYTES = 180 * 1024; // Keep well under Firestore 1MB limit & tiny write cost
const MAX_AVATAR_DATA_BYTES = 32 * 1024; // 32KB max inline thumbnail per avatar
const MAX_PROFILES = 25;
const LAST_CLOUD_HASH_KEY = 'cogfit_last_cloud_backup_hash';
const LAST_CLOUD_TIME_KEY = 'cogfit_last_cloud_backup_time';

export interface BackupPayload {
  version: 1;
  savedAt: string;
  activeProfileId: string;
  profiles: UserProfileAccount[];
}

export function safeSetLocalStorage(key: string, value: string): boolean {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch (err) {
    console.warn(`[Storage] Failed to save "${key}" (quota or privacy mode):`, err);
    return false;
  }
}

export function safeGetLocalStorageJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

/**
 * Compresses an uploaded image file to a lightweight square JPEG thumbnail (~8-18KB)
 * so localStorage and Firestore stay fast and cheap.
 */
export function compressImageToAvatar(
  file: File,
  size: number = 128,
  quality: number = 0.78
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.onload = (ev) => {
      const src = ev.target?.result as string;
      if (!src) {
        reject(new Error('Empty image data.'));
        return;
      }
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported image format.'));
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(src);
            return;
          }
          // Center-crop to square
          const minSide = Math.min(img.width, img.height);
          const sx = (img.width - minSide) / 2;
          const sy = (img.height - minSide) / 2;
          ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
          const compressed = canvas.toDataURL('image/jpeg', quality);
          resolve(compressed);
        } catch {
          reject(new Error('Could not compress image.'));
        }
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}

function stripOversizedAvatar(profile: UserProfileAccount): UserProfileAccount {
  if (
    profile.avatarUrl &&
    profile.avatarUrl.startsWith('data:') &&
    profile.avatarUrl.length > MAX_AVATAR_DATA_BYTES
  ) {
    return {
      ...profile,
      avatarUrl: PRESET_AVATARS[0].url,
      avatarType: 'preset',
    };
  }
  return profile;
}

/**
 * Produces a compact copy of player profiles for cheap cloud & file backups.
 */
export function buildCompactProfiles(profiles: UserProfileAccount[]): UserProfileAccount[] {
  return profiles.slice(0, MAX_PROFILES).map((p) => {
    const cleaned = stripOversizedAvatar(p);
    // Keep only recent/relevant keys to stay tiny & well-bounded
    return {
      ...cleaned,
      name: (cleaned.name || 'Player').slice(0, 40),
      unlockedThemes: (cleaned.unlockedThemes || []).slice(0, 30),
      unlockedBadges: (cleaned.unlockedBadges || []).slice(0, 60),
      claimedBadgeRewards: (cleaned.claimedBadgeRewards || []).slice(0, 60),
      claimedZoneRewards: (cleaned.claimedZoneRewards || []).slice(0, 20),
    };
  });
}

export function estimateBackupBytes(profiles: UserProfileAccount[], activeProfileId: string): number {
  const payload = JSON.stringify({
    version: 1,
    activeProfileId,
    profiles: buildCompactProfiles(profiles),
  });
  return new Blob([payload]).size;
}

function simpleHash(str: string): string {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

/**
 * Free offline JSON export (zero cloud cost, works for guests & signed-in users).
 */
export function exportBackupJson(profiles: UserProfileAccount[], activeProfileId: string): void {
  const payload: BackupPayload = {
    version: 1,
    savedAt: new Date().toISOString(),
    activeProfileId,
    profiles: buildCompactProfiles(profiles),
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const dateStamp = new Date().toISOString().split('T')[0];
  a.href = url;
  a.download = `cogfit-backup-${dateStamp}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Validates and sanitizes an imported JSON backup file.
 */
export function parseAndValidateBackupJson(rawText: string): BackupPayload {
  let parsed: any;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error('This file is not a valid JSON backup.');
  }
  if (!parsed || !Array.isArray(parsed.profiles) || parsed.profiles.length === 0) {
    throw new Error('No player profiles were found in this backup file.');
  }
  const safeProfiles = buildCompactProfiles(
    parsed.profiles.filter(
      (p: any) => p && typeof p.id === 'string' && typeof p.name === 'string'
    )
  );
  if (safeProfiles.length === 0) {
    throw new Error('Backup profiles are missing required fields.');
  }
  const validActive = safeProfiles.some((p) => p.id === parsed.activeProfileId)
    ? parsed.activeProfileId
    : safeProfiles[0].id;

  return {
    version: 1,
    savedAt: typeof parsed.savedAt === 'string' ? parsed.savedAt : new Date().toISOString(),
    activeProfileId: validActive,
    profiles: safeProfiles,
  };
}

export function getLastCloudBackupTime(): number | null {
  try {
    const raw = localStorage.getItem(LAST_CLOUD_TIME_KEY);
    return raw ? Number(raw) : null;
  } catch {
    return null;
  }
}

function stripUndefinedDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefinedDeep(v);
      }
    }
    return out as T;
  }
  return value;
}

/**
 * Cost-effective 1-document cloud backup at users/{uid}/backup/state.
 * Stores profiles as a native bounded Firestore list and skips no-op writes
 * using a local content hash (0 writes when unchanged!).
 */
export async function saveCompactCloudBackup(
  uid: string,
  profiles: UserProfileAccount[],
  activeProfileId: string
): Promise<{ status: 'saved' | 'unchanged'; bytes: number }> {
  if (!auth.currentUser || auth.currentUser.uid !== uid) {
    throw new Error('Please sign in to save a cloud backup.');
  }

  const compactProfiles = stripUndefinedDeep(buildCompactProfiles(profiles));
  const serializedForSize = JSON.stringify({ activeProfileId, profiles: compactProfiles });
  const bytes = new Blob([serializedForSize]).size;

  if (bytes > MAX_CLOUD_BACKUP_BYTES) {
    throw new Error(
      `Backup is too large (${Math.round(bytes / 1024)} KB). Remove large custom photos and try again.`
    );
  }

  const contentHash = simpleHash(serializedForSize);
  try {
    if (localStorage.getItem(LAST_CLOUD_HASH_KEY) === contentHash) {
      return { status: 'unchanged', bytes };
    }
  } catch {}

  const backupRef = doc(db, 'users', uid, 'backup', 'state');
  await setDoc(backupRef, {
    userId: uid,
    version: 1,
    activeProfileId: activeProfileId.slice(0, 128),
    profiles: compactProfiles,
    profileCount: compactProfiles.length,
    byteSize: bytes,
    updatedAt: serverTimestamp(),
  });

  safeSetLocalStorage(LAST_CLOUD_HASH_KEY, contentHash);
  safeSetLocalStorage(LAST_CLOUD_TIME_KEY, String(Date.now()));
  return { status: 'saved', bytes };
}

/**
 * Restores all player profiles & progress in 1 single Firestore read.
 */
export async function loadCompactCloudBackup(uid: string): Promise<BackupPayload | null> {
  if (!auth.currentUser || auth.currentUser.uid !== uid) {
    throw new Error('Please sign in to restore from cloud backup.');
  }

  const backupRef = doc(db, 'users', uid, 'backup', 'state');
  const snap = await getDoc(backupRef);
  if (!snap.exists()) return null;

  const data = snap.data();
  if (!data || !Array.isArray(data.profiles) || data.profiles.length === 0) return null;

  const safeProfiles = buildCompactProfiles(
    data.profiles.filter(
      (p: any) => p && typeof p.id === 'string' && typeof p.name === 'string'
    )
  );
  if (safeProfiles.length === 0) return null;

  const activeId =
    typeof data.activeProfileId === 'string' &&
    safeProfiles.some((p) => p.id === data.activeProfileId)
      ? data.activeProfileId
      : safeProfiles[0].id;

  const contentHash = simpleHash(
    JSON.stringify({ activeProfileId: activeId, profiles: safeProfiles })
  );
  safeSetLocalStorage(LAST_CLOUD_HASH_KEY, contentHash);
  safeSetLocalStorage(LAST_CLOUD_TIME_KEY, String(Date.now()));

  return {
    version: 1,
    savedAt: new Date().toISOString(),
    activeProfileId: activeId,
    profiles: safeProfiles,
  };
}
