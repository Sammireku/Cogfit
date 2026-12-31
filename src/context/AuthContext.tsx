import React, { createContext, useContext, useEffect, useState } from 'react';
import { User as FirebaseUser, onAuthStateChanged } from 'firebase/auth';
import { auth, signInWithGoogle, signInAsGuest, signOutUser } from '../lib/firebase';
import { UserProfile, UserProgressData } from '../types/user';
import {
  syncUserProfile,
  saveOnboardingPreferences,
  subscribeUserProgress,
  flushPendingProgressToFirestore,
} from '../services/userService';
import { ProfileType, CognitiveIndexMatrix } from '../types/godot';

interface AuthContextType {
  user: FirebaseUser | null;
  profile: UserProfile | null;
  progress: UserProgressData | null;
  loading: boolean;
  authReady: boolean;
  loginWithGoogle: () => Promise<void>;
  loginAsGuest: () => Promise<void>;
  logout: () => Promise<void>;
  completeOnboarding: (
    profileType: ProfileType,
    primaryFocus: 'speed' | 'memory' | 'focus' | 'spatial',
    dailyTargetMins: number,
    themePreference: 'DARK' | 'LIGHT' | 'HIGH_CONTRAST' | 'SUNSET',
    cognitiveIndex?: CognitiveIndexMatrix
  ) => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [progress, setProgress] = useState<UserProgressData | null>(null);
  const [loading, setLoading] = useState(true);
  const [authReady, setAuthReady] = useState(false);

  // Auth listener: sync profile BEFORE attaching progress listener to avoid races
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setUser(fbUser);
      if (fbUser) {
        try {
          const syncedProfile = await syncUserProfile(
            fbUser.uid,
            fbUser.email,
            fbUser.displayName,
            fbUser.photoURL
          );
          setProfile(syncedProfile);
        } catch (err) {
          console.warn('Could not sync cloud profile (continuing offline):', err);
          setProfile(null);
        }
      } else {
        setProfile(null);
        setProgress(null);
      }
      setAuthReady(true);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Single progress summary listener gated on authReady & synced profile
  const activeUid = user?.uid;
  const hasSyncedProfile = Boolean(profile && profile.uid === activeUid);
  useEffect(() => {
    if (!authReady || !activeUid || !hasSyncedProfile) return;
    const unsubProgress = subscribeUserProgress(activeUid, (data) => {
      if (data) setProgress(data);
    });
    return () => unsubProgress();
  }, [authReady, activeUid, hasSyncedProfile]);

  const loginWithGoogle = async () => {
    setLoading(true);
    try {
      await signInWithGoogle();
    } finally {
      setLoading(false);
    }
  };

  const loginAsGuest = async () => {
    setLoading(true);
    try {
      await signInAsGuest();
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await flushPendingProgressToFirestore();
      await signOutUser();
      setUser(null);
      setProfile(null);
      setProgress(null);
    } finally {
      setLoading(false);
    }
  };

  const completeOnboarding = async (
    profileType: ProfileType,
    primaryFocus: 'speed' | 'memory' | 'focus' | 'spatial',
    dailyTargetMins: number,
    themePreference: 'DARK' | 'LIGHT' | 'HIGH_CONTRAST' | 'SUNSET',
    cognitiveIndex?: CognitiveIndexMatrix
  ) => {
    if (!user) return;
    await saveOnboardingPreferences(
      user.uid,
      profileType,
      primaryFocus,
      dailyTargetMins,
      themePreference,
      cognitiveIndex
    );
    setProfile((prev) =>
      prev
        ? {
            ...prev,
            profileType,
            primaryFocus,
            dailyTargetMins,
            themePreference,
            cognitiveIndex,
            onboardingCompleted: true,
          }
        : null
    );
  };

  const refreshProfile = async () => {
    if (!user) return;
    const p = await syncUserProfile(user.uid, user.email, user.displayName, user.photoURL);
    setProfile(p);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        progress,
        loading,
        authReady,
        loginWithGoogle,
        loginAsGuest,
        logout,
        completeOnboarding,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
