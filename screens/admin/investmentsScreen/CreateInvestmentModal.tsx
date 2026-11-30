"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import { ChevronDown, Search, X } from "lucide-react";
import { useAdminUsers } from "@/features/users/hooks";
import type { AdminUser } from "@/features/users/types";
import { useInvestmentPlans } from "@/features/investment-plans/hooks";
import { useAdminCreateInvestment } from "@/features/investments/hooks";
import type { Asset } from "@/features/wallets/types";
import { cleanDisplayName } from "@/shared/utils/display";

const WALLET_ASSETS: Asset[] = ["BTC", "ETH", "USDT"];

const fieldClass =
  "mt-1 h-8 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-normal outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const usdFormat = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});
const assetAmountFormat = new Intl.NumberFormat("en-US", {
  maximumSignificantDigits: 8,
});
const coinGeckoPriceUrl =
  "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,tether&vs_currencies=usd";

type MarketPrices = Record<Asset, number>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readCoinPrice(data: unknown, coinId: string): number {
  if (!isRecord(data) || !isRecord(data[coinId])) {
    throw new Error(`The price for ${coinId} was not returned.`);
  }
  const usd = data[coinId].usd;
  if (typeof usd !== "number" || !Number.isFinite(usd) || usd <= 0) {
    throw new Error(`The USD price for ${coinId} is invalid.`);
  }
  return usd;
}

const userLabel = (user: AdminUser) => `${user.fullName} · ${user.email}`;

