import type { User } from "@/domain/entities/user";
import { Button } from "@/presentation/components/ui/button";

export interface ProfileHeaderProps {
  user: User;
  onEditProfile: () => void;
  onLogout: () => void;
  isLoggingOut?: boolean;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0 || !parts[0]) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  const first = parts[0][0] ?? "";
  const last = parts[parts.length - 1]?.[0] ?? "";
  return `${first}${last}`.toUpperCase();
}

function formatDate(isoDate?: string): string | null {
  if (!isoDate) return null;
  try {
    const date = new Date(isoDate);
    return new Intl.DateTimeFormat("pt-BR", {
      month: "long",
      year: "numeric",
    }).format(date);
  } catch {
    return null;
  }
}

export function ProfileHeader({
  user,
  onEditProfile,
  onLogout,
  isLoggingOut = false,
}: ProfileHeaderProps) {
  const initials = getInitials(user.name);
  const memberSince = formatDate(user.createdAt);
  const isSeller = user.role === "SELLER";

  return (
    <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-4">
        <div className="relative group">
          <div className="flex size-20 items-center justify-center rounded-full bg-linear-to-tr from-brand-600 to-brand-500 text-2xl font-bold text-white shadow-md ring-4 ring-white">
            {initials}
          </div>
          <button
            type="button"
            onClick={onEditProfile}
            title="Alterar dados do perfil"
            className="absolute -bottom-1 -right-1 flex size-7 items-center justify-center rounded-full bg-slate-900 text-white shadow-sm hover:bg-brand-600 transition-colors"
          >
            <svg
              className="size-3.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
              />
            </svg>
          </button>
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900">{user.name}</h1>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                isSeller
                  ? "bg-purple-100 text-purple-700"
                  : "bg-brand-50 text-brand-700"
              }`}
            >
              {isSeller ? "Vendedor" : "Consumidor"}
            </span>
          </div>

          <p className="text-sm text-slate-500">{user.email}</p>

          {memberSince ? (
            <p className="text-xs text-slate-400 mt-1">
              Membro desde {memberSince}
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button variant="secondary" size="sm" onClick={onEditProfile}>
          Editar perfil
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={onLogout}
          isLoading={isLoggingOut}
        >
          Sair
        </Button>
      </div>
    </div>
  );
}

