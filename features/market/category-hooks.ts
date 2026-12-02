"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/shared/api/axios";
import type { CategoryMarketPrice, MarketCategory } from "./category-types";

export const categoryMarketPriceKey = ["category-market-prices"] as const;

export function useCategoryMarketPrices() {
  return useQuery({
    queryKey: categoryMarketPriceKey,
    queryFn: async () => {
      const response = await api.get<{ ticker: CategoryMarketPrice[] }>(
        "/api/v1/market-tickers",
      );
      return response.data.ticker ?? [];
    },
    refetchInterval: 15_000,
    staleTime: 5_000,
  });
}

export function useUpdateCategoryMarketPrice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ category, price }: { category: MarketCategory; price: number }) => {
      const response = await api.patch<CategoryMarketPrice>(
        `/api/v1/market-tickers/${encodeURIComponent(category)}`,
        { price },
      );
      return response.data;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: categoryMarketPriceKey });
    },
  });
}
