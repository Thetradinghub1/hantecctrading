"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useWithdrawalEvents } from "@/lib/useWithdrawalEvents";
import WithdrawalForm from "./WithdrawalForm";
import {
  initialWithdrawalConfig,
  withdrawalNetworks,
} from "./withdrawalConfig";
import type { WithdrawalConfig, WithdrawalRequest } from "./withdrawalTypes";
import {
  useCreateWithdrawal,
  useWithdrawal,
  useWithdrawals,
} from "@/features/withdrawals/hooks";
import type { Withdrawal } from "@/features/withdrawals/types";
import { useWallets } from "@/features/wallets/hooks";
import { useAuthStore } from "@/features/auth/store";
import LoadingIndicator from "@/shared/ui/LoadingIndicator";
import PaymentConfirmation from "./PaymentConfirmation";

const minimumWithdrawalUsd = 100;

/* ------------------------------------------------------------------ */
/* Withdrawal Screen                                                   */
/* ------------------------------------------------------------------ */

type Props = {
  config?: Partial<WithdrawalConfig>;
  onCancel?: () => void;
  onSubmit?: (request: WithdrawalRequest) => void;
};

const withdrawalDraftStorageKey = "hantecc:withdrawal-review";

function isWithdrawalRequest(value: unknown): value is WithdrawalRequest {
  if (typeof value !== "object" || value === null) return false;
  const draft = value as Record<string, unknown>;
  const asset = draft.asset;
  if (asset !== "BTC" && asset !== "ETH" && asset !== "USDT") return false;
  return (
    typeof draft.fullName === "string" &&
    typeof draft.phone === "string" &&
    typeof draft.network === "string" &&
    withdrawalNetworks[asset].some((network) => network === draft.network) &&
    typeof draft.amountUsd === "number" &&
    Number.isFinite(draft.amountUsd) &&
    draft.amountUsd > 0 &&
    typeof draft.payoutAddress === "string"
  );
}

