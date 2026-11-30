"use client";


import { useQuery } from "@tanstack/react-query";
import type { MarketTicker } from "./types";

async function fetchMarketTickers(): Promise<MarketTicker[]> {
  const res = await fetch("/api/v1/market-tickers");
  if (!res.ok) throw new Error("Market rates are temporarily unavailable.");
  return res.json();
}

export function useMarketTickers() {
  return useQuery({
    queryKey: ["market-tickers"],
    queryFn: fetchMarketTickers,
    refetchInterval: 30_000,
    staleTime: 15_000,
  });
}