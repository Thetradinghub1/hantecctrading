"use client";

import { useMemo, useState } from "react";
import { Search, UserRoundSearch, Users } from "lucide-react";
import {
  useExpertTraders,
  useFollowingExperts,
  useFollowExpert,
  useUnfollowExpert,
} from "@/features/expert-traders/hooks";
import type { ExpertTrader } from "@/features/expert-traders/types";
import ExpertTraderCard from "./ExpertTraderCard";
import LoadingIndicator from "@/shared/ui/LoadingIndicator";

export default function ExpertTradersScreen() {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const traders = useExpertTraders(page);
  const following = useFollowingExperts(page);
  const follow = useFollowExpert();
  const unfollow = useUnfollowExpert();
  const followedIds = new Set(
    (following.data?.data ?? []).map((item) => item.traderId),
  );
  const filtered: ExpertTrader[] = useMemo(
    () =>
      (traders.data?.data ?? []).filter((trader) =>
        `${trader.name} ${trader.specialization} ${trader.description}`
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
      ),
    [traders.data, query],
  );

  return (
    <main className="mx-auto w-full space-y-6">
      <header>
        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-blue-600">
          Trading community
        </p>
        <h1 className="mt-2 text-2xl font-semibold text-slate-900">
          Expert Traders
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Browse active trader profiles and follow the ones you want to track.
        </p>
      </header>
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <p className="flex items-center gap-2 text-sm text-slate-700">
          <Users size={16} />
          {traders.data?.pagination.total ?? 0} active profiles
        </p>
        <label className="relative w-full sm:w-80">
          <span className="sr-only">Search experts</span>
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search name or specialization"
            className="h-10 w-full rounded-lg border border-slate-200 pl-9 pr-3 text-sm"
          />
        </label>
      </section>
      {traders.isPending && (
        <LoadingIndicator label="Loading trader profiles…" />
      )}
      {(traders.error || following.error) && (
        <p
          role="alert"
          className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700"
        >
          {(traders.error ?? following.error)?.message}
        </p>
      )}
      {(follow.error || unfollow.error) && (
        <p
          role="alert"
          className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700"
        >
          {(follow.error ?? unfollow.error)?.message}
        </p>
      )}
      <section
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3"
        aria-label="Expert traders"
      >
        {filtered.map((trader) => {
          const isFollowing = followedIds.has(trader._id);
          const isLoading =
            (follow.isPending && follow.variables === trader._id) ||
            (unfollow.isPending && unfollow.variables === trader._id);
          return (
            <ExpertTraderCard
              key={trader._id}
              trader={trader}
              isFollowing={isFollowing}
              isLoading={isLoading}
              onFollow={() =>
                isFollowing
                  ? unfollow.mutate(trader._id)
                  : follow.mutate(trader._id)
              }
            />
          );
        })}
      </section>
      {traders.data?.pagination && (
        <footer className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-xs text-slate-500">
            Page {traders.data.pagination.page} of{" "}
            {traders.data.pagination.totalPages}
          </p>
          <div className="flex gap-2">
            <button
              disabled={!traders.data.pagination.hasPreviousPage}
              onClick={() => setPage((current) => current - 1)}
              className="h-8 rounded-lg border border-slate-200 px-3 text-xs disabled:opacity-40"
            >
              Previous
            </button>
            <button
              disabled={!traders.data.pagination.hasNextPage}
              onClick={() => setPage((current) => current + 1)}
              className="h-8 rounded-lg border border-slate-200 px-3 text-xs disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </footer>
      )}
      {!traders.isPending && filtered.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-200 bg-white px-5 py-14 text-center">
          <UserRoundSearch size={24} className="mx-auto text-slate-400" />
          <p className="mt-3 text-sm font-semibold text-slate-900">
            No trader profiles found
          </p>
        </div>
      )}
      <p className="text-xs text-slate-500">
        Trader profiles and performance details reflect fields provided by the
        simulation API.
      </p>
    </main>
  );
}
