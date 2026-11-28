import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile as updateAuthProfile,
  type User,
} from 'firebase/auth';
import { auth } from '../lib/firebase';
import { ensureUserProfile } from '../services/firestoreService';
import { LOCAL_MODE_KEY } from '../services/storageService';

export type AuthScreen = 'login' | 'register' | 'forgot-password';

interface AuthContextValue {
  user: User | null;
  authLoading: boolean;
  authScreen: AuthScreen;
  setAuthScreen: (screen: AuthScreen) => void;
  localMode: boolean;
  enterLocalMode: () => void;
  exitLocalMode: () => void;
  loginWithEmail: (email: string, password: string, rememberMe: boolean) => Promise<void>;
  registerWithEmail: (name: string, email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function readInitialLocalMode(): boolean {
  try {
    return window.localStorage.getItem(LOCAL_MODE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authScreen, setAuthScreen] = useState<AuthScreen>('login');
  const [localMode, setLocalMode] = useState<boolean>(readInitialLocalMode);
  const pendingNameRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const preferredName = pendingNameRef.current;
          pendingNameRef.current = undefined;
          await ensureUserProfile(firebaseUser, preferredName);
        } catch (err) {
          console.error('Failed ensuring user profile:', err);
        }
        setUser(firebaseUser);
        setLocalMode(false);
        try {
          window.localStorage.removeItem(LOCAL_MODE_KEY);
        } catch {
          // Ignore storage restriction
        }
      } else {
        setUser(null);
      }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const enterLocalMode = useCallback(() => {
    setLocalMode(true);
    try {
      window.localStorage.setItem(LOCAL_MODE_KEY, 'true');
    } catch {
      // Ignore storage restriction
    }
  }, []);

  const exitLocalMode = useCallback(() => {
    setLocalMode(false);
    try {
      window.localStorage.removeItem(LOCAL_MODE_KEY);
    } catch {
      // Ignore storage restriction
    }
  }, []);

  const loginWithEmail = useCallback(
    async (email: string, password: string, rememberMe: boolean) => {
      await setPersistence(
        auth,
        rememberMe ? browserLocalPersistence : browserSessionPersistence
      );
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      await ensureUserProfile(cred.user);
    },
    []
  );

  const registerWithEmail = useCallback(
    async (name: string, email: string, password: string) => {
      const cleanName = name.trim();
      pendingNameRef.current = cleanName;
      try {
        await setPersistence(auth, browserLocalPersistence);
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        await updateAuthProfile(cred.user, { displayName: cleanName });
        await ensureUserProfile(cred.user, cleanName);
        try {
          await sendEmailVerification(cred.user);
        } catch {
          // Optional verification email should not block onboarding
        }
      } catch (err) {
        pendingNameRef.current = undefined;
        throw err;
      }
    },
    []
  );

  const loginWithGoogle = useCallback(async () => {
    await setPersistence(auth, browserLocalPersistence);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    const cred = await signInWithPopup(auth, provider);
    await ensureUserProfile(cred.user);
  }, []);

  const sendPasswordReset = useCallback(async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  }, []);

  const logout = useCallback(async () => {
    if (auth.currentUser) {
      await signOut(auth);
    }
    exitLocalMode();
    setAuthScreen('login');
  }, [exitLocalMode]);

  return (
    <AuthContext.Provider
      value={{
        user,
        authLoading,
        authScreen,
        setAuthScreen,
        localMode,
        enterLocalMode,
        exitLocalMode,
        loginWithEmail,
        registerWithEmail,
        loginWithGoogle,
        sendPasswordReset,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
