import type {
  LoginInput,
  LoginSession,
  RegisterInput,
  UpdatePasswordInput,
  UpdateProfileInput,
  User,
} from "../entities/user";

export interface AuthRepository {
  login(input: LoginInput): Promise<LoginSession>;
  register(input: RegisterInput): Promise<LoginSession>;
  logout(): Promise<void>;
  getSession(): Promise<User | null>;
  updateProfile(input: UpdateProfileInput): Promise<User>;
  updateProfilePhoto(file: File): Promise<User>;
  updatePassword(input: UpdatePasswordInput): Promise<User>;
}
