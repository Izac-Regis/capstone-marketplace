"use client";

import { useQuery } from "@tanstack/react-query";
import { container } from "@/infrastructure/container";
import { useSession } from "./use-session";

export function useBuyerOrders(page = 0, size = 20) {
  const { user, isAuthenticated, isLoading: isSessionLoading } = useSession();

  const query = useQuery({
    queryKey: ["orders", "buyer", page, size],
    queryFn: () => container.orders.listBuyerOrders(page, size),
    enabled: Boolean(user && isAuthenticated),
  });

  return {
    user,
    isAuthenticated,
    isSessionLoading,
    orders: query.data?.content ?? [],
    pageData: query.data ?? null,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}

export function useBuyerOrderDetail(orderId: string) {
  const { user, isAuthenticated, isLoading: isSessionLoading } = useSession();

  const query = useQuery({
    queryKey: ["orders", "buyer", orderId],
    queryFn: () => container.orders.getBuyerOrder(orderId),
    enabled: Boolean(user && isAuthenticated && orderId),
  });

  return {
    user,
    isAuthenticated,
    isSessionLoading,
    order: query.data ?? null,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}
