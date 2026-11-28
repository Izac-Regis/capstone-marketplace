"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useProfile } from "@/presentation/viewmodels/use-profile";
import { useSellerApplicationStatus } from "@/presentation/viewmodels/use-seller-application-status";
import { ProfileHeader } from "./components/profile-header";
import { AccountActionCard } from "./components/account-action-card";
import { EditProfileModal } from "./components/edit-profile-modal";
import { EditPasswordModal } from "./components/edit-password-modal";
import { AccountInfoModal } from "./components/account-info-modal";
import { BecomeSellerModal } from "./components/become-seller-modal";
import type {
  UpdatePasswordFormValues,
  UpdateProfileFormValues,
} from "@/presentation/validation/profile";
import { getErrorMessage } from "@/presentation/lib/error-message";

export function AccountHubView() {
  const router = useRouter();
  const {
    user,
    isLoading,
    isAuthenticated,
    updateProfile,
    updateProfilePhoto,
    updatePassword,
    isUpdatingProfile,
    isUpdatingProfilePhoto,
    isUpdatingPassword,
    profileError,
    profilePhotoError,
    passwordError,
    resetProfileState,
    resetProfilePhotoState,
    resetPasswordState,
  } = useProfile();

  const {
    application,
    isLoading: isApplicationLoading,
    error: applicationError,
    refetch: refetchApplication,
  } = useSellerApplicationStatus(
    isAuthenticated && Boolean(user) && user?.role !== "SELLER",
  );

  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [isEditPasswordOpen, setIsEditPasswordOpen] = useState(false);
  const [isBecomeSellerOpen, setIsBecomeSellerOpen] = useState(false);
  const [infoModal, setInfoModal] = useState<{
    isOpen: boolean;
    title: string;
    description: string;
  }>({
    isOpen: false,
    title: "",
    description: "",
  });
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="size-8 animate-spin rounded-full border-4 border-brand-600 border-t-transparent" />
          <p className="text-sm text-slate-500">Carregando informações da conta…</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs">
        <h2 className="text-xl font-bold text-slate-900">Acesso Restrito</h2>
        <p className="mt-2 text-sm text-slate-600">
          Você precisa estar conectado para acessar o painel de perfil.
        </p>
        <div className="mt-6">
          <Link
            href="/login"
            className="inline-flex h-10 items-center justify-center rounded-lg bg-brand-600 px-5 text-sm font-medium text-white hover:bg-brand-700"
          >
            Fazer login
          </Link>
        </div>
      </div>
    );
  }

  const handleUpdateProfile = async (values: UpdateProfileFormValues) => {
    try {
      await updateProfile(values);
      setIsEditProfileOpen(false);
      setSuccessNotice("Seus dados pessoais foram atualizados com sucesso!");
    } catch {
      // Erro é tratado e exposto pelo profileError
    }
  };

  const handleUpdatePhoto = async (file: File) => {
    resetProfilePhotoState();
    try {
      await updateProfilePhoto(file);
      setSuccessNotice("Foto de perfil atualizada com sucesso!");
    } catch {
      setSuccessNotice(null);
    }
  };

  const handleUpdatePassword = async (values: UpdatePasswordFormValues) => {
    try {
      await updatePassword({ password: values.password });
      setIsEditPasswordOpen(false);
      setSuccessNotice("Sua senha foi alterada com sucesso!");
    } catch {
      // Erro é tratado e exposto pelo passwordError
    }
  };

  const openInfo = (title: string, description: string) => {
    setInfoModal({ isOpen: true, title, description });
  };

  const handleBecomeSellerSuccess = (storeName: string, isApproved: boolean) => {
    setIsBecomeSellerOpen(false);
    if (isApproved) {
      setSuccessNotice(
        `Parabéns! Sua loja "${storeName}" foi criada com sucesso. Agora você pode cadastrar seus produtos.`,
      );
      router.push("/seller/products");
    } else {
      setSuccessNotice(
        `Solicitação enviada! Sua loja "${storeName}" está em análise. Acompanhe sua solicitação aqui; a aprovação pode levar algum tempo.`,
      );
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8 pb-12">
      {successNotice ? (
        <div className="flex items-center justify-between rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-800 animate-fadeIn">
          <div className="flex items-center gap-2">
            <svg className="size-5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <span>{successNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setSuccessNotice(null)}
            className="text-emerald-700 hover:text-emerald-900 text-xs font-semibold"
          >
            Fechar
          </button>
        </div>
      ) : null}

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <ProfileHeader
          user={user}
          onEditProfile={() => {
            resetProfileState();
            setIsEditProfileOpen(true);
          }}
          onUpdatePhoto={handleUpdatePhoto}
          onLogout={() => router.push("/login")}
          isUpdatingPhoto={isUpdatingProfilePhoto}
          photoError={profilePhotoError ? getErrorMessage(profilePhotoError) : null}
        />
      </section>

      <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-4">
        <Link
          href="/orders"
          className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 sm:p-4 shadow-xs transition hover:border-brand-500 hover:shadow-sm"
        >
          <div className="shrink-0 rounded-lg bg-brand-50 p-2 text-brand-600">
            <svg className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
          </div>
          <div className="min-w-0">
            <div className="text-xs text-slate-500">Histórico</div>
            <div className="text-sm font-semibold text-slate-900 truncate">Meus Pedidos</div>
          </div>
        </Link>

        <Link
          href="/favorites"
          className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 sm:p-4 shadow-xs transition hover:border-brand-500 hover:shadow-sm"
        >
          <div className="shrink-0 rounded-lg bg-rose-50 p-2 text-rose-600">
            <svg className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </div>
          <div className="min-w-0">
            <div className="text-xs text-slate-500">Salvos</div>
            <div className="text-sm font-semibold text-slate-900 truncate">Favoritos</div>
          </div>
        </Link>

        <Link
          href="/cart"
          className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 sm:p-4 shadow-xs transition hover:border-brand-500 hover:shadow-sm"
        >
          <div className="shrink-0 rounded-lg bg-amber-50 p-2 text-amber-600">
            <svg className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <div className="min-w-0">
            <div className="text-xs text-slate-500">Em espera</div>
            <div className="text-sm font-semibold text-slate-900 truncate">Carrinho</div>
          </div>
        </Link>

        {user.role === "SELLER" ? (
          <>
            <Link
              href="/seller/products"
              className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 sm:p-4 shadow-xs transition hover:border-purple-500 hover:shadow-sm"
            >
              <div className="shrink-0 rounded-lg bg-purple-50 p-2 text-purple-600">
                <svg className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <div className="min-w-0">
                <div className="text-xs text-slate-500">Gestão</div>
                <div className="text-sm font-semibold text-slate-900 truncate">Meus Produtos</div>
              </div>
            </Link>
            <Link
              href="/seller/orders"
              className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 sm:p-4 shadow-xs transition hover:border-indigo-500 hover:shadow-sm"
            >
              <div className="shrink-0 rounded-lg bg-indigo-50 p-2 text-indigo-600">
                <svg className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <div className="min-w-0">
                <div className="text-xs text-slate-500">Vendas</div>
                <div className="text-sm font-semibold text-slate-900 truncate">Pedidos Recebidos</div>
              </div>
            </Link>
          </>
        ) : (
          <button
            type="button"
            onClick={() => {
              if (application?.status !== "PENDING") setIsBecomeSellerOpen(true);
            }}
            disabled={application?.status === "PENDING"}
            className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 sm:p-4 shadow-xs text-left transition hover:border-emerald-500 hover:shadow-sm disabled:cursor-not-allowed disabled:opacity-70"
          >
            <div className="shrink-0 rounded-lg bg-emerald-50 p-2 text-emerald-600">
              <svg className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
            </div>
            <div className="min-w-0">
              <div className="text-xs text-slate-500">Oportunidade</div>
              <div className="text-sm font-semibold text-slate-900 truncate">
                {application?.status === "PENDING" ? "Em análise" : "Quero Vender"}
              </div>
            </div>
          </button>
        )}
      </div>

      {user.role !== "SELLER" ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="mb-4 flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Minha solicitação de vendedor</h2>
              <p className="text-xs text-slate-500">
                Acompanhe a análise da sua loja sem precisar sair da conta.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void refetchApplication()}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-brand-500 hover:text-brand-700"
            >
              Atualizar
            </button>
          </div>

          {isApplicationLoading ? (
            <p className="text-sm text-slate-500">Carregando sua solicitação…</p>
          ) : applicationError ? (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
              {applicationError}
            </div>
          ) : application ? (
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs text-slate-500">Loja solicitada</p>
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {application.storeName}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                    application.status === "PENDING"
                      ? "bg-amber-50 text-amber-700"
                      : application.status === "APPROVED"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-red-50 text-red-700"
                  }`}
                >
                  {application.status === "PENDING"
                    ? "Em análise"
                    : application.status === "APPROVED"
                      ? "Aprovada"
                      : "Rejeitada"}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Enviada em {new Date(application.createdAt).toLocaleDateString("pt-BR")}
              </p>
              {application.status === "PENDING" ? (
                <p className="text-sm text-slate-600">
                  Sua solicitação está na fila de análise. Volte aqui para ver o resultado; não é
                  necessário enviar outra.
                </p>
              ) : null}
              {application.status === "REJECTED" ? (
                <div className="space-y-3">
                  <p className="text-sm text-slate-600">
                    {application.rejectionReason
                      ? `Motivo: ${application.rejectionReason}`
                      : "Sua solicitação foi rejeitada. Você pode enviar uma nova."}
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsBecomeSellerOpen(true)}
                    className="inline-flex h-9 items-center justify-center rounded-lg bg-brand-600 px-4 text-xs font-semibold text-white transition hover:bg-brand-700"
                  >
                    Quero vender novamente
                  </button>
                </div>
              ) : null}
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
              <p className="text-sm text-slate-600">
                Você ainda não enviou uma solicitação para abrir sua loja.
              </p>
              <button
                type="button"
                onClick={() => setIsBecomeSellerOpen(true)}
                className="inline-flex h-9 items-center justify-center rounded-lg bg-brand-600 px-4 text-xs font-semibold text-white transition hover:bg-brand-700"
              >
                Quero Vender
              </button>
            </div>
          )}
        </section>
      ) : null}

      <section>
        <div className="mb-4">
          <h2 className="text-lg font-bold text-slate-900">Configurações da Conta</h2>
          <p className="text-xs text-slate-500">Gerencie suas informações pessoais, segurança e preferências</p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <AccountActionCard
            icon={
              <svg className="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
              </svg>
            }
            title="Informações do seu perfil"
            description="Dados pessoais e da conta."
            onClick={() => {
              resetProfileState();
              setIsEditProfileOpen(true);
            }}
          />

          <AccountActionCard
            icon={
              <svg className="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            }
            title="Segurança"
            description="Você configurou a segurança da sua conta."
            badge={
              <span className="flex size-5 items-center justify-center rounded-full bg-emerald-500 text-white" title="Conta protegida">
                <svg className="size-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </span>
            }
            onClick={() => {
              resetPasswordState();
              setIsEditPasswordOpen(true);
            }}
          />

          <AccountActionCard
            icon={
              <svg className="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            }
            title="Colaboradores"
            description="Pessoas que operam com a sua conta."
            onClick={() => openInfo("Colaboradores", "Gerencie operadores autorizados, permissões e registros de auditoria.")}
          />

          <AccountActionCard
            icon={
              <svg className="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
              </svg>
            }
            title="Benefícios NordeShopping"
            description="Assinatura com benefícios em frete, compras e vantagens."
            onClick={() => openInfo("Benefícios NordeShopping", "Aproveite frete grátis em produtos elegíveis, promoções antecipadas e cupons mensais.")}
          />

          <AccountActionCard
            icon={
              <svg className="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
              </svg>
            }
            title="Cartões"
            description="Cartões salvos na sua conta."
            onClick={() => openInfo("Cartões Salvos", "Cadastre ou remova cartões de crédito e débito com tokenização segura.")}
          />

          <AccountActionCard
            icon={
              <svg className="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            }
            title="Endereços"
            description="Endereços salvos na sua conta."
            onClick={() => openInfo("Endereços de Entrega", "Gerencie seus endereços para agilizar o cálculo de frete e a entrega dos seus pedidos.")}
          />

          <AccountActionCard
            icon={
              <svg className="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            }
            title="Privacidade"
            description="Preferências e controle do uso dos seus dados."
            onClick={() => openInfo("Privacidade e LGPD", "Controle o compartilhamento de cookies analíticos e exporte seus dados cadastrais.")}
          />

          <AccountActionCard
            icon={
              <svg className="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            }
            title="Comunicações"
            description="Escolha que tipo de informação você quer receber."
            onClick={() => openInfo("Canais de Comunicação", "Configure avisos por e-mail, SMS e notificações sobre o status de pedidos e ofertas.")}
          />
        </div>
      </section>

      <EditProfileModal
        isOpen={isEditProfileOpen}
        onClose={() => setIsEditProfileOpen(false)}
        user={user}
        onSubmit={handleUpdateProfile}
        isLoading={isUpdatingProfile}
        errorMessage={profileError ? getErrorMessage(profileError) : null}
      />

      <EditPasswordModal
        isOpen={isEditPasswordOpen}
        onClose={() => setIsEditPasswordOpen(false)}
        onSubmit={handleUpdatePassword}
        isLoading={isUpdatingPassword}
        errorMessage={passwordError ? getErrorMessage(passwordError) : null}
      />

      <AccountInfoModal
        isOpen={infoModal.isOpen}
        onClose={() => setInfoModal((prev) => ({ ...prev, isOpen: false }))}
        title={infoModal.title}
        description={infoModal.description}
      />

      <BecomeSellerModal
        isOpen={isBecomeSellerOpen}
        onClose={() => setIsBecomeSellerOpen(false)}
        onSuccess={handleBecomeSellerSuccess}
      />
    </div>
  );
}

