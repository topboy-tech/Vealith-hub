'use client';

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";

import {
  onAuthStateChanged,
  User,
} from "firebase/auth";

import {
  doc,
  getDoc,
} from "firebase/firestore";

import { auth, db } from "@/lib/firebase";

export type UserRole =
  | "buyer"
  | "seller"
  | "admin";

type AuthContextType = {
  user: User | null;
  loading: boolean;

  role: UserRole;

  isBuyer: boolean;
  isSeller: boolean;
  isAdmin: boolean;

  refreshRole: () => Promise<void>;
};

const AuthContext =
createContext<AuthContextType>({
  user: null,
  loading: true,

  role: "buyer",

  isBuyer: true,
  isSeller: false,
  isAdmin: false,

  refreshRole: async () => {},
});

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {

  const [user, setUser] =
    useState<User | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [role, setRole] =
    useState<UserRole>("buyer");

  const loadRole = async (
    currentUser: User | null
  ) => {

    if (!currentUser) {

      setRole("buyer");
      return;

    }

    try {

      const ref = doc(
        db,
        "users",
        currentUser.uid
      );

      const snap = await getDoc(ref);

      if (!snap.exists()) {

        setRole("buyer");
        return;

      }

      const data = snap.data();

      const dbRole =
        data.role as UserRole | undefined;

      if (
        dbRole === "seller" ||
        dbRole === "admin"
      ) {

        setRole(dbRole);

      } else {

        setRole("buyer");

      }

    } catch {

      setRole("buyer");

    }

  };

  useEffect(() => {

    const unsubscribe =
      onAuthStateChanged(
        auth,
        async (currentUser) => {

          setUser(currentUser);

          await loadRole(currentUser);

          setLoading(false);

        }
      );

    return unsubscribe;

  }, []);

  const refreshRole = async () => {
    await loadRole(auth.currentUser);
  };

  return (

    <AuthContext.Provider
      value={{

        user,
        loading,

        role,

        isBuyer:
          role === "buyer",

        isSeller:
          role === "seller",

        isAdmin:
          role === "admin",

        refreshRole,

      }}
    >

      {children}

    </AuthContext.Provider>

  );

}

export const useAuth =
  () => useContext(AuthContext);