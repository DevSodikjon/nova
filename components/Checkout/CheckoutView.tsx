"use client";

import { useState } from "react";
import type { Cart } from "@/lib/cart";
import {
  cardBrand,
  cardLast4,
  fieldOrder,
  firstErrorField,
  formatValue,
  getActiveStep,
  isContactComplete,
  previewShipping,
  previewTotals,
  validate,
  type BoolField,
  type CheckBindings,
  type CheckoutData,
  type FieldBindings,
  type TextField,
} from "@/lib/checkout";
import { placeOrder, useDeliveryOptions, type Order } from "@/lib/orders";
import { ApiError } from "@/lib/api";
import CheckoutSteps from "./CheckoutSteps";
import ContactSection from "./ContactSection";
import ShippingSection from "./ShippingSection";
import DeliverySection from "./DeliverySection";
import PaymentSection from "./PaymentSection";
import CheckoutSummary from "./CheckoutSummary";
import { CheckCircleIcon, LockIcon } from "./icons";

type Defaults = { email: string; firstName: string; lastName: string };

type CheckoutViewProps = {
  /** Server savati: qatorlar ham, summa ham shundan olinadi */
  cart: Cart;
  defaults: Defaults;
  onPlaced: (order: Order) => void;
};

function initialData(d: Defaults): CheckoutData {
  return {
    email: d.email,
    firstName: d.firstName,
    lastName: d.lastName,
    address: "",
    apartment: "",
    city: "",
    state: "",
    zip: "",
    phone: "",
    cardNumber: "",
    expiry: "",
    cvc: "",
    cardName: `${d.firstName} ${d.lastName}`.trim(),
    newsletter: true,
    saveAddress: true,
    billingSame: true,
    // Server ro'yxati kelgach birinchi usulga almashadi
    delivery: "",
  };
}

