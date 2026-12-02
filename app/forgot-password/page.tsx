"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { sendPasswordResetEmail } from "firebase/auth";
import { getFirebaseAuth } from "@/lib/firebase";
import { authErrorMessage } from "@/lib/authErrors";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      // Parol Firebase'da turadi — tiklash xati ham o'sha yerdan ketadi,
      // bizning backend bu oqimga umuman aralashmaydi.
      await sendPasswordResetEmail(getFirebaseAuth(), email.trim());
      setSent(true);
    } catch (err) {
      /**
       * "Bunday akkaunt yo'q" degan javobni KO'RSATMAYMIZ.
       *
       * Aks holda formaga email terib, u ro'yxatdan o'tganini bilib olish
       * mumkin bo'lardi. Shuning uchun akkaunt topilmasa ham xuddi xat
       * yuborilgandek javob beramiz; qolgan xatolar (noto'g'ri email
       * formati, juda ko'p urinish) ochiq aytiladi.
       */
      const code = (err as { code?: string })?.code;
      if (code === "auth/user-not-found") {
        setSent(true);
      } else {
        setError(authErrorMessage(err));
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-[#faf8f3]">
      <div className="container py-10 sm:py-16">
        <div className="grid grid-cols-1 overflow-hidden lg:grid-cols-2 lg:min-h-[640px]">
          <div className="relative hidden lg:block">
            <Image
              src="/Images/login_image.svg"
              alt="Woman in a grey turtleneck and trousers standing beside a travertine arch"
              fill
              sizes="50vw"
              className="object-cover"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/0 to-black/0" />
            <div className="absolute bottom-10 left-10 right-10 text-white">
              <p className="text-xs font-semibold uppercase tracking-widest">Nova membership</p>
              <h2 className="mt-2 text-3xl font-light leading-tight">
                Back to your considered wardrobe.
              </h2>
            </div>
          </div>

          <div className="flex items-center justify-center px-6 py-16 sm:px-10">
            <div className="w-full max-w-md">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#6b6b63]">
                Password reset
              </p>
              <h1 className="mt-2 text-3xl font-light text-black sm:text-4xl">
                Forgot your password?
              </h1>

              {sent ? (
                <>
                  <p className="mt-4 text-[#6b6b63]">
                    If an account exists for <span className="text-black">{email.trim()}</span>,
                    a reset link is on its way. The link expires after a short while — request a
                    new one if it does.
                  </p>

                  <div className="mt-8 flex flex-wrap gap-3">
                    <Link
                      href="/login"
                      className="rounded-md bg-[#1c1c1a] px-6 py-3.5 text-sm text-white transition hover:bg-black/85"
                    >
                      Back to sign in
                    </Link>
                    <button
                      type="button"
                      onClick={() => setSent(false)}
                      className="rounded-md border border-black/15 bg-white px-6 py-3.5 text-sm text-black transition hover:bg-black/5"
                    >
                      Use a different email
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <p className="mt-2 text-[#6b6b63]">
                    Enter the email you signed up with and we will send a link to set a new one.
                  </p>

                  <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-5">
                    <div className="flex flex-col gap-2">
                      <label htmlFor="email" className="text-xs font-semibold text-black">
                        Email address
                      </label>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        required
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="rounded-md border border-black/15 bg-white px-4 py-3 text-sm text-black outline-none placeholder:text-[#9a9a92] focus:border-black"
                      />
                    </div>

                    {error && (
                      <p role="alert" className="text-sm text-red-600">
                        {error}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="rounded-md bg-[#1c1c1a] py-3.5 text-sm text-white transition hover:bg-black/85 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {submitting ? "Sending…" : "Send reset link"}
                    </button>
                  </form>

                  <p className="mt-6 text-sm text-[#6b6b63]">
                    Remembered it?{" "}
                    <Link href="/login" className="text-black underline underline-offset-4">
                      Sign in
                    </Link>
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
