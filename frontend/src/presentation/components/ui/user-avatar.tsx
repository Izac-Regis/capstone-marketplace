"use client";

import Image from "next/image";

interface UserAvatarProps {
  name: string;
  avatarUrl?: string | null;
  className?: string;
  size?: number;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0 || !parts[0]) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[parts.length - 1]?.[0] ?? ""}`.toUpperCase();
}

export function UserAvatar({
  name,
  avatarUrl,
  className = "size-8",
  size = 32,
}: UserAvatarProps) {
  if (avatarUrl) {
    return (
      <Image
        src={avatarUrl}
        alt={`Foto de perfil de ${name}`}
        width={size}
        height={size}
        unoptimized
        className={`shrink-0 rounded-full object-cover ${className}`}
      />
    );
  }

  return (
    <span
      aria-label={`Iniciais de ${name}`}
      className={`flex shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white ${className}`}
    >
      {getInitials(name)}
    </span>
  );
}
