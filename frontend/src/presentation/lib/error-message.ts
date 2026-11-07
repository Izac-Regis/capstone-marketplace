import { isAppError } from "@/domain/errors/app-error";

export function getErrorMessage(error: unknown): string {
  if (!isAppError(error)) {
    return "Algo deu errado. Tente novamente em instantes.";
  }

  switch (error.kind) {
    case "unauthorized":
      return error.message || "Sua sessão expirou. Entre novamente.";
    case "forbidden":
      return "Você não tem permissão para esta ação.";
    case "not-found":
      return "O recurso solicitado não foi encontrado.";
    case "validation":
      return error.message || "Dados inválidos. Revise os campos.";
    case "conflict":
      return error.message || "Não foi possível concluir: conflito de dados.";
    case "network":
      return "Não foi possível conectar ao servidor. Verifique sua conexão.";
    default:
      return error.message || "Algo deu errado. Tente novamente em instantes.";
  }
}
