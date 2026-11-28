import { beforeEach, describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import type { SellerApplicationResult } from "@/domain/entities/seller-application";
import { useProfile } from "@/presentation/viewmodels/use-profile";
import { useSellerApplicationStatus } from "@/presentation/viewmodels/use-seller-application-status";
import { AccountHubView } from "./account-hub-view";
import {
  PROFILE_PHOTO_MAX_SIZE_BYTES,
  updatePasswordSchema,
  updateProfileSchema,
  validateProfilePhoto,
} from "@/presentation/validation/profile";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock("@/presentation/viewmodels/use-profile", () => ({ useProfile: vi.fn() }));

vi.mock("@/presentation/viewmodels/use-become-seller", () => ({
  useBecomeSeller: () => ({
    apply: vi.fn(async () => ({}) as SellerApplicationResult),
    isLoading: false,
    error: null,
    result: undefined,
    reset: vi.fn(),
  }),
}));

vi.mock("@/presentation/viewmodels/use-seller-application-status", () => ({
  useSellerApplicationStatus: vi.fn(),
}));

const consumer = {
  id: "user-1",
  name: "Izac Regis",
  email: "izac@example.com",
  role: "CONSUMER" as const,
  createdAt: "2026-01-01T00:00:00Z",
};

const application: SellerApplicationResult = {
  id: "app-1",
  userId: "user-1",
  applicantName: "Izac Regis",
  storeName: "Loja do Izac",
  description: "Artesanatos",
  status: "PENDING",
  rejectionReason: null,
  reviewedBy: null,
  reviewedAt: null,
  createdAt: "2026-11-27T18:00:00Z",
};

function mockSellerApplicationStatus(value: SellerApplicationResult | null) {
  vi.mocked(useSellerApplicationStatus).mockReturnValue({
    application: value,
    isLoading: false,
    error: null,
    refetch: vi.fn(async () => ({}) as never),
  } as unknown as ReturnType<typeof useSellerApplicationStatus>);
}

describe("AccountHub integration contract", () => {
  beforeEach(() => {
    vi.mocked(useProfile).mockReturnValue({
      user: consumer,
      isLoading: false,
      isAuthenticated: true,
      updateProfile: vi.fn(),
      updateProfilePhoto: vi.fn(),
      updatePassword: vi.fn(),
      isUpdatingProfile: false,
      isUpdatingProfilePhoto: false,
      isUpdatingPassword: false,
      profileError: null,
      profilePhotoError: null,
      passwordError: null,
      resetProfileState: vi.fn(),
      resetProfilePhotoState: vi.fn(),
      resetPasswordState: vi.fn(),
    } as unknown as ReturnType<typeof useProfile>);
    mockSellerApplicationStatus(application);
  });

  it("mostra o status PENDING da solicitação na conta", () => {
    const html = renderToString(createElement(AccountHubView));

    expect(html).toContain("Minha solicitação de vendedor");
    expect(html).toContain("Loja do Izac");
    expect(html).toContain("Em análise");
    expect(html).not.toContain("Quero Vender");
  });

  it("mostra o motivo e permite tentar novamente após rejeição", () => {
    mockSellerApplicationStatus({
      ...application,
      status: "REJECTED",
      rejectionReason: "Dados insuficientes",
    });

    const html = renderToString(createElement(AccountHubView));

    expect(html).toContain("Rejeitada");
    expect(html).toContain("Dados insuficientes");
    expect(html).toContain("Quero vender novamente");
  });

  it("oferece o botão Quero Vender quando nunca houve solicitação", () => {
    mockSellerApplicationStatus(null);

    const html = renderToString(createElement(AccountHubView));

    expect(html).toContain("Você ainda não enviou uma solicitação");
    expect(html).toContain("Quero Vender");
  });

  it("valida o fluxo de atualização de nome de usuário com sucesso", () => {
    const validData = { name: "Izac Regis Atualizado" };
    const parsed = updateProfileSchema.safeParse(validData);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.name).toBe("Izac Regis Atualizado");
    }
  });

  it("impede alteração de senha se a confirmação estiver incorreta", () => {
    const invalidData = {
      password: "novaSenhaForte123",
      confirmPassword: "outraSenhaIncorreta",
    };
    const parsed = updatePasswordSchema.safeParse(invalidData);
    expect(parsed.success).toBe(false);
  });

  it("aceita JPEG, PNG e WebP como foto de perfil", () => {
    for (const type of ["image/jpeg", "image/png", "image/webp"]) {
      const file = new File(["img"], "avatar.png", { type });
      expect(validateProfilePhoto(file)).toBeNull();
    }
  });

  it("rejeita foto de perfil com formato inválido ou maior que 5 MB", () => {
    const invalidType = new File(["img"], "avatar.gif", { type: "image/gif" });
    expect(validateProfilePhoto(invalidType)).toBe("Use uma imagem JPEG, PNG ou WebP.");

    const tooLarge = new File([new Uint8Array(PROFILE_PHOTO_MAX_SIZE_BYTES + 1)], "avatar.png", {
      type: "image/png",
    });
    expect(validateProfilePhoto(tooLarge)).toBe("A foto de perfil deve ter no máximo 5 MB.");
  });
});

