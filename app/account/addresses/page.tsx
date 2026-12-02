"use client";

import { useState } from "react";
import AccountShell from "@/components/Account/accountShell";
import AddressForm, { type AddressDraft } from "@/components/Account/AddressForm";
import { PinIcon } from "@/components/Account/icons";
import { ApiError } from "@/lib/api";
import {
  createAddress,
  deleteAddress,
  updateAddress,
  useAddresses,
  type Address,
} from "@/lib/me";

type Mode = { kind: "list" } | { kind: "new" } | { kind: "edit"; address: Address };

export default function AddressesPage() {
  const { addresses, loading, error, reload } = useAddresses();

  const [mode, setMode] = useState<Mode>({ kind: "list" });
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  // O'chirish ikki qadamda: `window.confirm` o'rniga qator ichida tasdiq
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const list = addresses ?? [];

  /** Har amaldan keyin ro'yxatni serverdan qayta o'qiymiz — tartibni u biladi. */
  async function run(action: () => Promise<unknown>) {
    setBusy(true);
    setActionError(null);
    try {
      await action();
      reload();
      setMode({ kind: "list" });
      setConfirmDelete(null);
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : "Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  }

  const save = (draft: AddressDraft) =>
    run(() =>
      mode.kind === "edit" ? updateAddress(mode.address.id, draft) : createAddress(draft),
    );

  return (
    <AccountShell
      title="Saved addresses"
      subtitle={
        loading
          ? "Loading your addresses…"
          : list.length === 0
            ? "Add an address to speed up checkout."
            : `${list.length} ${list.length === 1 ? "address" : "addresses"} on file.`
      }
      right={
        mode.kind === "list" && (
          <button
            type="button"
            onClick={() => setMode({ kind: "new" })}
            className="w-fit rounded-sm bg-[#1c1c1a] px-6 py-3 text-sm text-white transition hover:bg-black/85"
          >
            Add address
          </button>
        )
      }
    >
      <div className="flex flex-col gap-6">
        {actionError && (
          <p role="alert" className="rounded-sm bg-[#f8e8e4] px-4 py-3 text-sm text-[#8a2d1c]">
            {actionError}
          </p>
        )}

        {mode.kind !== "list" && (
          <AddressForm
            // Tahrirga o'tganda forma yangi qiymatlar bilan qaytadan tuzilsin
            key={mode.kind === "edit" ? mode.address.id : "new"}
            initial={mode.kind === "edit" ? mode.address : null}
            // Birinchi manzil baribir asosiy bo'ladi — buni server ham qiladi
            forceDefault={list.length === 0}
            busy={busy}
            onCancel={() => setMode({ kind: "list" })}
            onSubmit={save}
          />
        )}

        {loading ? (
          <div className="flex flex-col gap-4">
            {[0, 1].map((i) => (
              <div key={i} className="h-36 animate-pulse rounded-sm border border-black/10 bg-[#fdfcf9]" />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-sm border border-black/10 bg-[#fdfcf9] p-8 text-center">
            <p className="text-sm text-[#6b6b63]">{error}</p>
            <button
              type="button"
              onClick={reload}
              className="mt-4 rounded-sm bg-[#1c1c1a] px-6 py-3 text-sm text-white transition hover:bg-black/85"
            >
              Try again
            </button>
          </div>
        ) : list.length === 0 && mode.kind === "list" ? (
          <div className="flex flex-col gap-6 rounded-sm border border-black/10 bg-[#fdfcf9] p-8 sm:flex-row sm:items-center sm:justify-between sm:p-12">
            <div>
              <h2 className="text-2xl font-light text-black sm:text-3xl">No addresses yet.</h2>
              <p className="mt-2 text-sm text-[#6b6b63]">
                Addresses you save at checkout appear here too.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setMode({ kind: "new" })}
              className="w-fit rounded-sm bg-[#1c1c1a] px-6 py-3 text-sm text-white transition hover:bg-black/85"
            >
              Add address
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {list.map((a) => (
              <article
                key={a.id}
                className="rounded-sm border border-black/10 bg-[#fdfcf9] p-6"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex gap-3">
                    <span className="mt-0.5 text-[#3c5048]">
                      <PinIcon />
                    </span>
                    <div className="text-sm text-[#6b6b63]">
                      <p className="font-semibold text-black">{a.name}</p>
                      <p className="mt-2">
                        {a.street}
                        {a.apartment ? `, ${a.apartment}` : ""}
                      </p>
                      <p>
                        {a.city}, {a.state} {a.zip}
                      </p>
                      <p>{a.country}</p>
                      {a.phone && <p className="mt-2 text-[#9a9a92]">{a.phone}</p>}
                    </div>
                  </div>

                  {a.isDefault && (
                    <span className="rounded-full bg-[#dfe8e2] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#3c5048]">
                      Default
                    </span>
                  )}
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-black/10 pt-4 text-sm">
                  <button
                    type="button"
                    onClick={() => setMode({ kind: "edit", address: a })}
                    disabled={busy}
                    className="text-black underline underline-offset-4 disabled:opacity-50"
                  >
                    Edit
                  </button>

                  {!a.isDefault && (
                    <button
                      type="button"
                      onClick={() => run(() => updateAddress(a.id, { isDefault: true }))}
                      disabled={busy}
                      className="text-black underline underline-offset-4 disabled:opacity-50"
                    >
                      Make default
                    </button>
                  )}

                  {confirmDelete === a.id ? (
                    <span className="flex items-center gap-3">
                      <span className="text-xs text-[#6b6b63]">Delete this address?</span>
                      <button
                        type="button"
                        onClick={() => run(() => deleteAddress(a.id))}
                        disabled={busy}
                        className="text-red-700 underline underline-offset-4 disabled:opacity-50"
                      >
                        Yes, delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(null)}
                        disabled={busy}
                        className="text-[#6b6b63] underline underline-offset-4 disabled:opacity-50"
                      >
                        Keep
                      </button>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(a.id)}
                      disabled={busy}
                      className="text-[#6b6b63] underline underline-offset-4 hover:text-red-700 disabled:opacity-50"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </AccountShell>
  );
}
