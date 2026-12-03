"use client";

import {
  BadgeCheck,
  LoaderCircle,
  UserMinus,
  UserPlus,
  UserRound,
} from "lucide-react";
import type { ExpertTrader } from "@/features/expert-traders/types";
import { cleanDisplayName } from "@/shared/utils/display";

export default function ExpertTraderCard({
  trader,
  isFollowing,
  isLoading,
  onFollow,
}: {
  trader: ExpertTrader;
  isFollowing: boolean;
  isLoading: boolean;
  onFollow: () => void;
}) {
  const name = cleanDisplayName(trader.name);
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-gradient-to-br from-white via-white to-blue-50/60 p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-950/5">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-20 h-44 w-44 rounded-full bg-blue-100/70 blur-3xl transition group-hover:bg-blue-200/70"
      />

      <div className="relative flex items-start gap-3">
        <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 text-sm font-bold text-white shadow-md shadow-blue-600/20">
          {initials || <UserRound size={22} />}
          <span className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full border-2 border-white bg-white text-blue-600">
            <BadgeCheck size={12} fill="currentColor" className="text-blue-600" />
          </span>
        </div>

        <div className="min-w-0 flex-1 pt-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="truncate text-sm font-bold tracking-tight text-slate-950">
              {name}
            </h2>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[10px] font-semibold ${
                trader.active
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-slate-100 text-slate-500"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  trader.active ? "bg-emerald-500" : "bg-slate-400"
                }`}
              />
              {trader.active ? "Active" : "Inactive"}
            </span>
          </div>
          <p className="mt-1 text-[11px] font-medium text-slate-500">
            Trader profile
          </p>
        </div>
      </div>

      <div className="relative mt-3">
        <span className="inline-flex max-w-full rounded-lg border border-blue-100 bg-blue-50/80 px-2.5 py-1.5 text-[11px] font-semibold text-blue-800">
          <span className="truncate">{trader.specialization}</span>
        </span>
      </div>

      <div className="relative mt-3 grid grid-cols-2 gap-2">
        <div className="rounded-lg border border-emerald-100 bg-emerald-50/70 p-2.5">
          <p className="text-[9px] font-bold uppercase tracking-wide text-emerald-700">Performance</p>
          <p className="mt-1 text-lg font-bold tabular-nums text-emerald-700">
            {trader.percentageChange == null ? "—" : `${trader.percentageChange > 0 ? "+" : ""}${trader.percentageChange}%`}
          </p>
        </div>
        <div className="rounded-lg border border-blue-100 bg-blue-50/70 p-2.5">
          <p className="text-[9px] font-bold uppercase tracking-wide text-blue-700">Followers</p>
          <p className="mt-1 text-lg font-bold tabular-nums text-slate-900">{trader.copiers.toLocaleString("en-US")}</p>
        </div>
        <div className="rounded-lg border border-slate-100 bg-white/80 p-2.5">
          <p className="text-[9px] font-bold uppercase tracking-wide text-slate-500">Win rate</p>
          <p className="mt-1 text-sm font-bold text-slate-900">{trader.winRate == null ? "—" : `${trader.winRate}%`}</p>
        </div>
        <div className="rounded-lg border border-slate-100 bg-white/80 p-2.5">
          <p className="text-[9px] font-bold uppercase tracking-wide text-slate-500">Risk level</p>
          <p className="mt-1 text-sm font-bold capitalize text-slate-900">{trader.risk ?? "—"}</p>
        </div>
      </div>
      {trader.tradeStyle && (
        <p className="relative mt-2 text-[10px] text-slate-500">Trading style: <span className="font-semibold text-slate-700">{trader.tradeStyle}</span></p>
      )}

      <div className="relative mt-3 flex-1 rounded-lg border border-slate-100 bg-white/75 p-3">
        <p className="mb-1 text-[9px] font-bold uppercase tracking-[0.16em] text-slate-400">
          About
        </p>
        <p className="line-clamp-3 text-xs leading-5 text-slate-600">
          {trader.description || "No profile description provided."}
        </p>
      </div>

      <div className="relative mt-3 border-t border-slate-200/80 pt-3">
        <button
          type="button"
          onClick={onFollow}
          disabled={isLoading}
          aria-busy={isLoading}
          className={`inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg px-3 text-[11px] font-bold transition disabled:opacity-60 ${
            isFollowing
              ? "border border-rose-200 bg-white text-rose-700 hover:bg-rose-50"
              : "bg-blue-600 text-white shadow-sm shadow-blue-600/20 hover:bg-blue-700"
          }`}
        >
          {isLoading ? (
            <LoaderCircle size={15} className="animate-spin" aria-hidden="true" />
          ) : isFollowing ? (
            <UserMinus size={15} aria-hidden="true" />
          ) : (
            <UserPlus size={15} aria-hidden="true" />
          )}
          {isLoading
            ? isFollowing
              ? "Unfollowing…"
              : "Following…"
            : isFollowing
              ? "Unfollow trader"
              : "Follow trader"}
        </button>
      </div>
    </article>
  );
}
