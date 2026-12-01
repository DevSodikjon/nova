"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signOut,
  type User,
} from "firebase/auth";

import {
  getFirebaseAuth,
  isFirebaseConfigured,
  missingFirebaseEnv,
} from "@/lib/firebase";

type AuthContextType = {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  register: (
    firstName: string,
    lastname: string,
    email: string,
    password: string,
  ) => Promise<void>;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  // Qiymatlar build paytida bundle ichiga yoziladi, ya'ni render davomida
  // o'zgarmaydi.
  const configured = isFirebaseConfigured();

  const [user, setUser] = useState<User | null>(null);
  // Sozlama bo'lmasa kutadigan narsa yo'q — darhol "chiqqan" holat.
  const [loading, setLoading] = useState(configured);

  useEffect(() => {
    // Sozlama yetishmasa butun daraxtni yiqitmaymiz: katalog Firebase'siz
    // ham ishlaydi (`lib/catalog.ts` uni import qilmaydi). Foydalanuvchi
    // chiqqan holatda qoladi, sabab esa login'da aniq xabar bo'lib chiqadi.
    if (!configured) {
      console.error(
        `Firebase sozlanmagan — yetishmayapti: ${missingFirebaseEnv().join(", ")}`,
      );
      return;
    }

    return onAuthStateChanged(getFirebaseAuth(), (u) => {
      setUser(u);
      setLoading(false);
    });
  }, [configured]);

  const login = async (email: string, password: string) => {
    const cred = await signInWithEmailAndPassword(getFirebaseAuth(), email, password);
    setUser(cred.user);
  };

  const register = async (
    firstName: string,
    lastName: string,
    email: string,
    password: string,
  ) => {
    const cred = await createUserWithEmailAndPassword(getFirebaseAuth(), email, password);
    await updateProfile(cred.user, {
      displayName: `${firstName} ${lastName}`
    });
    setUser(cred.user);
  };

  const logout = async () => {
    await signOut(getFirebaseAuth());
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
