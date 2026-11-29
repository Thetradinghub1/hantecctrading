"use client";

import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useWithdrawalEvents } from "@/lib/useWithdrawalEvents";
import WithdrawalForm from "./WithdrawalForm";
import { initialWithdrawalConfig } from "./withdrawalConfig";
import type { WithdrawalConfig, WithdrawalRequest } from "./withdrawalTypes";
import { useCreateWithdrawal, useWithdrawals } from "@/features/withdrawals/hooks";
import { useWallets } from "@/features/wallets/hooks";
import { useAuthStore } from "@/features/auth/store";

type Props = {
  config?: Partial<WithdrawalConfig>;
  onCancel?: () => void;
  onSubmit?: (request: WithdrawalRequest) => void;
};

export default function WithdrawalScreen({
  config,
  onCancel,
  onSubmit,
}: Props) {
  const queryClient = useQueryClient();
  const createWithdrawal = useCreateWithdrawal();
  const wallets = useWallets();
  const withdrawalHistory = useWithdrawals({ page: 1 });
  const user = useAuthStore((state) => state.user);

  const refreshWithdrawalData = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: ["withdrawals"] });
    void queryClient.invalidateQueries({ queryKey: ["wallets"] });
    void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
  }, [queryClient]);

  const live = useWithdrawalEvents(refreshWithdrawalData);
  const balancesUsd = Object.fromEntries(
    (wallets.data ?? []).map((wallet) => [
      wallet.asset,
      Number(wallet.availableUsdDemo),
    ]),
  );
  const availableBalanceUsd = Number(balancesUsd.BTC ?? 0);
  const submit = async (request: WithdrawalRequest) => {
    const withdrawal = await createWithdrawal.mutateAsync({
      asset: request.asset,
      amountUSD: request.amountUsd.toFixed(2),
      fullName: request.fullName,
      phoneNumber: request.phone,
      network: request.network as
        "Bitcoin Native" | "Ethereum (ERC20)" | "TRON (TRC20)",
      destination: request.payoutAddress,
    });
    onSubmit?.(request);
    return withdrawal;
  };
  return (
    <main className="w-full">
      {wallets.error && (
        <p
          role="alert"
          className="mb-3 rounded-lg bg-rose-50 p-3 text-sm text-rose-700"
        >
          Unable to load your wallet balances: {wallets.error.message}
        </p>
      )}
      <WithdrawalForm
        isSubmitting={createWithdrawal.isPending}
        config={{
          ...initialWithdrawalConfig,
          fullName: user?.fullName ?? "",
          phone: user?.phoneNumber ?? "",
          ...config,
          availableBalanceUsd,
          balancesUsd,
        }}
        onCancel={onCancel}
        onSubmit={submit}
      />

      <section className="mt-8 rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Withdrawal history
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Your latest withdrawal requests and their current status.
            </p>
          </div>
          <span
            role="status"
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              live
                ? "bg-emerald-50 text-emerald-700"
                : "bg-amber-50 text-amber-700"
            }`}
          >
            {live ? "Live updates connected" : "Reconnecting…"}
          </span>
        </div>

        {withdrawalHistory.isLoading ? (
          <p className="mt-5 text-sm text-slate-500">
            Loading withdrawal history…
          </p>
        ) : withdrawalHistory.error ? (
          <p role="alert" className="mt-5 text-sm text-rose-600">
            {withdrawalHistory.error.message}
          </p>
        ) : withdrawalHistory.data?.data.length ? (
          <div className="mt-5 divide-y divide-slate-100">
            {withdrawalHistory.data.data.map((withdrawal) => (
              <div
                key={withdrawal._id}
                className="flex flex-col gap-2 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    {withdrawal.asset} withdrawal
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {withdrawal.network} · {withdrawal.destination}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    {new Date(withdrawal.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="flex items-center gap-3 sm:text-right">
                  <span className="text-sm font-semibold text-slate-800">
                    {withdrawal.amountUSD
                      ? `$${Number(withdrawal.amountUSD).toFixed(2)}`
                      : `${withdrawal.amount} ${withdrawal.asset}`}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${
                      withdrawal.status === "completed"
                        ? "bg-emerald-50 text-emerald-700"
                        : withdrawal.status === "rejected"
                          ? "bg-rose-50 text-rose-700"
                          : withdrawal.status === "approved"
                            ? "bg-blue-50 text-blue-700"
                            : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {withdrawal.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-5 rounded-lg bg-slate-50 p-4 text-sm text-slate-500">
            You have no withdrawal requests yet.
          </p>
        )}
      </section>
    </main>
  );
}
