// src/context/AuthContext.tsx
'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

type AuthContextType = {
  user: User | null;
  loading: boolean;
  role: string | null;
};

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  role: null,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
   const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
  setUser(currentUser);

  if (currentUser) {
    const userSnap = await getDoc(
      doc(db, "users", currentUser.uid)
    );

    if (userSnap.exists()) {
      setRole(userSnap.data().role || "user");
    } else {
      setRole("user");
    }
  } else {
    setRole(null);
  }

  setLoading(false);
});

    return () => unsubscribe();
  }, []);

  return (
    <AuthContext.Provider
  value={{
    user,
    loading,
    role,
  }}
>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
