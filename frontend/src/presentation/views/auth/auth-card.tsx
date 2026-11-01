"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useLoginForm } from "@/presentation/viewmodels/use-login-form";
import { useRegisterForm } from "@/presentation/viewmodels/use-register-form";
import {
  SocialOAuthModal,
  type SocialProvider,
} from "./social-oauth-modal";

interface AuthCardProps {
  initialTab?: "login" | "signup";
}

export function AuthCard({ initialTab = "login" }: AuthCardProps) {
  const [activeTab, setActiveTab] = useState<"login" | "signup">(initialTab);
  const [oauthModalOpen, setOauthModalOpen] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState<SocialProvider | null>(null);

  const loginVm = useLoginForm();
  const registerVm = useRegisterForm();

  const handleOpenOAuth = (provider: SocialProvider) => {
    setSelectedProvider(provider);
    setOauthModalOpen(true);
  };

  return (
    <>
      <div className="mx-auto w-full max-w-[420px] rounded-[32px] border border-slate-100 bg-white p-7 shadow-xl shadow-slate-200/50 sm:p-9 transition-all">
        <div className="flex justify-center">
          <div className="relative h-20 w-20 overflow-hidden rounded-2xl shadow-sm">
            <Image
              src="/images/logo-ns.png"
              alt="Logo"
              fill
              className="object-contain"
              priority
            />
          </div>
        </div>

        <div className="mt-7 flex items-center border-b border-slate-100">
          <button
            type="button"
            onClick={() => setActiveTab("login")}
            className={`relative flex-1 pb-3 text-center text-sm font-semibold transition-colors ${
              activeTab === "login" ? "text-slate-900" : "text-slate-400 hover:text-slate-600"
            }`}
          >
            Login
            {activeTab === "login" && (
              <span className="absolute bottom-0 left-0 right-0 h-[3px] rounded-full bg-[#3B66F5]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("signup")}
            className={`relative flex-1 pb-3 text-center text-sm font-semibold transition-colors ${
              activeTab === "signup" ? "text-slate-900" : "text-slate-400 hover:text-slate-600"
            }`}
          >
            Sign Up
            {activeTab === "signup" && (
              <span className="absolute bottom-0 left-0 right-0 h-[3px] rounded-full bg-[#3B66F5]" />
            )}
          </button>
        </div>

        {activeTab === "login" && (
          <div className="mt-6 animate-in fade-in duration-200">
            <div className="flex items-center justify-between border-b border-slate-50 pb-4">
              <div>
                <p className="text-xs font-medium text-slate-400">Hello again,</p>
                <h2 className="text-lg font-bold text-slate-800">
                  {loginVm.isChangingUser ? "Informe suas credenciais" : "Quinnbriar"}
                </h2>
                {!loginVm.isChangingUser && (
                  <button
                    type="button"
                    onClick={() => loginVm.setIsChangingUser(true)}
                    className="text-[11px] font-medium text-brand-600 hover:underline"
                  >
                    Entrar com outro e-mail
                  </button>
                )}
              </div>
              <div className="relative h-12 w-12 overflow-hidden rounded-full border-2 border-white bg-slate-100 shadow-sm ring-2 ring-slate-100">
                <Image
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"
                  alt="Avatar"
                  fill
                  className="object-cover"
                  unoptimized
                />
              </div>
            </div>

            {loginVm.errorMessage && (
              <div className="mt-3 rounded-xl bg-red-50 p-2.5 text-xs font-medium text-red-600">
                {loginVm.errorMessage}
              </div>
            )}

            <form onSubmit={loginVm.onSubmit} className="mt-4 space-y-4">
              {loginVm.isChangingUser && (
                <div>
                  <label
                    htmlFor="login-email"
                    className="block text-[11px] font-semibold text-slate-600 mb-1"
                  >
                    E-mail
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    placeholder="exemplo@email.com"
                    {...loginVm.form.register("email")}
                    className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800 placeholder-slate-400 shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                  />
                  {loginVm.form.formState.errors.email && (
                    <p className="mt-1 text-[11px] font-medium text-red-500">
                      {loginVm.form.formState.errors.email.message}
                    </p>
                  )}
                </div>
              )}

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-[11px] font-semibold text-slate-600 mb-1"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={loginVm.showPassword ? "text" : "password"}
                    placeholder="••••••"
                    {...loginVm.form.register("password")}
                    className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 pr-10 text-sm text-slate-800 placeholder-slate-400 shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                  />
                  <button
                    type="button"
                    onClick={loginVm.toggleShowPassword}
                    className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 hover:text-slate-600"
                    aria-label={loginVm.showPassword ? "Ocultar senha" : "Exibir senha"}
                  >
                    <svg
                      className="h-4 w-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      {loginVm.showPassword ? (
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18"
                        />
                      ) : (
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                        />
                      )}
                    </svg>
                  </button>
                </div>
                {loginVm.form.formState.errors.password && (
                  <p className="mt-1 text-[11px] font-medium text-red-500">
                    {loginVm.form.formState.errors.password.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={loginVm.isLoading}
                className="mt-2 flex h-12 w-full items-center justify-center rounded-2xl bg-[#3B66F5] text-sm font-semibold text-white shadow-lg shadow-blue-500/35 transition hover:bg-blue-600 hover:shadow-blue-500/50 active:scale-[0.99] disabled:opacity-60"
              >
                {loginVm.isLoading ? "Entrando..." : "Login"}
              </button>

              <div className="text-center">
                <Link
                  href="/forgot-password"
                  className="text-xs font-medium text-blue-500 transition hover:underline"
                >
                  Forgot Password?
                </Link>
              </div>
            </form>

            <div className="mt-6 flex items-center justify-center gap-4 border-t border-slate-50 pt-5">
              <button
                type="button"
                onClick={() => handleOpenOAuth("twitter")}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-500 transition hover:bg-sky-100 hover:scale-105 active:scale-95"
                title="Twitter"
              >
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                  <path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z" />
                </svg>
              </button>

              <button
                type="button"
                onClick={() => handleOpenOAuth("facebook")}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition hover:bg-blue-100 hover:scale-105 active:scale-95"
                title="Facebook"
              >
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                </svg>
              </button>

              <button
                type="button"
                onClick={() => handleOpenOAuth("google")}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-500 transition hover:bg-red-100 hover:scale-105 active:scale-95"
                title="Google"
              >
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                </svg>
              </button>
            </div>
          </div>
        )}

        {activeTab === "signup" && (
          <div className="mt-6 animate-in fade-in duration-200">
            <h3 className="text-center text-xs font-semibold uppercase tracking-wider text-slate-500">
              Manual Sign Up
            </h3>

            {registerVm.errorMessage && (
              <div className="mt-3 rounded-xl bg-red-50 p-2.5 text-xs font-medium text-red-600">
                {registerVm.errorMessage}
              </div>
            )}

            <form onSubmit={registerVm.onSubmit} className="mt-4 space-y-3.5">
              <div>
                <label
                  htmlFor="signup-name"
                  className="block text-[11px] font-semibold text-slate-600 mb-1"
                >
                  Username
                </label>
                <div className="relative">
                  <input
                    id="signup-name"
                    type="text"
                    placeholder="John Appleseed"
                    {...registerVm.form.register("name")}
                    className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 pr-10 text-sm text-slate-800 placeholder-slate-400 shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                  />
                  {registerVm.form.watch("name")?.length >= 2 && (
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3.5 pointer-events-none">
                      <span className="flex h-5 w-5 items-center justify-center rounded-md bg-rose-100 text-rose-500">
                        <svg
                          className="h-3 w-3"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={3}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      </span>
                    </div>
                  )}
                </div>
                {registerVm.form.formState.errors.name && (
                  <p className="mt-1 text-[11px] font-medium text-red-500">
                    {registerVm.form.formState.errors.name.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="signup-email"
                  className="block text-[11px] font-semibold text-slate-600 mb-1"
                >
                  Email
                </label>
                <div className="relative">
                  <input
                    id="signup-email"
                    type="email"
                    placeholder="john@exemplo.com"
                    {...registerVm.form.register("email")}
                    className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800 placeholder-slate-400 shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                  />
                </div>
                {registerVm.form.formState.errors.email && (
                  <p className="mt-1 text-[11px] font-medium text-red-500">
                    {registerVm.form.formState.errors.email.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="signup-password"
                  className="block text-[11px] font-semibold text-slate-600 mb-1"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="signup-password"
                    type={registerVm.showPassword ? "text" : "password"}
                    placeholder="••••••"
                    {...registerVm.form.register("password")}
                    className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 pr-10 text-sm text-slate-800 placeholder-slate-400 shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                  />
                  <button
                    type="button"
                    onClick={registerVm.toggleShowPassword}
                    className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 hover:text-slate-600"
                    aria-label={registerVm.showPassword ? "Ocultar senha" : "Exibir senha"}
                  >
                    <svg
                      className="h-4 w-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      {registerVm.showPassword ? (
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18"
                        />
                      ) : (
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                        />
                      )}
                    </svg>
                  </button>
                </div>
                {registerVm.form.formState.errors.password && (
                  <p className="mt-1 text-[11px] font-medium text-red-500">
                    {registerVm.form.formState.errors.password.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="signup-confirm-password"
                  className="block text-[11px] font-semibold text-slate-600 mb-1"
                >
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    id="signup-confirm-password"
                    type={registerVm.showConfirmPassword ? "text" : "password"}
                    placeholder="••••••"
                    {...registerVm.form.register("confirmPassword")}
                    className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 pr-10 text-sm text-slate-800 placeholder-slate-400 shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                  />
                  <button
                    type="button"
                    onClick={registerVm.toggleShowConfirmPassword}
                    className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 hover:text-slate-600"
                    aria-label={
                      registerVm.showConfirmPassword ? "Ocultar senha" : "Exibir senha"
                    }
                  >
                    <svg
                      className="h-4 w-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      {registerVm.showConfirmPassword ? (
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18"
                        />
                      ) : (
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                        />
                      )}
                    </svg>
                  </button>
                </div>
                {registerVm.form.formState.errors.confirmPassword && (
                  <p className="mt-1 text-[11px] font-medium text-red-500">
                    {registerVm.form.formState.errors.confirmPassword.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={registerVm.isLoading}
                className="mt-2 flex h-12 w-full items-center justify-center rounded-2xl bg-[#3B66F5] text-sm font-semibold text-white shadow-lg shadow-blue-500/35 transition hover:bg-blue-600 hover:shadow-blue-500/50 active:scale-[0.99] disabled:opacity-60"
              >
                {registerVm.isLoading ? "Cadastrando..." : "Sign Up"}
              </button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-xs font-medium text-slate-400">Connect with Social Media</p>
              <div className="mt-3 flex items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() => handleOpenOAuth("twitter")}
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-500 transition hover:bg-sky-100 hover:scale-105 active:scale-95"
                  title="Twitter"
                >
                  <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                    <path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z" />
                  </svg>
                </button>

                <button
                  type="button"
                  onClick={() => handleOpenOAuth("facebook")}
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition hover:bg-blue-100 hover:scale-105 active:scale-95"
                  title="Facebook"
                >
                  <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                  </svg>
                </button>

                <button
                  type="button"
                  onClick={() => handleOpenOAuth("google")}
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-500 transition hover:bg-red-100 hover:scale-105 active:scale-95"
                  title="Google"
                >
                  <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <SocialOAuthModal
        isOpen={oauthModalOpen}
        provider={selectedProvider}
        onClose={() => setOauthModalOpen(false)}
      />
    </>
  );
}
