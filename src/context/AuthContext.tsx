import React, { createContext, useContext, useEffect, useState } from 'react';
import { User as FirebaseUser, onAuthStateChanged } from 'firebase/auth';
import { auth, signInWithGoogle, signInAsGuest, signOutUser } from '../lib/firebase';
import { UserProfile, UserProgressData } from '../types/user';
import { syncUserProfile, saveOnboardingPreferences, subscribeUserProgress } from '../services/userService';
import { ProfileType, CognitiveIndexMatrix } from '../types/godot';

interface AuthContextType {
  user: FirebaseUser | null;
  profile: UserProfile | null;
  progress: UserProgressData | null;
  loading: boolean;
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

  // Auth listener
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
          console.error('Failed to sync profile:', err);
        }
      } else {
        setProfile(null);
        setProgress(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Progress listener
  useEffect(() => {
    if (!user) return;
    const unsubProgress = subscribeUserProgress(user.uid, (data) => {
      if (data) {
        setProgress(data);
      }
    });
    return () => unsubProgress();
  }, [user]);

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
    // Local profile update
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
