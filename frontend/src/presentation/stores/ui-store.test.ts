import { describe, expect, it } from "vitest";
import { useUiStore } from "./ui-store";

describe("useUiStore", () => {
  it("alterna e fecha o menu mobile", () => {
    expect(useUiStore.getState().isMobileMenuOpen).toBe(false);
    useUiStore.getState().toggleMobileMenu();
    expect(useUiStore.getState().isMobileMenuOpen).toBe(true);
    useUiStore.getState().closeMobileMenu();
    expect(useUiStore.getState().isMobileMenuOpen).toBe(false);
  });
});
