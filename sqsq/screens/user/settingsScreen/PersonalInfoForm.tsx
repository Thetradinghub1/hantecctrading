"use client";

import { useEffect, useState, type FormEvent } from "react";
import FormField from "./FormField";
import { useMe } from "@/features/auth/hooks";
import { useUpdateProfile } from "@/features/users/hooks";
import LoadingIndicator from "@/shared/ui/LoadingIndicator";

export default function PersonalInfoForm() {
  const profile = useMe();
  const update = useUpdateProfile();
  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  useEffect(() => {
    setFullName(profile.data?.fullName ?? "");
    setPhoneNumber(profile.data?.phoneNumber ?? "");
  }, [profile.data]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await update.mutateAsync({
        fullName: fullName.trim(),
        phoneNumber: phoneNumber.trim(),
      });
    } catch {
      /* Error is shown in the form. */
    }
  }
  return (
    <form
      onSubmit={submit}
      className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
    >
      <div className="border-b border-slate-100 pb-4">
        <h2 className="text-lg font-semibold text-slate-900">
          Personal information
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          These are the editable fields provided by the profile endpoint.
        </p>
      </div>
      {profile.isPending && <LoadingIndicator label="Loading profile…" />}
      {profile.error && (
        <p role="alert" className="text-sm text-rose-700">
          {profile.error.message}
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          id="profile-full-name"
          label="Full name"
          value={fullName}
          onChange={(event) => setFullName(event.target.value)}
          required
          minLength={1}
          maxLength={120}
        />
        <FormField
          id="profile-phone"
          label="Phone number"
          value={phoneNumber}
          onChange={(event) => setPhoneNumber(event.target.value)}
          maxLength={30}
        />
        <FormField
          id="profile-email"
          label="Email"
          value={profile.data?.email ?? ""}
          readOnly
          disabled
        />
      </div>
      {update.error && (
        <p role="alert" className="text-sm text-rose-700">
          {update.error.message}
        </p>
      )}
      {update.isSuccess && (
        <p role="status" className="text-sm text-emerald-700">
          Profile updated.
        </p>
      )}
      <button
        disabled={update.isPending || profile.isPending}
        className="h-10 rounded-lg bg-blue-600 px-5 text-xs font-semibold text-white disabled:opacity-50"
      >
        {update.isPending ? "Saving…" : "Save profile"}
      </button>
    </form>
  );
}
