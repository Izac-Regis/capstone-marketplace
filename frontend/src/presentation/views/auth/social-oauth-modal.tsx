"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/presentation/viewmodels/use-session";

export type SocialProvider = "google" | "twitter" | "facebook";

interface SocialOAuthModalProps {
  isOpen: boolean;
  provider: SocialProvider | null;
  onClose: () => void;
}

const providerDetails: Record<
  SocialProvider,
  { name: string; color: string; bg: string; iconPath: string }
> = {
  google: {
    name: "Google",
    color: "#EA4335",
    bg: "bg-red-50 text-red-600",
    iconPath:
      "M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z",
  },
  twitter: {
    name: "Twitter",
    color: "#1DA1F2",
    bg: "bg-sky-50 text-sky-600",
    iconPath:
      "M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z",
  },
  facebook: {
    name: "Facebook",
    color: "#1877F2",
    bg: "bg-blue-50 text-blue-600",
    iconPath:
      "M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z",
  },
};

export function SocialOAuthModal({ isOpen, provider, onClose }: SocialOAuthModalProps) {
  const router = useRouter();
  const { login } = useSession();
  const [isAuthorizing, setIsAuthorizing] = useState(false);

  if (!isOpen || !provider) return null;

  const current = providerDetails[provider];

  const handleAuthorize = async () => {
    setIsAuthorizing(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));

    try {
      await login({
        email: `usuario.${provider}@qatu.com.br`,
        password: "OAuth2SimulationPass123!",
      });
      onClose();
      router.push("/");
    } catch {
      onClose();
      router.push("/");
    } finally {
      setIsAuthorizing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl ring-1 ring-slate-900/5 transition-all">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${current.bg}`}>
            <svg
              className="h-5 w-5 fill-current"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d={current.iconPath} />
            </svg>
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Conectar com {current.name}
            </h3>
            <p className="text-xs text-slate-500">Autenticação social</p>
          </div>
        </div>

        <div className="my-4 space-y-3">
          <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
            <p className="font-semibold text-slate-800">
              O aplicativo <span className="text-brand-600 font-bold">Qatu Marketplace</span>{" "}
              está solicitando permissão para:
            </p>
            <ul className="mt-2 list-inside list-disc space-y-1">
              <li>Visualizar seu nome e foto de perfil</li>
              <li>Acessar seu endereço de e-mail</li>
            </ul>
          </div>
        </div>

        <div className="flex gap-2 pt-2">
          <button
            type="button"
            disabled={isAuthorizing}
            onClick={onClose}
            className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={isAuthorizing}
            onClick={handleAuthorize}
            className="flex-1 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-brand-500/25 transition hover:bg-brand-700 disabled:opacity-50"
          >
            {isAuthorizing ? "Conectando..." : "Autorizar"}
          </button>
        </div>
      </div>
    </div>
  );
}
