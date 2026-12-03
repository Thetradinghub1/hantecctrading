"use client";

import { useState, type FormEvent } from "react";
import { CreditCard, Trash2 } from "lucide-react";
import {
  useAddCard,
  useCardTopUp,
  useCards,
  useRemoveCard,
  useSetDefaultCard,
} from "@/features/cards/hooks";
import FormField from "./FormField";
import {
  cardLength,
  cvvLength,
  detectBrand,
  digitsOnly,
  formatCardNumber,
  formatExpiry,
  isExpired,
  parseExpiry,
  passesLuhn,
} from "./cardUtils";

const emptyForm = { holderName: "", number: "", expiry: "", cvv: "" };

export default function CardsSection() {
  const cards = useCards();
  const addCard = useAddCard();
  const removeCard = useRemoveCard();
  const setDefault = useSetDefaultCard();
  const topUp = useCardTopUp();

  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [topUpCardId, setTopUpCardId] = useState("");
  const [amount, setAmount] = useState("");
  const [topUpMessage, setTopUpMessage] = useState("");

  const brand = detectBrand(form.number);
  const savedCards = cards.data ?? [];
  const selectedCard =
    savedCards.find((card) => card._id === topUpCardId) ??
    savedCards.find((card) => card.isDefault) ??
    savedCards[0];

  async function submitCard(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    const number = digitsOnly(form.number);
    const expiry = parseExpiry(form.expiry);
    if (form.holderName.trim().length < 2) {
      setFormError("Enter the name on the card.");
    } else if (number.length !== cardLength(brand) || !passesLuhn(number)) {
      setFormError("That card number is not valid.");
    } else if (!expiry || isExpired(expiry.month, expiry.year)) {
      setFormError("Enter a valid expiry date (MM/YY) that is not in the past.");
    } else if (digitsOnly(form.cvv).length !== cvvLength(brand)) {
      setFormError(`Enter the ${cvvLength(brand)}-digit security code.`);
    } else {
      try {
        // Only display details leave the browser. The number and CVV never do.
        await addCard.mutateAsync({
          brand,
          last4: number.slice(-4),
          expMonth: expiry.month,
          expYear: expiry.year,
          holderName: form.holderName.trim(),
        });
        setForm(emptyForm);
      } catch {
        /* The error is rendered below. */
      }
    }
  }

  async function submitTopUp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTopUpMessage("");
    if (!selectedCard) return;
    try {
      const result = await topUp.mutateAsync({
        cardId: selectedCard._id,
        amountUSD: amount.trim(),
      });
      setTopUpMessage(`$${result.amountUSD} was added to your balance.`);
      setAmount("");
    } catch {
      /* The error is rendered below. */
    }
  }

  const amountOk = /^\d{1,5}(\.\d{1,2})?$/.test(amount.trim());

  return (
    <section className="space-y-6 rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
      <div className="border-b border-slate-100 pb-4">
        <h2 className="text-lg font-semibold text-slate-900">Payment cards</h2>
        
      </div>

      {cards.isPending ? (
        <p className="text-xs text-slate-500">Loading your cards…</p>
      ) : cards.error ? (
        <p role="alert" className="text-xs text-rose-700">
          {cards.error.message}
        </p>
      ) : savedCards.length === 0 ? (
        <p className="text-xs text-slate-500">No cards saved yet.</p>
      ) : (
        <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
          {savedCards.map((card) => (
            <li
              key={card._id}
              className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
            >
              <div className="flex items-center gap-3">
                <CreditCard size={18} className="text-slate-500" />
                <div>
                  <p className="text-xs font-semibold text-slate-900">
                    {card.brand} •••• {card.last4}
                    {card.isDefault && (
                      <span className="ml-2 rounded-full bg-blue-50 px-2 py-0.5 text-[9px] font-semibold text-blue-700">
                        Default
                      </span>
                    )}
                  </p>
                  <p className="mt-0.5 text-[10px] text-slate-500">
                    {card.holderName} · Expires{" "}
                    {String(card.expMonth).padStart(2, "0")}/
                    {String(card.expYear).slice(-2)}
                    {isExpired(card.expMonth, card.expYear) && " (expired)"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 text-[11px]">
                {!card.isDefault && (
                  <button
                    type="button"
                    disabled={setDefault.isPending}
                    onClick={() => setDefault.mutate(card._id)}
                    className="font-semibold text-[#0645F5] hover:underline disabled:opacity-50"
                  >
                    Make default
                  </button>
                )}
                <button
                  type="button"
                  disabled={removeCard.isPending}
                  onClick={() => {
                    if (window.confirm(`Remove ${card.brand} •••• ${card.last4}?`))
                      removeCard.mutate(card._id);
                  }}
                  aria-label={`Remove ${card.brand} ending ${card.last4}`}
                  className="inline-flex items-center gap-1 font-semibold text-rose-700 hover:underline disabled:opacity-50"
                >
                  <Trash2 size={13} /> Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {(removeCard.error || setDefault.error) && (
        <p role="alert" className="text-xs text-rose-700">
          {removeCard.error?.message ?? setDefault.error?.message}
        </p>
      )}

      <form onSubmit={submitCard} className="space-y-4" noValidate>
        <h3 className="text-sm font-semibold text-slate-900">Add a card</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            id="card-name"
            label="Name on card"
            autoComplete="cc-name"
            value={form.holderName}
            onChange={(event) =>
              setForm({ ...form, holderName: event.target.value })
            }
            maxLength={60}
          />
          <FormField
            id="card-number"
            label={`Card number${form.number ? ` · ${brand}` : ""}`}
            inputMode="numeric"
            autoComplete="cc-number"
            placeholder="4242 4242 4242 4242"
            value={form.number}
            onChange={(event) =>
              setForm({ ...form, number: formatCardNumber(event.target.value) })
            }
          />
          <FormField
            id="card-expiry"
            label="Expiry (MM/YY)"
            inputMode="numeric"
            autoComplete="cc-exp"
            placeholder="12/30"
            value={form.expiry}
            onChange={(event) =>
              setForm({ ...form, expiry: formatExpiry(event.target.value) })
            }
          />
          <FormField
            id="card-cvv"
            label="Security code"
            inputMode="numeric"
            autoComplete="cc-csc"
            type="password"
            value={form.cvv}
            onChange={(event) =>
              setForm({
                ...form,
                cvv: digitsOnly(event.target.value).slice(0, 4),
              })
            }
          />
        </div>
        {(formError || addCard.error) && (
          <p role="alert" className="text-xs text-rose-700">
            {formError || addCard.error?.message}
          </p>
        )}
        <button
          type="submit"
          disabled={addCard.isPending}
          className="inline-flex h-10 items-center justify-center rounded-lg bg-[#0645F5] px-5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#FFFFFF] transition hover:bg-[#3D70FF] disabled:opacity-60"
        >
          {addCard.isPending ? "Saving…" : "Save card"}
        </button>
      </form>

  
    </section>
  );
}
