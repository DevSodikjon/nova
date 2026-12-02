"use client";

import { useState } from "react";
import type { Address } from "@/lib/me";
import AccountField from "./AccountField";

export type AddressDraft = Omit<Address, "id">;

type AddressFormProps = {
  /** Tahrirlanayotgan manzil; yangisi qo'shilayotgan bo'lsa `null` */
  initial: Address | null;
  /** Birinchi manzil majburan asosiy bo'ladi — belgini o'chirib bo'lmaydi */
  forceDefault: boolean;
  busy: boolean;
  onCancel: () => void;
  onSubmit: (draft: AddressDraft) => void;
};

const empty: AddressDraft = {
  name: "",
  street: "",
  apartment: "",
  city: "",
  state: "",
  zip: "",
  country: "United States",
  phone: "",
  isDefault: false,
};

type Errors = Partial<Record<keyof AddressDraft, string>>;

/**
 * Tekshiruv backend'dagi Zod sxemasini takrorlaydi (`routes/me.ts`).
 *
 * Takrorlanishi bilan kelishamiz: server baribir o'zi tekshiradi, bu yerdagisi
 * esa so'rov ketishidan oldin xatoni maydon yonida ko'rsatish uchun.
 */
function validate(d: AddressDraft): Errors {
  const e: Errors = {};
  if (!d.name.trim()) e.name = "Enter a name for this address";
  if (!d.street.trim()) e.street = "Enter the street address";
  if (!d.city.trim()) e.city = "Enter the city";
  if (!d.state.trim()) e.state = "Enter the state";
  if (d.zip.trim().length < 3) e.zip = "Enter a valid ZIP code";
  if (!d.country.trim()) e.country = "Enter the country";
  return e;
}

export default function AddressForm({
  initial,
  forceDefault,
  busy,
  onCancel,
  onSubmit,
}: AddressFormProps) {
  const [draft, setDraft] = useState<AddressDraft>(() => {
    if (!initial) return { ...empty, isDefault: forceDefault };
    // `id` draft'ga kirmaydi: u manzilni belgilaydi, tahrirlanmaydi
    const { name, street, apartment, city, state, zip, country, phone, isDefault } = initial;
    return { name, street, apartment, city, state, zip, country, phone, isDefault };
  });
  const [touched, setTouched] = useState(false);

  const errors = validate(draft);
  const set = (key: keyof AddressDraft) => (value: string) =>
    setDraft((d) => ({ ...d, [key]: value }));

  function submit() {
    setTouched(true);
    if (Object.keys(errors).length > 0) return;
    onSubmit({ ...draft, isDefault: forceDefault || draft.isDefault });
  }

  const err = (key: keyof AddressDraft) => (touched ? errors[key] : undefined);

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className="rounded-sm border border-black/10 bg-[#fdfcf9] p-6"
    >
      <h2 className="text-xl font-medium text-black">
        {initial ? "Edit address" : "Add a new address"}
      </h2>

      <div className="mt-6 flex flex-col gap-5">
        <AccountField
          id="name"
          label="Full name"
          value={draft.name}
          onChange={set("name")}
          error={err("name")}
          autoComplete="name"
        />
        <AccountField
          id="street"
          label="Address"
          value={draft.street}
          onChange={set("street")}
          error={err("street")}
          autoComplete="address-line1"
        />
        <AccountField
          id="apartment"
          label="Apartment, suite, etc. (optional)"
          value={draft.apartment}
          onChange={set("apartment")}
          autoComplete="address-line2"
        />

        <div className="grid gap-5 sm:grid-cols-3">
          <AccountField
            id="city"
            label="City"
            value={draft.city}
            onChange={set("city")}
            error={err("city")}
            autoComplete="address-level2"
          />
          <AccountField
            id="state"
            label="State"
            value={draft.state}
            onChange={set("state")}
            error={err("state")}
            autoComplete="address-level1"
          />
          <AccountField
            id="zip"
            label="ZIP code"
            value={draft.zip}
            onChange={set("zip")}
            error={err("zip")}
            autoComplete="postal-code"
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <AccountField
            id="country"
            label="Country"
            value={draft.country}
            onChange={set("country")}
            error={err("country")}
            autoComplete="country-name"
          />
          <AccountField
            id="phone"
            label="Phone (optional)"
            value={draft.phone}
            onChange={set("phone")}
            type="tel"
            autoComplete="tel"
          />
        </div>

        <label className="flex items-center gap-3 text-xs text-[#6b6b63]">
          <input
            type="checkbox"
            checked={forceDefault || draft.isDefault}
            disabled={forceDefault}
            onChange={(e) => setDraft((d) => ({ ...d, isDefault: e.target.checked }))}
            className="h-4 w-4 accent-[#3c5048] disabled:opacity-60"
          />
          {forceDefault
            ? "This will be your default address"
            : "Make this my default address"}
        </label>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={busy}
          className="rounded-sm bg-[#1c1c1a] px-6 py-3 text-sm text-white transition hover:bg-black/85 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy ? "Saving…" : initial ? "Save changes" : "Add address"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={busy}
          className="rounded-sm border border-black/15 bg-white px-6 py-3 text-sm text-black transition hover:bg-black/5 disabled:opacity-60"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
