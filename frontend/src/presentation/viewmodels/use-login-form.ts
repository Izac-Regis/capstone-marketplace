"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { getErrorMessage } from "@/presentation/lib/error-message";
import { loginSchema, type LoginFormValues } from "@/presentation/validation/auth";
import { useSession } from "./use-session";

export function useLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/";
  const { login, isLoggingIn } = useSession();

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [isChangingUser, setIsChangingUser] = useState(false);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "quinnbriar@exemplo.com",
      password: "",
    },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setErrorMessage(null);
    try {
      await login(values);
      router.push(redirect);
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    }
  });

  return {
    form,
    onSubmit,
    isLoading: isLoggingIn,
    errorMessage,
    showPassword,
    toggleShowPassword: () => setShowPassword((prev) => !prev),
    isChangingUser,
    setIsChangingUser,
  };
}

