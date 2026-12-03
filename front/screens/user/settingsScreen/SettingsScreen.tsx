"use client";

import { Settings2 } from "lucide-react";
import PersonalInfoForm from "./PersonalInfoForm";
import PasswordChangeForm from "./PasswordChangeForm";
import CardsSection from "./CardsSection";

export default function SettingsScreen() {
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
            Update your profile, password and payment cards.
          </p>
        </div>
      </header>
      <PersonalInfoForm />
      <PasswordChangeForm />
      <CardsSection />
      <p className="text-xs text-slate-500">
        To change the email address on your account, contact support.
      </p>
    </main>
  );
}