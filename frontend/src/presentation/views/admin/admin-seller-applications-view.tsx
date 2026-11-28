"use client";

import Link from "next/link";
import { useState } from "react";
import type { SellerApplicationStatus } from "@/domain/entities/seller-application";
import { Button } from "@/presentation/components/ui/button";
import { Card, CardContent } from "@/presentation/components/ui/card";
import { getErrorMessage } from "@/presentation/lib/error-message";
import { useAdminSellerApplications } from "@/presentation/viewmodels/use-admin-seller-applications";

type StatusFilter = SellerApplicationStatus | "";

export interface RejectApplicationFormProps {
  storeName: string;
  reason: string;
  disabled: boolean;
  onChange: (reason: string) => void;
  onConfirm: () => void;
}

export function RejectApplicationForm({
  storeName,
  reason,
  disabled,
  onChange,
  onConfirm,
}: RejectApplicationFormProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <input
        aria-label={`Motivo da rejeição: ${storeName}`}
        className="h-9 w-56 rounded-lg border border-slate-300 px-2 text-sm"
        maxLength={500}
        placeholder="Motivo (opcional)"
        value={reason}
        onChange={(event) => onChange(event.target.value)}
      />
      <Button size="sm" variant="danger" disabled={disabled} onClick={onConfirm}>
        Confirmar rejeição
      </Button>
    </div>
  );
}

export function AdminSellerApplicationsView() {
  const [status, setStatus] = useState<StatusFilter>("PENDING");
  const [page, setPage] = useState(0);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const {
    user,
    isAuthenticated,
    isAdmin,
    isSessionLoading,
    applications,
    pageData,
    isLoading,
    isError,
    error,
    refetch,
    approve,
    isApproving,
    reject,
    isRejecting,
    mutationError,
  } = useAdminSellerApplications(status || undefined, page, 20);

  if (isSessionLoading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <p className="text-sm text-slate-500">Carregando sessão…</p>
      </div>
    );
  }

  if (!user || !isAuthenticated) {
    return (
      <Card>
        <CardContent className="space-y-3 p-6 text-center">
          <h1 className="text-lg font-semibold text-slate-900">Acesso restrito</h1>
          <p className="text-sm text-slate-600">Faça login com uma conta de administrador.</p>
          <Link href="/login" className="text-sm font-medium text-brand-600 hover:text-brand-700">
            Ir para login
          </Link>
        </CardContent>
      </Card>
    );
  }

  if (!isAdmin) {
    return (
      <Card>
        <CardContent className="space-y-3 p-6 text-center">
          <h1 className="text-lg font-semibold text-slate-900">
            Área exclusiva para administradores
          </h1>
          <p className="text-sm text-slate-600">
            Sua conta não possui o papel de administrador (ADMIN) necessário para revisar
            solicitações de vendedor.
          </p>
          <Link href="/account" className="text-sm font-medium text-brand-600 hover:text-brand-700">
            Voltar para minha conta
          </Link>
        </CardContent>
      </Card>
    );
  }

  const isMutating = isApproving || isRejecting;

  const handleApprove = async (id: string, storeName: string) => {
    if (!window.confirm(`Aprovar a solicitação da loja "${storeName}"?`)) {
      return;
    }
    try {
      await approve(id);
    } catch {
      // Erro exibido no banner da tela.
    }
  };

  const handleReject = async (id: string) => {
    const trimmedReason = reason.trim();
    if (!window.confirm("Rejeitar esta solicitação?")) {
      return;
    }
    try {
      await reject({ id, reason: trimmedReason || undefined });
      setRejectingId(null);
      setReason("");
    } catch {
      // Erro exibido no banner da tela.
    }
  };

  const changeStatus = (nextStatus: StatusFilter) => {
    setStatus(nextStatus);
    setPage(0);
  };

  const totalPages = pageData?.totalPages ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">
            Painel administrativo
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-slate-900">Solicitações de vendedor</h1>
          <p className="mt-1 text-sm text-slate-600">
            Revise as lojas cadastradas e aprove ou rejeite cada solicitação.
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={() => void refetch()}>
          Atualizar lista
        </Button>
      </div>

      <Card>
        <CardContent className="space-y-4 p-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <label className="flex items-center gap-2 text-sm text-slate-700">
              Status
              <select
                aria-label="Filtrar por status"
                className="h-9 rounded-lg border border-slate-300 bg-white px-2 text-sm"
                value={status}
                onChange={(event) => changeStatus(event.target.value as StatusFilter)}
              >
                <option value="">Todos</option>
                <option value="PENDING">Pendente</option>
                <option value="APPROVED">Aprovado</option>
                <option value="REJECTED">Rejeitado</option>
              </select>
            </label>
            <p className="text-xs text-slate-500">
              {pageData ? `${pageData.totalElements} solicitação(ões)` : ""}
            </p>
          </div>

          {isError ? (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error ? getErrorMessage(error) : "Erro ao carregar solicitações."}
            </div>
          ) : null}

          {mutationError ? (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {getErrorMessage(mutationError)}
            </div>
          ) : null}

          {isLoading ? (
            <p className="text-sm text-slate-500">Carregando solicitações…</p>
          ) : null}

          {!isLoading && !isError && applications.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">
              Nenhuma solicitação encontrada para este filtro.
            </p>
          ) : null}

          {applications.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                    <th className="px-2 py-2">Solicitante</th>
                    <th className="px-2 py-2">Loja</th>
                    <th className="px-2 py-2">Criado em</th>
                    <th className="px-2 py-2">Status</th>
                    <th className="px-2 py-2">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.map((application) => (
                    <tr key={application.id} className="border-b border-slate-100">
                      <td className="px-2 py-3">{application.applicantName}</td>
                      <td className="px-2 py-3">{application.storeName}</td>
                      <td className="px-2 py-3 text-slate-500">
                        {new Date(application.createdAt).toLocaleString("pt-BR")}
                      </td>
                      <td className="px-2 py-3">{application.status}</td>
                      <td className="px-2 py-3">
                        {application.status === "PENDING" ? (
                          <div className="flex flex-wrap items-center gap-2">
                            <Button
                              size="sm"
                              disabled={isMutating || rejectingId === application.id}
                              onClick={() => void handleApprove(application.id, application.storeName)}
                            >
                              Aprovar
                            </Button>
                            <Button
                              size="sm"
                              variant="secondary"
                              disabled={isMutating}
                              onClick={() => {
                                setRejectingId(application.id);
                                setReason("");
                              }}
                            >
                              Rejeitar
                            </Button>
                            {rejectingId === application.id ? (
                              <RejectApplicationForm
                                storeName={application.storeName}
                                reason={reason}
                                disabled={isMutating}
                                onChange={setReason}
                                onConfirm={() => void handleReject(application.id)}
                              />
                            ) : null}
                          </div>
                        ) : (
                          <span className="text-xs text-slate-500">Analisada</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}

          {totalPages > 1 ? (
            <div className="flex items-center justify-between text-sm">
              <Button
                variant="secondary"
                size="sm"
                disabled={page === 0}
                onClick={() => setPage((current) => Math.max(current - 1, 0))}
              >
                Anterior
              </Button>
              <span className="text-slate-500">
                Página {page + 1} de {totalPages}
              </span>
              <Button
                variant="secondary"
                size="sm"
                disabled={page + 1 >= totalPages}
                onClick={() => setPage((current) => current + 1)}
              >
                Próxima
              </Button>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
