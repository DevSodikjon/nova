import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";

/**
 * Nomlar to'liq yozilgan: Next.js `NEXT_PUBLIC_*` ni build paytida matn
 * sifatida almashtiradi, `process.env[nom]` kabi dinamik o'qish esa
 * almashtiruvdan o'tmaydi va `undefined` bo'lib qoladi.
 */
const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

/** Sozlama kaliti → muhit o'zgaruvchisi nomi; xato xabarida ko'rsatiladi. */
const ENV_NAME: Record<keyof typeof config, string> = {
  apiKey: "NEXT_PUBLIC_FIREBASE_API_KEY",
  authDomain: "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
  projectId: "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
  appId: "NEXT_PUBLIC_FIREBASE_APP_ID",
};

/** Yetishmayotgan muhit o'zgaruvchilari. Bo'sh ro'yxat — hammasi joyida. */
export const missingFirebaseEnv = (): string[] =>
  (Object.keys(config) as Array<keyof typeof config>)
    .filter((key) => !config[key])
    .map((key) => ENV_NAME[key]);

export const isFirebaseConfigured = (): boolean => missingFirebaseEnv().length === 0;

/**
 * Sozlama yetishmaganda otiladi.
 *
 * `code` Firebase xatolari bilan bir xil shaklda, shuning uchun
 * `authErrorMessage` uni boshqa auth xatolari qatori tanib oladi.
 */
export class FirebaseConfigError extends Error {
  readonly code = "app/firebase-not-configured";

  constructor(readonly missing: string[]) {
    super(`Firebase sozlanmagan — yetishmayapti: ${missing.join(", ")}`);
    this.name = "FirebaseConfigError";
  }
}

let auth: Auth | null = null;

/**
 * Firebase Auth'ni birinchi chaqiruvda tuzadi.
 *
 * Oldin `getAuth()` modul darajasida turardi. Next.js sahifalarni build
 * paytida server'da oldindan render qiladi, ya'ni o'sha satr ham ishga
 * tushardi: kalitlar bo'lmasa butun build `auth/invalid-api-key` bilan
 * yiqilib, sababi "/about sahifasi render bo'lmadi" ko'rinishida chiqardi —
 * haqiqiy sabab ko'rinmasdi. Endi auth faqat haqiqatan kerak bo'lganda,
 * ya'ni brauzerda ishga tushadi va xato nima yetishmayotganini aytadi.
 */
export function getFirebaseAuth(): Auth {
  if (auth) return auth;

  const missing = missingFirebaseEnv();
  if (missing.length) throw new FirebaseConfigError(missing);

  auth = getAuth(getApps().length ? getApp() : initializeApp(config));
  return auth;
}

let warned = false;

/**
 * Sozlama bo'lmasa `null` qaytaradi, otilmaydi.
 *
 * `lib/api.ts` shuni ishlatadi: token qo'shilmasa so'rov anonim ketadi va
 * backend 401 qaytaradi — bu butun sahifani yiqitgandan ko'ra tushunarli.
 */
export function tryFirebaseAuth(): Auth | null {
  try {
    return getFirebaseAuth();
  } catch (err) {
    if (!warned) {
      warned = true;
      console.warn(err instanceof Error ? err.message : err);
    }
    return null;
  }
}
