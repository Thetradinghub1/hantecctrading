  "use client";

  import { useState } from "react";
  import {
    useAdminDepositAddresses,
    useUpdateDepositAddress,
  } from "@/features/deposits/hooks";
  import LoadingIndicator from "@/shared/ui/LoadingIndicator";

  export default function DepositAddressesScreen() {
    const addresses = useAdminDepositAddresses();
    const update = useUpdateDepositAddress();
    const [labels, setLabels] = useState<Record<string, string>>({});
    console.log(addresses.data, "wdnkwndwjdjwn")
    
    async function save(
      asset: string,
      active: boolean,
      currentLabel: string | null,
    ) {
      try {
        await update.mutateAsync({
          asset,
          active,
          label: labels[asset] ?? currentLabel ?? "",
        });
      } catch {
        /* Mutation error is displayed below. */
      }
    }
    return (
      <main className="mx-auto max-w-4xl space-y-6">
        <header>
          <h1 className="text-2xl font-bold text-slate-950">Deposit addresses</h1>
          <p className="mt-1 text-sm text-slate-500">
            Configure the deposit address displayed to users for each asset.
          </p>
        </header>
        {addresses.error && (
          <p role="alert" className="text-sm text-rose-700">
            {addresses.error.message}
          </p>
        )}
        {update.error && (
          <p role="alert" className="text-sm text-rose-700">
            {update.error.message}
          </p>
        )}
        {addresses.isPending && (
          <LoadingIndicator label="Loading deposit address settings…" />
        )}
        <section className="space-y-3">
          {(addresses.data ?? []).map((entry) => (
            <article
              key={entry.asset}
              className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-[100px_1fr_auto] sm:items-center"
            >
              <div>
                <p className="font-semibold text-slate-900">{entry.asset}</p>
                <p className="mt-1 text-[11px] text-slate-500">{entry.network}</p>
              </div>
              <label className="text-xs font-medium text-slate-700">
                Deposit address
                <input
                  value={labels[entry.asset] ?? entry.label ?? ""}
                  onChange={(event) =>
                    setLabels((current) => ({
                      ...current,
                      [entry.asset]: event.target.value,
                    }))
                  }
                  required
                  maxLength={90}
                  className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 font-mono"
                  placeholder={`Enter ${entry.asset} wallet address`}
                />
              </label>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 text-xs text-slate-600">
                  <input
                    type="checkbox"
                    checked={!!entry.label}
                    onChange={(event) =>
                      void save(
                        entry.asset,
                        event.target.checked,
                        labels[entry.asset] ?? entry.label,
                      )
                    }
                  />
                  Active
                </label>
                <button
                  onClick={() =>
                    void save(
                      entry.asset,
                      !!entry.label,
                      labels[entry.asset] ?? entry.label,
                    )
                  }
                  disabled={update.isPending}
                  className="h-9 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white disabled:opacity-50"
                >
                  Save
                </button>
              </div>
            </article>
          ))}
        </section>
        {update.isSuccess && (
          <p role="status" className="text-sm text-emerald-700">
            Address settings saved.
          </p>
        )}
      </main>
    );
}