"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { UpdatePasswordInput, UpdateProfileInput } from "@/domain/entities/user";
import { container } from "@/infrastructure/container";
import { sessionQueryKey, useSession } from "./use-session";

export function useProfile() {
  const queryClient = useQueryClient();
  const { user, isAuthenticated, isLoading } = useSession();

  const updateProfileMutation = useMutation({
    mutationFn: (input: UpdateProfileInput) => container.auth.updateProfile(input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: sessionQueryKey });
    },
  });

  const updatePasswordMutation = useMutation({
    mutationFn: (input: UpdatePasswordInput) => container.auth.updatePassword(input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: sessionQueryKey });
    },
  });

  return {
    user,
    isAuthenticated,
    isLoading,
    updateProfile: updateProfileMutation.mutateAsync,
    updatePassword: updatePasswordMutation.mutateAsync,
    isUpdatingProfile: updateProfileMutation.isPending,
    isUpdatingPassword: updatePasswordMutation.isPending,
    profileError: updateProfileMutation.error,
    passwordError: updatePasswordMutation.error,
    resetProfileState: updateProfileMutation.reset,
    resetPasswordState: updatePasswordMutation.reset,
  };
}