export default function CheckoutView({ cart, defaults, onPlaced }: CheckoutViewProps) {
  const lines = cart.items;
  const [data, setData] = useState<CheckoutData>(() => initialData(defaults));
  const [touched, setTouched] = useState<Partial<Record<TextField, boolean>>>({});

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const { options, error: optionsError } = useDeliveryOptions();

  const errors = validate(data);
  const step = getActiveStep(errors);

  // Tanlov holatda saqlanmaguncha ro'yxatning birinchisi amal qiladi.
  // Ilgari "standard" qattiq yozilgan edi; endi qaysi usullar borligini
  // server biladi. Buni effect ichida holatga yozish keraksiz: tanlangan
  // qiymatni shu yerda hisoblash yetarli.
  const selectedId = data.delivery || options?.[0]?.id || "";

  // Savat summasi serverdan keladi. Tanlangan usulning narxi faqat
  // KO'RSATISH uchun ustiga qo'yiladi: haqiqiy summani buyurtma javobi
  // aytadi va mijoz uni yubormaydi.
  const baseTotals = cart.totals;
  const option = options?.find((o) => o.id === selectedId) ?? null;
  const totals = option
    ? previewTotals(
        baseTotals,
        previewShipping(option, baseTotals.subtotal, baseTotals.freeShippingThreshold),
      )
    : baseTotals;

  // Bo'limlarga beriladigan ulagichlar
  function field(name: TextField): FieldBindings {
    const value = data[name];
    return {
      id: name,
      value,
      onChange: (v) => setData((d) => ({ ...d, [name]: formatValue(name, v) } as CheckoutData)),
      onBlur: () => setTouched((t) => ({ ...t, [name]: true })),
      error: touched[name] ? errors[name] : undefined,
      valid: value.trim() !== "" && !errors[name],
    };
  }

  function check(name: BoolField): CheckBindings {
    return {
      checked: data[name],
      onChange: (v) => setData((d) => ({ ...d, [name]: v })),
    };
  }

  // Hamma xatolarni ko'rsatadi va birinchi xatoga fokus beradi
  function validateAll(): boolean {
    setTouched(Object.fromEntries(fieldOrder.map((f) => [f, true])));
    const first = firstErrorField(errors);
    if (first) {
      document.getElementById(first)?.focus();
      return false;
    }
    return true;
  }

  function continueToReview() {
    if (validateAll()) {
      document.getElementById("order-summary")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  /**
   * Buyurtmani serverga yuboradi.
   *
   * Summa tanada YO'Q: narx DB'dagi mahsulotdan, yetkazish puli esa
   * serverdagi ro'yxatdan olinadi. Karta raqami ham yuborilmaydi — faqat
   * brend va oxirgi to'rt raqam, ular ham buyurtmani ko'rsatish uchun.
   */
  async function submitOrder() {
    if (!validateAll() || !option || submitting) return;

    setSubmitting(true);
    setSubmitError(null);

    try {
      const { order } = await placeOrder({
        email: data.email,
        deliveryId: option.id,
        shipping: {
          firstName: data.firstName,
          lastName: data.lastName,
          street: data.address,
          apartment: data.apartment,
          city: data.city,
          state: data.state,
          zip: data.zip,
          phone: data.phone,
        },
        saveAddress: data.saveAddress,
        payment: {
          brand: cardBrand(data.cardNumber),
          last4: cardLast4(data.cardNumber),
          name: data.cardName,
        },
      });

      onPlaced(order);
    } catch (err) {
      // Zaxira tugashi yoki mahsulot sotuvdan chiqishi shu yerda chiqadi:
      // server tranzaksiya ichida qayta tekshiradi va sababini aytadi.
      setSubmitError(
        err instanceof ApiError
          ? err.message
          : "Order could not be placed. Please try again.",
      );
      setSubmitting(false);
    }
  }

  return (
    <>
      <div className="border-b border-black/10 bg-[#fdfcf9]">
        <div className="container py-6 sm:py-8">
          <div className="flex items-start justify-between gap-4">
            <h1 className="text-4xl font-light text-black sm:text-5xl">Checkout</h1>
            <p className="flex items-center gap-2 pt-2 text-xs font-semibold text-[#3c5048]">
              <LockIcon size={14} />
              Secure encrypted checkout
            </p>
          </div>
          <div className="mt-6">
            <CheckoutSteps activeIndex={step} />
          </div>
        </div>
      </div>

      <div className="bg-[#f4f1ea] py-8 sm:py-10">
        <div className="container grid gap-10 lg:grid-cols-[1fr_380px] lg:items-start">
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              continueToReview();
            }}
          >
            {isContactComplete(errors) && (
              <div className="flex items-start gap-3 rounded-sm bg-[#dfe8e2] p-4 text-[#3c5048]">
                <CheckCircleIcon />
                <div>
                  <p className="text-xs font-semibold">Contact complete</p>
                  <p className="text-xs">Receipt and delivery updates will be sent to {data.email}.</p>
                </div>
              </div>
            )}

            <ContactSection field={field} check={check} />
            <ShippingSection field={field} check={check} />
            <DeliverySection
              options={options ?? []}
              selected={selectedId}
              onSelect={(id) => setData((d) => ({ ...d, delivery: id }))}
              subtotal={baseTotals.subtotal}
              freeShippingThreshold={baseTotals.freeShippingThreshold}
            />
            <PaymentSection field={field} check={check} />

            <button
              type="submit"
              className="mt-8 flex w-full items-center justify-center gap-2 rounded-sm bg-[#1c1c1a] py-4 text-sm text-white transition hover:bg-black/85"
            >
              Continue to review
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </button>
          </form>

          <CheckoutSummary
            lines={lines}
            totals={totals}
            onPlaceOrder={submitOrder}
            submitting={submitting}
            error={submitError ?? optionsError}
            disabled={!option}
          />
        </div>
      </div>
    </>
  );
}