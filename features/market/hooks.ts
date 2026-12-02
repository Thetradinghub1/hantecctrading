"use client";


import { useQuery } from "@tanstack/react-query";
import type { MarketTicker } from "./types";

async function fetchMarketTickers(): Promise<MarketTicker[]> {
  const res = await fetch("/api/v1/market-rates");
  if (!res.ok) throw new Error("Market rates are temporarily unavailable.");
  return res.json();
}

export function useMarketTickers() {
  return useQuery({
    queryKey: ["category-market-prices"],
    queryFn: fetchMarketTickers,
    refetchInterval: 10_000,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,

  });
}