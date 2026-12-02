"use client";

import { useState } from "react";
import Link from "next/link";
import AccountShell from "@/components/Account/accountShell";
import AccountField from "@/components/Account/AccountField";
import { ApiError } from "@/lib/api";
import { updateProfile, useMe } from "@/lib/me";

export default function SettingsPage() {
  const { me, loading, error, reload } = useMe();

  // Forma serverdagi qiymat kelgach to'ldiriladi. Holatga ko'chirish o'rniga
  // "tahrir boshlanmagan bo'lsa serverdagini ko'rsat" qoidasi: shunda effect
  // ichida setState chaqirish kerak bo'lmaydi.
  const [edits, setEdits] = useState<{ firstName?: string; lastName?: string }>({});
  const [busy, setBusy] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const firstName = edits.firstName ?? me?.user.firstName ?? "";
  const lastName = edits.lastName ?? me?.user.lastName ?? "";

  const dirty =
    me !== null &&
    (firstName !== me.user.firstName || lastName !== me.user.lastName);

  // Xato faqat foydalanuvchi maydonga tekkandan keyin ko'rsatiladi: profil
  // bo'sh kelgan bo'lsa ham sahifa ochilishi bilan qizil yozuv chiqmasin.
  const nameEmpty = firstName.trim() === "";
  const nameError = nameEmpty && edits.firstName !== undefined ? "Enter your first name" : undefined;

  async function save() {
    if (!dirty || nameEmpty) return;

    setBusy(true);
    setSaveError(null);
    setSaved(false);

    try {
      await updateProfile({ firstName: firstName.trim(), lastName: lastName.trim() });
      setEdits({});
      setSaved(true);
      reload();
    } catch (err) {
      setSaveError(err instanceof ApiError ? err.message : "Could not save. Try again.");
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <AccountShell title="Settings" subtitle="Loading…">
        <div className="h-72 animate-pulse rounded-sm border border-black/10 bg-[#fdfcf9]" />
      </AccountShell>
    );
  }

  if (error || !me) {
    return (
      <AccountShell title="Settings" subtitle="Manage your account.">
        <div className="rounded-sm border border-black/10 bg-[#fdfcf9] p-8 text-center">
          <p className="text-sm text-[#6b6b63]">{error ?? "Your profile could not be loaded."}</p>
          <button
            type="button"
            onClick={reload}
            className="mt-4 rounded-sm bg-[#1c1c1a] px-6 py-3 text-sm text-white transition hover:bg-black/85"
          >
            Try again
          </button>
        </div>
      </AccountShell>
    );
  }

  const memberSince = new Date(me.user.createdAt).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  return (
    <AccountShell title="Settings" subtitle="Manage your account details.">
      <div className="flex flex-col gap-6">
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
          className="rounded-sm border border-black/10 bg-[#fdfcf9] p-6"
        >
          <h2 className="text-xl font-medium text-black">Profile</h2>
          <p className="mt-1 text-sm text-[#6b6b63]">
            This is the name shown on your orders.
          </p>

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <AccountField
              id="firstName"
              label="First name"
              value={firstName}
              onChange={(v) => {
                setSaved(false);
                setEdits((e) => ({ ...e, firstName: v }));
              }}
              error={nameError}
              autoComplete="given-name"
            />
            <AccountField
              id="lastName"
              label="Last name"
              value={lastName}
              onChange={(v) => {
                setSaved(false);
                setEdits((e) => ({ ...e, lastName: v }));
              }}
              autoComplete="family-name"
            />
          </div>

          {saveError && (
            <p role="alert" className="mt-5 rounded-sm bg-[#f8e8e4] px-4 py-3 text-sm text-[#8a2d1c]">
              {saveError}
            </p>
          )}
          {saved && !dirty && (
            <p className="mt-5 rounded-sm bg-[#dfe8e2] px-4 py-3 text-sm text-[#3c5048]">
              Profile updated.
            </p>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={!dirty || busy || nameEmpty}
              className="rounded-sm bg-[#1c1c1a] px-6 py-3 text-sm text-white transition hover:bg-black/85 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy ? "Saving…" : "Save changes"}
            </button>
            {dirty && (
              <button
                type="button"
                onClick={() => setEdits({})}
                disabled={busy}
                className="rounded-sm border border-black/15 bg-white px-6 py-3 text-sm text-black transition hover:bg-black/5 disabled:opacity-60"
              >
                Discard
              </button>
            )}
          </div>
        </form>

        <section className="rounded-sm border border-black/10 bg-[#fdfcf9] p-6">
          <h2 className="text-xl font-medium text-black">Sign-in</h2>

          <div className="mt-6 flex flex-col gap-5">
            {/*
              Email va parol Firebase Auth'da turadi, bizning DB'da emas —
              shuning uchun ularni bu yerda tahrirlab bo'lmaydi. O'zgartirish
              imkoni auth provayderi orqali qo'shiladi.
            */}
            <AccountField
              id="email"
              label="Email"
              value={me.user.email}
              onChange={() => {}}
              readOnly
              hint={
                me.emailVerified
                  ? "Verified · managed by your sign-in provider"
                  : "Not verified yet · managed by your sign-in provider"
              }
            />

            <dl className="flex flex-col gap-3 border-t border-black/10 pt-5 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-[#6b6b63]">Member since</dt>
                <dd className="font-medium text-black">{memberSince}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-[#6b6b63]">Saved addresses</dt>
                <dd className="font-medium text-black">
                  <Link href="/account/addresses" className="underline underline-offset-4">
                    {me.stats.addresses} on file
                  </Link>
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-[#6b6b63]">Orders</dt>
                <dd className="font-medium text-black">
                  <Link href="/account/orders" className="underline underline-offset-4">
                    {me.stats.orders} placed
                  </Link>
                </dd>
              </div>
            </dl>
          </div>
        </section>
      </div>
    </AccountShell>
  );
}
