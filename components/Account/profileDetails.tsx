"use client";

import Link from "next/link";
import { accountProfile } from "@/data/account";
import { useAddresses } from "@/lib/me";

type ProfileDetailsProps = {
  fullName: string;
  email: string;
};

export default function ProfileDetails({ fullName, email }: ProfileDetailsProps) {
  // Telefon oldin qattiq yozilgan edi. Backend uni asosiy manzil bilan birga
  // beradi — manzil yo'q bo'lsa satrni umuman ko'rsatmaymiz, soxta raqam
  // ko'rsatgandan ko'ra yaxshiroq.
  const { defaultAddress } = useAddresses();

  const rows = [
    { label: "Full name", value: fullName },
    { label: "Email", value: email },
    defaultAddress?.phone ? { label: "Phone", value: defaultAddress.phone } : null,
    // Backend'da bunday maydon yo'q — ulanganda shu satr ham serverdan keladi
    { label: "Preferred size", value: accountProfile.preferredSize },
  ].filter((r): r is { label: string; value: string } => r !== null);

  return (
    <section className="rounded-sm border border-black/10 bg-[#fdfcf9] p-6">
      <div className="flex items-start justify-between">
        <h2 className="text-xl font-medium text-black">Profile details</h2>
        <Link href="/account/settings" className="text-sm text-black underline underline-offset-4">
          Edit
        </Link>
      </div>

      <dl className="mt-6 flex flex-col gap-4">
        {rows.map((r) => (
          <div key={r.label} className="flex items-center justify-between gap-4 text-sm">
            <dt className="text-[#6b6b63]">{r.label}</dt>
            <dd className="truncate font-medium text-black">{r.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}