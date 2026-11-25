import Link from "next/link";

/**
 * Backend javob bermaganda ko'rsatiladi. Sahifa butunlay qulagandan ko'ra,
 * sabab aytilgani yaxshi — ayniqsa development'da server o'chib qolganda.
 */
export default function CatalogUnavailable({ reason }: { reason?: string }) {
  return (
    <div className="bg-[#faf8f3] py-20">
      <div className="container">
        <div className="mx-auto max-w-md rounded-sm border border-black/10 bg-[#fdfcf9] p-8 text-center">
          <h1 className="text-2xl font-light text-black">Catalog unavailable</h1>
          <p className="mt-3 text-sm text-[#6b6b63]">
            We could not load the collection right now. Please try again in a moment.
          </p>
          {reason && process.env.NODE_ENV === "development" && (
            <p className="mt-4 rounded-sm bg-red-50 px-3 py-2 font-mono text-xs text-red-800">
              {reason}
            </p>
          )}
          <Link href="/" className="mt-6 inline-block text-sm text-black underline underline-offset-4">
            Back home
          </Link>
        </div>
      </div>
    </div>
  );
}
