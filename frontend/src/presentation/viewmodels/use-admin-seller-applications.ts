"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { SellerApplicationStatus } from "@/domain/entities/seller-application";
import { container } from "@/infrastructure/container";
import { useSession } from "./use-session";

export const adminSellerApplicationsQueryKey = (
  status?: SellerApplicationStatus,
  page = 0,
  size = 20,
) => ["admin-seller-applications", status ?? "ALL", page, size] as const;

export interface AdminRejectInput {
  id: string;
  reason?: string;
}

export function useAdminSellerApplications(
  status?: SellerApplicationStatus,
  page = 0,
  size = 20,
) {
  const queryClient = useQueryClient();
  const { user, isAuthenticated, isLoading: isSessionLoading } = useSession();
  const isAdmin = isAuthenticated && user?.role === "ADMIN";

  const applicationsQuery = useQuery({
    queryKey: adminSellerApplicationsQueryKey(status, page, size),
    queryFn: () => container.adminSellerApplication.list({ status, page, size }),
    enabled: isAdmin,
  });

  const invalidateApplications = async () => {
    await queryClient.invalidateQueries({ queryKey: ["admin-seller-applications"] });
  };

  const approveMutation = useMutation({
    mutationFn: (id: string) => container.adminSellerApplication.approve(id),
    onSuccess: invalidateApplications,
  });

  const rejectMutation = useMutation({
    mutationFn: ({ id, reason }: AdminRejectInput) =>
      container.adminSellerApplication.reject(id, reason),
    onSuccess: invalidateApplications,
  });

  return {
    user,
    isAuthenticated,
    isAdmin,
    isSessionLoading,
    applications: applicationsQuery.data?.content ?? [],
    pageData: applicationsQuery.data ?? null,
    isLoading: applicationsQuery.isLoading,
    isError: applicationsQuery.isError,
    error: applicationsQuery.error,
    refetch: applicationsQuery.refetch,
    approve: approveMutation.mutateAsync,
    isApproving: approveMutation.isPending,
    approveError: approveMutation.error,
    reject: rejectMutation.mutateAsync,
    isRejecting: rejectMutation.isPending,
    rejectError: rejectMutation.error,
    mutationError: approveMutation.error ?? rejectMutation.error,
  };
}
