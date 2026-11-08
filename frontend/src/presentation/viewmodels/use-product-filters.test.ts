import { describe, expect, it } from "vitest";
import {
  mergeProductFilters,
  toProductFilterDraft,
  validateProductFilterDraft,
} from "./use-product-filters";

describe("validateProductFilterDraft", () => {
  it("aceita campos vazios", () => {
    expect(validateProductFilterDraft({ category: "", minPrice: "", maxPrice: "" })).toEqual({});
  });

  it("rejeita valores negativos e não numéricos", () => {
    expect(validateProductFilterDraft({ category: "", minPrice: "-1", maxPrice: "abc" })).toEqual({
      minPrice: "Informe um valor válido.",
      maxPrice: "Informe um valor válido.",
    });
  });

  it("rejeita mínimo maior que o máximo", () => {
    expect(validateProductFilterDraft({ category: "", minPrice: "100", maxPrice: "50" })).toEqual({
      maxPrice: "O máximo deve ser maior ou igual ao mínimo.",
    });
  });

  it("aceita vírgula como separador decimal", () => {
    expect(validateProductFilterDraft({ category: "", minPrice: "10,5", maxPrice: "20" })).toEqual(
      {},
    );
  });
});

describe("mergeProductFilters", () => {
  it("preserva os filtros existentes e aplica o rascunho", () => {
    expect(
      mergeProductFilters(
        { category: "Calçados", minPrice: "10", maxPrice: "" },
        { name: "tenis" },
      ),
    ).toEqual({
      name: "tenis",
      category: "Calçados",
      minPrice: 10,
    });
  });

  it("remove os filtros limpos", () => {
    expect(
      mergeProductFilters(
        { category: "", minPrice: "", maxPrice: "" },
        { category: "a", minPrice: 1, maxPrice: 2, name: "x" },
      ),
    ).toEqual({ name: "x" });
  });
});

describe("toProductFilterDraft", () => {
  it("converte números para string", () => {
    expect(toProductFilterDraft({ category: "a", minPrice: 10, maxPrice: 20 })).toEqual({
      category: "a",
      minPrice: "10",
      maxPrice: "20",
    });
  });
});
