import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { User } from "@/domain/entities/user";
import { Button } from "@/presentation/components/ui/button";
import { Input } from "@/presentation/components/ui/input";
import {
  updateProfileSchema,
  type UpdateProfileFormValues,
} from "@/presentation/validation/profile";

export interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User;
  onSubmit: (values: UpdateProfileFormValues) => Promise<void>;
  isLoading: boolean;
  errorMessage?: string | null;
}

export function EditProfileModal({
  isOpen,
  onClose,
  user,
  onSubmit,
  isLoading,
  errorMessage,
}: EditProfileModalProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<UpdateProfileFormValues>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      name: user.name,
    },
  });

  useEffect(() => {
    if (isOpen) {
      reset({ name: user.name });
    }
  }, [isOpen, user.name, reset]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-profile-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h2 id="edit-profile-title" className="text-lg font-bold text-slate-900">
              Informações do seu perfil
            </h2>
            <p className="text-xs text-slate-500">
              Atualize os dados visíveis da sua conta.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
            aria-label="Fechar"
          >
            <svg
              className="size-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
          <Input
            id="profile-name"
            label="Nome completo"
            placeholder="Seu nome"
            error={errors.name?.message}
            {...register("name")}
          />

          <Input
            id="profile-email"
            label="E-mail"
            value={user.email}
            disabled
            hint="O e-mail não pode ser alterado diretamente por ser a chave da sua conta."
          />

          <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
            <span className="font-semibold text-slate-700">Tipo de conta: </span>
            {user.role === "SELLER" ? "Vendedor" : "Consumidor"}
          </div>

          {errorMessage ? (
            <div className="rounded-lg bg-red-50 p-3 text-xs font-medium text-red-700">
              {errorMessage}
            </div>
          ) : null}

          <div className="mt-6 flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              disabled={isLoading}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="primary"
              isLoading={isLoading}
              disabled={!isDirty || isLoading}
            >
              Salvar alterações
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

