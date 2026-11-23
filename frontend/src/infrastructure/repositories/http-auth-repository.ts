import type {
  LoginInput,
  LoginSession,
  RegisterInput,
  UpdatePasswordInput,
  UpdateProfileInput,
  User,
} from "@/domain/entities/user";
import type { AuthRepository } from "@/domain/repositories/auth-repository";
import type { HttpClient } from "../http/http-client";

export class HttpAuthRepository implements AuthRepository {
  constructor(private readonly http: HttpClient) {}

  login(input: LoginInput): Promise<LoginSession> {
    return this.http.post<LoginSession>("/api/auth/login", { body: input });
  }

  register(input: RegisterInput): Promise<LoginSession> {
    return this.http.post<LoginSession>("/api/auth/register", { body: input });
  }

  async logout(): Promise<void> {
    await this.http.post<void>("/api/auth/logout");
  }

  async getSession(): Promise<User | null> {
    const response = await this.http.get<{ user: User | null }>("/api/auth/session");
    return response.user;
  }

  updateProfile(input: UpdateProfileInput): Promise<User> {
    return this.http.patch<User>("/api/proxy/v1/users/me", { body: input });
  }

  updateProfilePhoto(file: File): Promise<User> {
    const formData = new FormData();
    formData.append("file", file);
    return this.http.patch<User>("/api/proxy/v1/users/me/photo", { body: formData });
  }

  updatePassword(input: UpdatePasswordInput): Promise<User> {
    return this.http.patch<User>("/api/proxy/v1/users/me/password", { body: input });
  }
}
