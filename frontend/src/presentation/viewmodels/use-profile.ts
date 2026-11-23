"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AppError } from "@/domain/errors/app-error";
import type { UpdatePasswordInput, UpdateProfileInput } from "@/domain/entities/user";
import { container } from "@/infrastructure/container";
import { validateProfilePhoto } from "@/presentation/validation/profile";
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

  const updateProfilePhotoMutation = useMutation({
    mutationFn: (file: File) => {
      const validationError = validateProfilePhoto(file);
      if (validationError) {
        throw new AppError("validation", validationError);
      }
      return container.auth.updateProfilePhoto(file);
    },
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
    updateProfilePhoto: updateProfilePhotoMutation.mutateAsync,
    updatePassword: updatePasswordMutation.mutateAsync,
    isUpdatingProfile: updateProfileMutation.isPending,
    isUpdatingProfilePhoto: updateProfilePhotoMutation.isPending,
    isUpdatingPassword: updatePasswordMutation.isPending,
    profileError: updateProfileMutation.error,
    profilePhotoError: updateProfilePhotoMutation.error,
    passwordError: updatePasswordMutation.error,
    resetProfileState: updateProfileMutation.reset,
    resetProfilePhotoState: updateProfilePhotoMutation.reset,
    resetPasswordState: updatePasswordMutation.reset,
  };
}