export default function WithdrawalScreen({
  config,
  onCancel,
  onSubmit,
}: Props) {
  const queryClient = useQueryClient();
  const [withdrawalId, setWithdrawalId] = useState("");
  const [urlReady, setUrlReady] = useState(false);
  const [urlRevision, setUrlRevision] = useState(0);
  const [flowStep, setFlowStep] = useState<
    "details" | "review" | "confirmation"
  >("details");
  const [reviewDraft, setReviewDraft] = useState<WithdrawalRequest | null>(
    null,
  );
  const [draftRestoreError, setDraftRestoreError] = useState("");

  // Modal State
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [pendingRequest, setPendingRequest] = useState<WithdrawalRequest | null>(null);
  const [isRefreshingBalance, setIsRefreshingBalance] = useState(false);

  // Promise Refs to handle pausing the form submission until payment is confirmed
  const paymentResolverRef = useRef<((w: Withdrawal) => void) | null>(null);
  const paymentRejecterRef = useRef<((e: unknown) => void) | null>(null);

  const createWithdrawal = useCreateWithdrawal();
  const wallets = useWallets();
  const withdrawalHistory = useWithdrawals({ page: 1 });
  const withdrawalQuery = useWithdrawal(withdrawalId);
  const user = useAuthStore((state) => state.user);
  const isRestoringWithdrawal =
    !urlReady ||
    (Boolean(withdrawalId) &&
      withdrawalQuery.isPending &&
      !withdrawalQuery.data);

  /* -------------------------------- URL sync -------------------------------- */

  useEffect(() => {
    function syncWithdrawalFromUrl() {
      const params = new URLSearchParams(window.location.search);
      const id = params.get("withdrawalId") ?? "";
      const step = params.get("step");
      setWithdrawalId(id);
      setDraftRestoreError("");
      if (id) {
        setReviewDraft(null);
        setFlowStep("confirmation");
      } else if (step === "review") {
        try {
          const stored = window.sessionStorage.getItem(
            withdrawalDraftStorageKey,
          );
          if (!stored) throw new Error("No saved withdrawal review was found.");
          const draft: unknown = JSON.parse(stored);
          if (!isWithdrawalRequest(draft)) {
            throw new Error("The saved withdrawal review is invalid.");
          }
          setReviewDraft(draft);
          setFlowStep("review");
        } catch (error) {
          setReviewDraft(null);
          setFlowStep("details");
          setDraftRestoreError(
            error instanceof Error
              ? `Could not restore the withdrawal review: ${error.message}`
              : "Could not restore the withdrawal review. Please enter your details again.",
          );
          const url = new URL(window.location.href);
          url.searchParams.delete("step");
          window.history.replaceState(null, "", url);
        }
      } else {
        setReviewDraft(null);
        setFlowStep("details");
      }
      setUrlReady(true);
    }
    function handlePopState() {
      setUrlRevision((current) => current + 1);
      syncWithdrawalFromUrl();
    }
    syncWithdrawalFromUrl();
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  function updateWithdrawalUrl(
    id: string | null,
    step?: "review" | "confirmation",
    replace = false,
  ) {
    const url = new URL(window.location.href);
    if (id) {
      url.searchParams.set("withdrawalId", id);
    } else {
      url.searchParams.delete("withdrawalId");
    }
    if (step) url.searchParams.set("step", step);
    else url.searchParams.delete("step");
    if (replace) window.history.replaceState(null, "", url);
    else window.history.pushState(null, "", url);
    setWithdrawalId(id ?? "");
    setFlowStep(step ?? "details");
    setUrlReady(true);
  }

  function persistReviewDraft(request: WithdrawalRequest) {
    if (request.amountUsd < minimumWithdrawalUsd) {
      setDraftRestoreError(
        `The minimum withdrawal amount is $${minimumWithdrawalUsd.toLocaleString()}.`,
      );
      return;
    }
    window.sessionStorage.setItem(
      withdrawalDraftStorageKey,
      JSON.stringify(request),
    );
    setReviewDraft(request);
    setDraftRestoreError("");
    updateWithdrawalUrl(null, "review");
  }

  function clearWithdrawalDraft() {
    try {
      window.sessionStorage.removeItem(withdrawalDraftStorageKey);
    } catch {
      setDraftRestoreError(
        "The saved withdrawal details could not be cleared from this browser session.",
      );
    }
    setReviewDraft(null);
  }

  function returnToWithdrawalDetails() {
    clearWithdrawalDraft();
    updateWithdrawalUrl(null, undefined, true);
  }

  /* ------------------------------ Data refresh ------------------------------ */

  const refreshWithdrawalData = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: ["withdrawals"] });
    void queryClient.invalidateQueries({ queryKey: ["wallets"] });
    void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
  }, [queryClient]);

  const live = useWithdrawalEvents(refreshWithdrawalData);
  const availableBalanceUsd = Number(wallets.data?.balance);

  /* --------------------------- Submit flow --------------------------- */

  // 1. User clicks "Confirm" on the Review screen
  const submit = async (request: WithdrawalRequest): Promise<Withdrawal> => {
    if (request.amountUsd < minimumWithdrawalUsd) {
      throw new Error(
        `The minimum withdrawal amount is $${minimumWithdrawalUsd.toLocaleString()}.`,
      );
    }

    // Fetch the balance again so the fee modal never opens on stale data.
    setIsRefreshingBalance(true);
    try {
      const fresh = await wallets.refetch();
      const freshBalanceUsd = Number(fresh.data?.balance);
      if (fresh.isError || !Number.isFinite(freshBalanceUsd)) {
        throw new Error(
          "Could not refresh your balance. Please try again.",
        );
      }
      if (request.amountUsd > freshBalanceUsd) {
        throw new Error(
          `Your available balance is now $${freshBalanceUsd.toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}, which is less than the requested amount.`,
        );
      }
    } finally {
      setIsRefreshingBalance(false);
    }

    // Open the payment modal instead of submitting immediately
    setPendingRequest(request);
    setIsPaymentModalOpen(true);

    // Return a promise that waits for the modal confirmation
    return new Promise<Withdrawal>((resolve, reject) => {
      paymentResolverRef.current = resolve;
      paymentRejecterRef.current = reject;
    });
  };

  // 2. User clicks "I have paid" inside the Modal
  const confirmPayment = async () => {
    if (!pendingRequest) return;
    const request = pendingRequest;

    try {
      const withdrawal = await createWithdrawal.mutateAsync({
        asset: request.asset,
        amountUSD: request.amountUsd.toFixed(2),
        fullName: request.fullName,
        phoneNumber: request.phone,
        network: request.network as
          | "Bitcoin Native"
          | "Ethereum (ERC20)"
          | "TRON (TRC20)",
        destination: request.payoutAddress,
      });

      onSubmit?.(request);
      persistWithdrawal(withdrawal);

      // Resolve the promise so the form shows the success screen
      paymentResolverRef.current?.(withdrawal);
      setIsPaymentModalOpen(false);
      setPendingRequest(null);
    } catch (error) {
      // Reject so the form shows an error if the API fails
      paymentRejecterRef.current?.(error);
      setIsPaymentModalOpen(false);
      setPendingRequest(null);
    }
  };

  // 3. User clicks "Cancel" inside the Modal
  const cancelPayment = () => {
    if (createWithdrawal.isPending) return;
    paymentRejecterRef.current?.(new Error("Withdrawal cancelled by user."));
    setIsPaymentModalOpen(false);
    setPendingRequest(null);
  };

  const persistWithdrawal = (withdrawal: Withdrawal) => {
    clearWithdrawalDraft();
    queryClient.setQueryData(["withdrawals", withdrawal._id], withdrawal);
    updateWithdrawalUrl(withdrawal._id, "confirmation", true);
  };

  const clearWithdrawalUrl = () => {
    clearWithdrawalDraft();
    updateWithdrawalUrl(null, undefined, true);
  };

  /* -------------------------------- Render --------------------------------- */

  return (
    <main className="w-full">
      {wallets.error && (
        <p role="alert" className="mb-3 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
          Unable to load your shared USD balance: {wallets.error.message}
        </p>
      )}
      {withdrawalQuery.error && withdrawalId && (
        <div role="alert" className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
          <span>{withdrawalQuery.error.message}</span>
          <button type="button" onClick={clearWithdrawalUrl} className="font-semibold underline">
            Start a new withdrawal
          </button>
        </div>
      )}
      {draftRestoreError && (
        <p role="alert" className="mb-3 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
          {draftRestoreError}
        </p>
      )}

      {isRestoringWithdrawal ? (
        <LoadingIndicator label="Restoring your withdrawal request…" />
      ) : (
        <WithdrawalForm
          key={withdrawalId || `new-${urlRevision}`}
          isSubmitting={createWithdrawal.isPending || isRefreshingBalance}
          initialWithdrawal={withdrawalQuery.data}
          initialDraft={reviewDraft ?? undefined}
          initialStep={flowStep === "review" ? "review" : "details"}
          config={{
            ...initialWithdrawalConfig,
            fullName: user?.fullName ?? "",
            phone: user?.phoneNumber ?? "",
            ...config,
            availableBalanceUsd,
          }}
          onCancel={onCancel}
          onReset={clearWithdrawalUrl}
          onReview={persistReviewDraft}
          onBackFromReview={returnToWithdrawalDetails}
          onSubmit={submit}
          onSubmitted={persistWithdrawal}
        />
      )}

      {/* The Payment Modal */}
      <PaymentConfirmation
        isOpen={isPaymentModalOpen}
        selectedAsset={pendingRequest?.asset ?? "BTC"} // <-- Pass the selected asset here
        onConfirm={confirmPayment}
        onClose={cancelPayment}
        withdrawalAmountUsd={pendingRequest?.amountUsd ?? 0}
        isSubmitting={createWithdrawal.isPending}
      />

      <section className="mt-8 rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Withdrawal history</h2>
            <p className="mt-1 text-xs text-slate-500">Your latest withdrawal requests and their current status.</p>
          </div>
          <span role="status" className={`rounded-full px-3 py-1 text-xs font-medium ${live ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
            {live ? "Live updates connected" : "Reconnecting…"}
          </span>
        </div>

        {withdrawalHistory.isLoading ? (
          <p className="mt-5 text-sm text-slate-500">Loading withdrawal history…</p>
        ) : withdrawalHistory.error ? (
          <p role="alert" className="mt-5 text-sm text-rose-600">{withdrawalHistory.error.message}</p>
        ) : withdrawalHistory.data?.data.length ? (
          <div className="mt-5 divide-y divide-slate-100">
            {withdrawalHistory.data.data.map((withdrawal) => (
              <div key={withdrawal._id} className="flex flex-col gap-2 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-800">{withdrawal.asset} withdrawal</p>
                  <p className="mt-1 text-xs text-slate-500">{withdrawal.network} · {withdrawal.destination}</p>
                  <p className="mt-1 text-xs text-slate-400">{new Date(withdrawal.createdAt).toLocaleString()}</p>
                </div>
                <div className="flex items-center gap-3 sm:text-right">
                  <span className="text-sm font-semibold text-slate-800">
                    {withdrawal.amountUSD ? `$${Number(withdrawal.amountUSD).toFixed(2)} USD` : "USD amount unavailable"}
                  </span>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${withdrawal.status === "approved" ? "bg-emerald-50 text-emerald-700"
                    : withdrawal.status === "rejected" ? "bg-rose-50 text-rose-700"
                      : "bg-amber-50 text-amber-700"
                    }`}>
                    {withdrawal.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-5 rounded-lg bg-slate-50 p-4 text-sm text-slate-500">You have no withdrawal requests yet.</p>
        )}
      </section>
    </main>
  );
}