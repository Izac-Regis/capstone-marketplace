import { describe, expect, it, vi } from "vitest";
import { AdminSellerApplicationUseCases } from "./admin-seller-application-use-cases";
import { AuthUseCases } from "./auth-use-cases";
import { CategoryUseCases } from "./category-use-cases";
import { FavoriteUseCases } from "./favorite-use-cases";
import { ProductUseCases } from "./product-use-cases";
import { SellerApplicationUseCases } from "./seller-application-use-cases";

describe("remaining application usecases", () => {
  it("AdminSellerApplicationUseCases delega todos os métodos", async () => {
    const repo = {
      list: vi.fn().mockResolvedValue({ content: [] }),
      approve: vi.fn().mockResolvedValue({ id: "1" }),
      reject: vi.fn().mockResolvedValue({ id: "1" }),
    };
    const uc = new AdminSellerApplicationUseCases(repo);
    await uc.list({ status: "PENDING", page: 0, size: 20 });
    await uc.approve("1");
    await uc.reject("1", "motivo");
    expect(repo.list).toHaveBeenCalledWith({ status: "PENDING", page: 0, size: 20 });
    expect(repo.approve).toHaveBeenCalledWith("1");
    expect(repo.reject).toHaveBeenCalledWith("1", "motivo");
  });

  it("AuthUseCases delega todos os métodos", async () => {
    const repo = {
      login: vi.fn().mockResolvedValue({}),
      register: vi.fn().mockResolvedValue({}),
      logout: vi.fn().mockResolvedValue(undefined),
      getSession: vi.fn().mockResolvedValue(null),
      updateProfile: vi.fn().mockResolvedValue({}),
      updateProfilePhoto: vi.fn().mockResolvedValue({}),
      updatePassword: vi.fn().mockResolvedValue({}),
    };
    const uc = new AuthUseCases(repo);
    const file = new File(["x"], "a.png", { type: "image/png" });
    await uc.login({ email: "a@b.com", password: "123" });
    await uc.register({ name: "Ana", email: "a@b.com", password: "123" });
    await uc.logout();
    await uc.getSession();
    await uc.updateProfile({ name: "Ana" });
    await uc.updateProfilePhoto(file);
    await uc.updatePassword({ password: "123" });
    expect(repo.login).toHaveBeenCalled();
    expect(repo.register).toHaveBeenCalled();
    expect(repo.logout).toHaveBeenCalled();
    expect(repo.getSession).toHaveBeenCalled();
    expect(repo.updateProfile).toHaveBeenCalled();
    expect(repo.updateProfilePhoto).toHaveBeenCalledWith(file);
    expect(repo.updatePassword).toHaveBeenCalled();
  });

  it("CategoryUseCases delega list", async () => {
    const repo = { list: vi.fn().mockResolvedValue([]) };
    const uc = new CategoryUseCases(repo);
    await uc.list();
    expect(repo.list).toHaveBeenCalled();
  });

  it("FavoriteUseCases delega list, add e remove", async () => {
    const repo = {
      list: vi.fn().mockResolvedValue({ content: [] }),
      add: vi.fn().mockResolvedValue(undefined),
      remove: vi.fn().mockResolvedValue(undefined),
    };
    const uc = new FavoriteUseCases(repo);
    await uc.list(0, 10);
    await uc.add("p1");
    await uc.remove("p1");
    expect(repo.list).toHaveBeenCalledWith(0, 10);
    expect(repo.add).toHaveBeenCalledWith("p1");
    expect(repo.remove).toHaveBeenCalledWith("p1");
  });

  it("ProductUseCases delega todos os métodos", async () => {
    const repo = {
      list: vi.fn().mockResolvedValue({ content: [] }),
      getById: vi.fn().mockResolvedValue({}),
      create: vi.fn().mockResolvedValue({}),
      update: vi.fn().mockResolvedValue({}),
      patch: vi.fn().mockResolvedValue({}),
      uploadImages: vi.fn().mockResolvedValue({}),
      deleteImage: vi.fn().mockResolvedValue({}),
    };
    const uc = new ProductUseCases(repo);
    await uc.list({ page: 1 });
    await uc.getById("p1");
    await uc.create({ name: "P", description: "D", price: 10, stock: 1 });
    await uc.update("p1", { name: "P", description: "D", price: 10, stock: 1, isActive: true });
    await uc.patch("p1", { name: "P2" });
    await uc.uploadImages("p1", []);
    await uc.deleteImage("p1", "http://img");
    expect(repo.list).toHaveBeenCalledWith({ page: 1 });
    expect(repo.getById).toHaveBeenCalledWith("p1");
    expect(repo.create).toHaveBeenCalled();
    expect(repo.update).toHaveBeenCalled();
    expect(repo.patch).toHaveBeenCalled();
    expect(repo.uploadImages).toHaveBeenCalledWith("p1", []);
    expect(repo.deleteImage).toHaveBeenCalledWith("p1", "http://img");
  });

  it("SellerApplicationUseCases delega apply e getMine", async () => {
    const repo = {
      apply: vi.fn().mockResolvedValue({}),
      getMine: vi.fn().mockResolvedValue(null),
    };
    const uc = new SellerApplicationUseCases(repo);
    await uc.apply({ storeName: "Loja", description: "Desc" });
    await uc.getMine();
    expect(repo.apply).toHaveBeenCalled();
    expect(repo.getMine).toHaveBeenCalled();
  });
});
