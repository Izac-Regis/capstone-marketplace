import type {
  LoginInput,
  LoginSession,
  RegisterInput,
  UpdatePasswordInput,
  UpdateProfileInput,
  User,
} from "@/domain/entities/user";
import type { AuthRepository } from "@/domain/repositories/auth-repository";

export class AuthUseCases {
  constructor(private readonly repository: AuthRepository) {}

  login(input: LoginInput): Promise<LoginSession> {
    return this.repository.login(input);
  }

  register(input: RegisterInput): Promise<LoginSession> {
    return this.repository.register(input);
  }

  logout(): Promise<void> {
    return this.repository.logout();
  }

  getSession(): Promise<User | null> {
    return this.repository.getSession();
  }

  updateProfile(input: UpdateProfileInput): Promise<User> {
    return this.repository.updateProfile(input);
  }

  updateProfilePhoto(file: File): Promise<User> {
    return this.repository.updateProfilePhoto(file);
  }

  updatePassword(input: UpdatePasswordInput): Promise<User> {
    return this.repository.updatePassword(input);
  }
}
