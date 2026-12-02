import Link from "next/link";
import type { LegalDocument } from "@/data/legal";

/**
 * Maxfiylik va shartlar sahifalarining umumiy tashqi ko'rinishi.
 *
 * Ikkalasining tuzilishi bir xil — sarlavha, kirish, bo'limlar ro'yxati —
 * shuning uchun qolip bitta, matn esa `data/legal.ts` da.
 */
export default function LegalPage({ doc, other }: { doc: LegalDocument; other: "privacy" | "terms" }) {
  const otherLabel = other === "privacy" ? "Privacy" : "Terms";

  return (
    <div className="bg-[#f4f1ea] py-10 sm:py-16">
      <div className="container">
        {/* `.container` globals.css da 1412px — huquqiy matn uchun juda keng,
            shuning uchun o'qish kengligini ichki qatlam belgilaydi */}
        <div className="mx-auto w-full max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#6b6b63]">Legal</p>
        <h1 className="mt-2 text-4xl font-light text-black sm:text-5xl">{doc.title}</h1>
        <p className="mt-4 text-[#6b6b63]">{doc.intro}</p>
        <p className="mt-2 text-xs text-[#9a9a92]">Last updated {doc.updated}</p>

        <div className="mt-10 flex flex-col gap-10 border-t border-black/10 pt-10">
          {doc.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="text-xl font-medium text-black">{section.heading}</h2>

              <div className="mt-3 flex flex-col gap-3 text-sm leading-relaxed text-[#6b6b63]">
                {section.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>

              {section.bullets && (
                <ul className="mt-4 flex flex-col gap-2 text-sm leading-relaxed text-[#6b6b63]">
                  {section.bullets.map((b) => (
                    <li key={b} className="flex gap-3">
                      <span aria-hidden className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#3c5048]" />
                      {b}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap items-center gap-4 border-t border-black/10 pt-6 text-sm">
          <Link href={`/${other}`} className="text-black underline underline-offset-4">
            {otherLabel}
          </Link>
          <Link href="/shop" className="text-[#6b6b63] underline underline-offset-4 hover:text-black">
            Continue shopping
          </Link>
        </div>
        </div>
      </div>
    </div>
  );
}
