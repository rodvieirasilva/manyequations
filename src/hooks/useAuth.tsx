import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User as FirebaseUser,
} from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db, isDemoMode, isFirebaseConfigured } from '@/lib/firebase';

export interface AppUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  emailVerified: boolean;
}

interface AuthContextValue {
  user: AppUser | null;
  loading: boolean;
  isLoggedIn: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  resendVerification: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function mapFirebaseUser(u: FirebaseUser): AppUser {
  return {
    uid: u.uid,
    email: u.email,
    displayName: u.displayName,
    photoURL: u.photoURL,
    emailVerified: u.emailVerified,
  };
}

async function syncUserDoc(u: FirebaseUser): Promise<void> {
  if (!db) return;
  await setDoc(
    doc(db, 'users', u.uid),
    {
      uid: u.uid,
      email: u.email,
      displayName: u.displayName,
      photoURL: u.photoURL,
      emailVerified: u.emailVerified,
      createAt: serverTimestamp(),
    },
    { merge: true },
  );
}

const DEMO_USER: AppUser = {
  uid: 'demo-user',
  email: 'demo@manyequations.app',
  displayName: 'Demo Researcher',
  photoURL: null,
  emailVerified: true,
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState<boolean>(isFirebaseConfigured);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      return;
    }
    const unsub = onAuthStateChanged(auth, (fbUser) => {
      setUser(fbUser ? mapFirebaseUser(fbUser) : null);
      setLoading(false);
    });
    return unsub;
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      isLoggedIn: Boolean(user && user.emailVerified),
      async signIn(email: string, password: string) {
        if (isDemoMode || !auth) {
          setUser({ ...DEMO_USER, email: email || DEMO_USER.email });
          return;
        }
        const cred = await signInWithEmailAndPassword(auth, email, password);
        await syncUserDoc(cred.user);
      },
      async signUp(email: string, password: string) {
        if (isDemoMode || !auth) {
          setUser({ ...DEMO_USER, email, emailVerified: false });
          return;
        }
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        await sendEmailVerification(cred.user);
        await syncUserDoc(cred.user);
      },
      async signInWithGoogle() {
        if (isDemoMode || !auth) {
          setUser(DEMO_USER);
          return;
        }
        const cred = await signInWithPopup(auth, new GoogleAuthProvider());
        await syncUserDoc(cred.user);
      },
      async signOut() {
        if (isDemoMode || !auth) {
          setUser(null);
          return;
        }
        await firebaseSignOut(auth);
      },
      async resetPassword(email: string) {
        if (isDemoMode || !auth) return;
        await sendPasswordResetEmail(auth, email);
      },
      async resendVerification() {
        if (isDemoMode || !auth?.currentUser) return;
        await sendEmailVerification(auth.currentUser);
      },
    }),
    [user, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
