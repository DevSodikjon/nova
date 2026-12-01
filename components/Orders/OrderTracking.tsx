import { CheckIcon } from "@/components/Checkout/icons";
import {
  estimatedText,
  formatShortDateTime,
  statusHeadline,
  stepLabels,
  stepOrder,
  type Order,
} from "@/lib/orders";

export default function OrderTracking({ order }: { order: Order }) {
  // Holatni server aytadi — oldin oxirgi vaqti bor bosqichdan chiqarilardi
  const { status, tracking, timeline } = order;
  const estimatedLong = estimatedText(order, "long");
  const estimatedShort = estimatedText(order, "short");

  return (
    <section className="rounded-sm border border-black/10 bg-[#fdfcf9] p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-widest text-[#3c5048]">Delivery update</p>
          <h2 className="mt-1 text-2xl font-medium text-black">{statusHeadline[status]}</h2>
          <p className="mt-1 text-sm text-[#6b6b63]">
            {estimatedLong ? `Estimated delivery ${estimatedLong}` : order.delivery.label}
            {tracking?.carrier && ` via ${tracking.carrier}`}
          </p>
        </div>

        {/* Kuzatuv raqami jo'natilgandan keyin paydo bo'ladi */}
        {tracking && (
          <div className="sm:text-right">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-[#6b6b63]">Tracking number</p>
            {tracking.url ? (
              <a
                href={tracking.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-block text-sm text-black underline underline-offset-4"
              >
                {tracking.number}
              </a>
            ) : (
              <p className="mt-1 text-sm text-black">{tracking.number}</p>
            )}
          </div>
        )}
      </div>

      <ol className="mt-8 grid grid-cols-5">
        {stepOrder.map((key, i) => {
          const at = timeline[key];
          const done = Boolean(at);
          const nextStep = stepOrder[i + 1];
          const nextDone = Boolean(nextStep && timeline[nextStep]);
          const first = i === 0;
          const last = i === stepOrder.length - 1;

          return (
            <li key={key} className="flex flex-col items-center text-center">
              <div className="flex w-full items-center">
                <span className={`h-px flex-1 ${first ? "bg-transparent" : done ? "bg-[#3c5048]" : "bg-black/15"}`} />
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border ${
                    done ? "border-[#3c5048] bg-[#3c5048] text-white" : "border-black/20 bg-white"
                  }`}
                >
                  {done && <CheckIcon size={14} />}
                </span>
                <span className={`h-px flex-1 ${last ? "bg-transparent" : nextDone ? "bg-[#3c5048]" : "bg-black/15"}`} />
              </div>

              <p className="mt-3 text-xs font-semibold text-black">{stepLabels[key]}</p>
              <p className="mt-1 break-words px-1 text-[11px] text-[#9a9a92]">
                {at ? formatShortDateTime(at) : estimatedShort ? `Expected ${estimatedShort}` : "—"}
              </p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