function useOutsideClose(
  ref: React.RefObject<HTMLElement | null>,
  onClose: () => void,
) {
  useEffect(() => {
    function onPointerDown(event: MouseEvent) {
      if (!ref.current?.contains(event.target as Node)) onClose();
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [ref, onClose]);
}

const listClass =
  "absolute z-10 mt-1 max-h-48 w-full overflow-y-auto rounded-lg border border-slate-200 bg-white py-1 shadow-lg";

/** Custom (non-native) single-choice dropdown. */
type Option = { value: string; label: string };

function Dropdown({
  label,
  value,
  options,
  onChange,
  placeholder,
  disabled = false,
}: {
  label: string;
  value: string;
  options: Option[];
  onChange: (value: string) => void;
  placeholder: string;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const labelId = useId();
  const listId = useId();
  useOutsideClose(rootRef, () => setOpen(false));

  const selected = options.find((option) => option.value === value);

  function openList() {
    const index = options.findIndex((option) => option.value === value);
    setActive(index >= 0 ? index : 0);
    setOpen(true);
  }

  function choose(option: Option) {
    onChange(option.value);
    setOpen(false);
  }

  useEffect(() => {
    if (open && options.length) {
      listRef.current?.children[active]?.scrollIntoView({ block: "nearest" });
    }
  }, [open, active, options.length]);

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!open) openList();
      else setActive((i) => Math.min(i + 1, options.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) openList();
      else setActive((i) => Math.max(i - 1, 0));
    } else if (event.key === "Enter" && open && options[active]) {
      event.preventDefault();
      choose(options[active]);
    } else if (event.key === "Escape" && open) {
      event.stopPropagation();
      setOpen(false);
    }
  }

  return (
    <div ref={rootRef} className="relative">
      <span id={labelId} className="text-xs font-semibold text-slate-700">
        {label}
      </span>
      <button
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-labelledby={labelId}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={onKeyDown}
        className={`${fieldClass} flex items-center justify-between gap-2 text-left disabled:cursor-not-allowed disabled:bg-slate-50`}
      >
        <span
          className={`truncate ${selected ? "text-slate-900" : "text-slate-400"}`}
        >
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          size={14}
          aria-hidden="true"
          className={`shrink-0 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <ul
          id={listId}
          ref={listRef}
          role="listbox"
          aria-labelledby={labelId}
          className={listClass}
        >
          {options.length === 0 ? (
            <li className="px-3 py-2 text-xs text-slate-500">
              Nothing to choose
            </li>
          ) : (
            options.map((option, index) => (
              <li
                key={option.value}
                role="option"
                aria-selected={option.value === value}
                onMouseDown={(event) => {
                  event.preventDefault();
                  choose(option);
                }}
                onMouseEnter={() => setActive(index)}
                className={`cursor-pointer px-3 py-2 text-xs ${
                  index === active ? "bg-blue-50" : ""
                } ${option.value === value ? "font-semibold text-blue-700" : "text-slate-800"}`}
              >
                {option.label}
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}

/** One field: type to search users, pick from the list. */
function UserSearchSelect({
  value,
  onChange,
}: {
  value: AdminUser | null;
  onChange: (user: AdminUser | null) => void;
}) {
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const listId = useId();
  useOutsideClose(rootRef, () => setOpen(false));

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(query.trim()), 300);
    return () => clearTimeout(timer);
  }, [query]);

  const users = useAdminUsers({
    page: 1,
    status: "active",
    // Once someone is selected the input shows their label, not a search term.
    search: value ? undefined : debounced || undefined,
  });
  const options = (users.data?.data ?? []).filter((u) => u.role === "user");

  useEffect(() => {
    if (open && options.length) {
      listRef.current?.children[activeIndex]?.scrollIntoView({
        block: "nearest",
      });
    }
  }, [open, activeIndex, options.length]);

  function select(user: AdminUser) {
    onChange(user);
    setQuery(userLabel(user));
    setOpen(false);
  }

  function clear() {
    onChange(null);
    setQuery("");
    setDebounced("");
    setOpen(true);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((i) => Math.min(i + 1, Math.max(options.length - 1, 0)));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (event.key === "Enter" && open && options[activeIndex]) {
      event.preventDefault();
      select(options[activeIndex]);
    } else if (event.key === "Escape" && open) {
      event.stopPropagation();
      setOpen(false);
    }
  }

  return (
    <div ref={rootRef} className="relative">
      <label className="text-xs font-semibold text-slate-700">
        User
        <div className="relative">
          <Search
            size={14}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 mt-0.5 -translate-y-1/2 text-slate-400"
          />
          <input
            role="combobox"
            aria-expanded={open}
            aria-controls={listId}
            aria-autocomplete="list"
            autoComplete="off"
            value={query}
            placeholder="Search by name or email"
            onFocus={() => setOpen(true)}
            onKeyDown={onKeyDown}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
              setOpen(true);
              // Editing the text drops the previous selection.
              if (value) onChange(null);
            }}
            className={`${fieldClass} pl-9 pr-9`}
          />
          {query && (
            <button
              type="button"
              aria-label="Clear user"
              onClick={clear}
              className="absolute right-2 top-1/2 mt-0.5 -translate-y-1/2 rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </label>

      {open && (
        <ul id={listId} ref={listRef} role="listbox" className={listClass}>
          {users.isPending ? (
            <li className="px-3 py-2 text-xs text-slate-500">Searching…</li>
          ) : users.error ? (
            <li className="px-3 py-2 text-xs text-rose-700">
              {users.error.message}
            </li>
          ) : options.length === 0 ? (
            <li className="px-3 py-2 text-xs text-slate-500">
              No matching active users
            </li>
          ) : (
            options.map((user, index) => (
              <li
                key={user._id}
                role="option"
                aria-selected={value?._id === user._id}
                onMouseDown={(event) => {
                  event.preventDefault();
                  select(user);
                }}
                onMouseEnter={() => setActiveIndex(index)}
                className={`cursor-pointer px-3 py-2 ${
                  index === activeIndex ? "bg-blue-50" : ""
                }`}
              >
                <span className="block text-sm font-medium text-slate-900">
                  {user.fullName}
                </span>
                <span className="block text-xs text-slate-500">
                  {user.email}
                </span>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}

export default function CreateInvestmentModal({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: (message: string) => void;
}) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [targetId, setTargetId] = useState("");
  const [asset, setAsset] = useState<Asset>("BTC");
  const [amount, setAmount] = useState("");
  const [marketPrices, setMarketPrices] = useState<MarketPrices | null>(null);
  const [priceError, setPriceError] = useState("");
  const [isLoadingPrices, setIsLoadingPrices] = useState(true);

  const plans = useInvestmentPlans(1);
  const create = useAdminCreateInvestment();

  useEffect(() => {
    const controller = new AbortController();
    async function loadMarketPrices() {
      try {
        const response = await fetch(coinGeckoPriceUrl, {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(`Price service returned HTTP ${response.status}.`);
        }
        const data: unknown = await response.json();
        setMarketPrices({
          BTC: readCoinPrice(data, "bitcoin"),
          ETH: readCoinPrice(data, "ethereum"),
          USDT: readCoinPrice(data, "tether"),
        });
        setPriceError("");
      } catch (error) {
        if (controller.signal.aborted) return;
        setPriceError(
          error instanceof Error
            ? error.message
            : "Current market prices could not be loaded.",
        );
      } finally {
        if (!controller.signal.aborted) setIsLoadingPrices(false);
      }
    }
    void loadMarketPrices();
    return () => controller.abort();
  }, []);

  const planOptions = (plans.data?.data ?? []).filter((plan) => plan.active);
  const selectedPlan = planOptions.find((plan) => plan._id === targetId);

  // Funding wallets are limited to BTC, ETH and USDT. Use the ones the plan
  // supports; if it lists none of them, allow all three.
  const planAssets = (selectedPlan?.assets ?? []).map((a) => a.toUpperCase());
  const supportedWallets = WALLET_ASSETS.filter((a) => planAssets.includes(a));
  const assetChoices = supportedWallets.length ? supportedWallets : WALLET_ASSETS;
  const assetValue: Asset = assetChoices.includes(asset)
    ? asset
    : assetChoices[0];
  const selectedAssetPrice = marketPrices?.[assetValue] ?? null;
  const minimumUsd = selectedPlan ? selectedPlan.minUsdCents / 100 : null;
  const maximumUsd = selectedPlan ? selectedPlan.maxUsdCents / 100 : null;
  const minimumAsset =
    minimumUsd !== null && selectedAssetPrice
      ? minimumUsd / selectedAssetPrice
      : null;
  const maximumAsset =
    maximumUsd !== null && selectedAssetPrice
      ? maximumUsd / selectedAssetPrice
      : null;
  const amountUsdEstimate =
    selectedAssetPrice && Number(amount) > 0
      ? Number(amount) * selectedAssetPrice
      : null;
  // Only ask for the asset when the plan leaves a real choice.
  const askAsset = Boolean(selectedPlan) && assetChoices.length > 1;

  const amountIsValid =
    /^\d{1,12}(?:\.\d{1,18})?$/.test(amount) && Number(amount) > 0;
  const canSubmit =
    Boolean(user) && Boolean(targetId) && amountIsValid && !create.isPending;

  // Escape closes the dialog (open dropdowns handle and swallow it first).
  useEffect(() => {
    function onKey(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape" && !create.isPending) onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [create.isPending, onClose]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit || !user) return;
    try {
      const record = await create.mutateAsync({
        userId: user._id,
        targetId,
        asset: assetValue,
        amount: amount.trim(),
      });
      onCreated(
        `Investment created in ${cleanDisplayName(record.targetName)} for ${record.amount} ${record.asset}.`,
      );
      onClose();
    } catch {
      // The API error is shown in the form.
    }
  }

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto overscroll-contain bg-slate-950/45 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !create.isPending) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-investment-title"
        className="my-auto max-h-[calc(100dvh-2rem)] w-full max-w-[18rem] overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl"
      >
        <div className="flex items-start justify-between border-b border-slate-100 px-3 py-2">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-blue-700">
              Investments
            </p>
            <h2
              id="create-investment-title"
              className="mt-1 text-base font-bold text-slate-950"
            >
              Create investment
            </h2>
            <p className="mt-1 text-[11px] leading-4 text-slate-500">
              Open an investment for a user. The amount is taken from that
              user’s wallet.
            </p>
          </div>
          <button
            type="button"
            aria-label="Close"
            disabled={create.isPending}
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={submit} className="grid gap-2 p-3">
          <UserSearchSelect value={user} onChange={setUser} />

          <Dropdown
            label="Investment plan"
            value={targetId}
            onChange={setTargetId}
            disabled={plans.isPending || planOptions.length === 0}
            placeholder={
              plans.isPending
                ? "Loading plans…"
                : planOptions.length
                  ? "Select a plan"
                  : "No active plans"
            }
            options={planOptions.map((plan) => ({
              value: plan._id,
              label: `${cleanDisplayName(plan.name)} · ${plan.durationDays} days`,
            }))}
          />
          {selectedPlan && (
            <div className="-mt-1 space-y-0.5 text-[10px] leading-4 text-slate-500">
              <p>
                Plan range:{" "}
                {usdFormat.format(selectedPlan.minUsdCents / 100)}–
                {usdFormat.format(selectedPlan.maxUsdCents / 100)} USD.
              </p>
              {selectedAssetPrice !== null &&
              minimumAsset !== null &&
              maximumAsset !== null ? (
                <p>
                  At {usdFormat.format(selectedAssetPrice)} per {assetValue}:{" "}
                  {assetAmountFormat.format(minimumAsset)}–
                  {assetAmountFormat.format(maximumAsset)} {assetValue}.
                </p>
              ) : (
                <p>
                  {isLoadingPrices
                    ? `Loading ${assetValue}/USD quote…`
                    : `The ${assetValue}/USD estimate is unavailable; the USD plan range still applies.`}
                </p>
              )}
              {selectedPlan.assets.length > 0 && (
                <p>Plan assets: {selectedPlan.assets.join(", ")}.</p>
              )}
            </div>
          )}
          {plans.error && (
            <p role="alert" className="text-xs text-rose-700">
              {plans.error.message}
            </p>
          )}

          <div
            className={
              askAsset
                ? "grid gap-3 sm:grid-cols-[minmax(110px,0.5fr)_minmax(0,1fr)]"
                : "grid gap-3"
            }
          >
            {askAsset && (
              <Dropdown
                label="Asset"
                value={assetValue}
                onChange={(value) => setAsset(value as Asset)}
                placeholder="Select asset"
                options={assetChoices.map((choice) => ({
                  value: choice,
                  label: choice,
                }))}
              />
            )}
            <label className="text-xs font-semibold text-slate-700">
              {selectedPlan ? `Amount in ${assetValue}` : "Amount"}
              <input
                required
                inputMode="decimal"
                maxLength={31}
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                placeholder="0.001"
                aria-invalid={amount !== "" && !amountIsValid}
                className={fieldClass}
              />
              <span className="mt-1 block text-[10px] font-normal leading-4 text-slate-500">
                {amountUsdEstimate !== null
                  ? `≈ ${usdFormat.format(amountUsdEstimate)} USD at the current ${assetValue} price.`
                  : priceError
                    ? `USD estimate unavailable: ${priceError}`
                    : "Enter an amount in the selected asset; its USD estimate will appear here."}
              </span>
            </label>
          </div>
          {selectedPlan && !askAsset && (
            <p className="-mt-1 text-[11px] text-slate-500">
              Taken from the user’s {assetValue} wallet, the only wallet this
              plan supports.
            </p>
          )}

          {create.error && (
            <p
              role="alert"
              className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700"
            >
              {create.error.message}
            </p>
          )}

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={onClose}
              disabled={create.isPending}
              className="h-9 rounded-lg border border-slate-200 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!canSubmit}
              className="h-9 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {create.isPending ? "Creating…" : "Create investment"}
            </button>
          </div>
        </form>
      </section>
    </div>,
    document.body,
  );
}