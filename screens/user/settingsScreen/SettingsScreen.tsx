"use client";

import { useState } from "react";
import { CreditCard, Settings2 } from "lucide-react";
import PersonalInfoForm from "./PersonalInfoForm";
import PasswordChangeForm from "./PasswordChangeForm";

type CardFormValues = {
  cardholderName: string;
  cardNumber: string;
  cardExpiry: string;
  cardCvv: string;
};

export default function SettingsScreen() {
  const [cardDetails, setCardDetails] = useState<CardFormValues>({
    cardholderName: "",
    cardNumber: "",
    cardExpiry: "",
    cardCvv: "",
  });
  const [cardSaveMessage, setCardSaveMessage] = useState("");

  const updateCardField = (field: keyof CardFormValues, value: string) => {
    setCardDetails((current) => ({ ...current, [field]: value }));
    setCardSaveMessage("");
  };

  const handleCardSave = () => {
    // Connect your card API call here and pass cardDetails.
    // Do not persist CVV after the payment authorization flow.
    setCardSaveMessage(
      "Card API is not connected yet. Your details are available in cardDetails for the API integration."
    );
  };

  return (
    <main className="mx-auto w-full max-w-4xl space-y-6">
      <header className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-blue-600">
          <Settings2 size={18} />
        </span>
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">
            Account settings
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Update the profile and password fields supported by the account API.
          </p>
        </div>
      </header>
      <PersonalInfoForm />
      <PasswordChangeForm />
      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="border-b border-slate-100 pb-5">
          <p className="text-[9px] font-bold uppercase tracking-[0.17em] text-[#0645F5]">
            Payment methods
          </p>
          <h2 className="mt-1 text-lg font-semibold text-slate-900">
            Card details
          </h2>
          <p className="mt-1 text-xs text-slate-600">
            Add or view the card details associated with your account.
          </p>
        </div>
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label
              htmlFor="account-card-holder"
              className="mb-2 block text-xs font-semibold text-slate-700"
            >
              Cardholder name
            </label>
            <input
              id="account-card-holder"
              name="cardholderName"
              type="text"
              autoComplete="cc-name"
              placeholder="Name on card"
              value={cardDetails.cardholderName}
              onChange={(event) =>
                updateCardField("cardholderName", event.target.value)
              }
              className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#0645F5] focus:ring-2 focus:ring-blue-100"
            />
          </div>
          <div className="sm:col-span-2">
            <label
              htmlFor="account-card-number"
              className="mb-2 block text-xs font-semibold text-slate-700"
            >
              Card number
            </label>
            <div className="relative">
              <CreditCard
                size={18}
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                id="account-card-number"
                name="cardNumber"
                type="text"
                inputMode="numeric"
                autoComplete="cc-number"
                placeholder="Enter card number"
                value={cardDetails.cardNumber}
                onChange={(event) =>
                  updateCardField("cardNumber", event.target.value)
                }
                className="h-11 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#0645F5] focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>
          <div>
            <label
              htmlFor="account-card-expiry"
              className="mb-2 block text-xs font-semibold text-slate-700"
            >
              Expiry date
            </label>
            <input
              id="account-card-expiry"
              name="cardExpiry"
              type="text"
              inputMode="numeric"
              autoComplete="cc-exp"
              placeholder="MM/YY"
              value={cardDetails.cardExpiry}
              onChange={(event) =>
                updateCardField("cardExpiry", event.target.value)
              }
              className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#0645F5] focus:ring-2 focus:ring-blue-100"
            />
          </div>
          <div>
            <label
              htmlFor="account-card-cvv"
              className="mb-2 block text-xs font-semibold text-slate-700"
            >
              CVV / CVC
            </label>
            <input
              id="account-card-cvv"
              name="cardCvv"
              type="password"
              inputMode="numeric"
              autoComplete="cc-csc"
              placeholder="Security code"
              value={cardDetails.cardCvv}
              onChange={(event) =>
                updateCardField("cardCvv", event.target.value)
              }
              maxLength={4}
              className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#0645F5] focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>
        <p className="mt-4 text-xs leading-5 text-slate-500">
          Your browser may autofill saved card details. These fields are not
          connected to account storage or payment processing. For security, CVV
          must never be saved, and card PINs should never be entered on this page.
        </p>
        <div className="mt-5 flex flex-col items-start gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p role="status" aria-live="polite" className="text-xs text-slate-500">
            {cardSaveMessage}
          </p>
          <button
            type="button"
            onClick={handleCardSave}
            className="inline-flex h-10 w-full items-center justify-center rounded-lg bg-[#0645F5] px-5 text-sm font-semibold text-white transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-300 focus:ring-offset-2 sm:w-auto"
          >
            Save card
          </button>
        </div>
      </section>
      <p className="text-xs text-slate-500">
        Email updates are not available because the account API does not provide
        an update endpoint.
      </p>
    </main>
  );
}
