import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { RatingStars, formatRatingValue } from "./rating-stars";
import { StarRatingInput } from "./star-rating-input";

describe("RatingStars", () => {
  it("mostra nota fracionária com preenchimento parcial e rótulo acessível", () => {
    const html = renderToString(createElement(RatingStars, { value: 4.3, showValue: true }));

    expect(html).toContain('aria-label="Nota 4,3 de 5"');
    expect(html).toContain('data-rating="4.3"');
    expect(html).toContain("width:30%");
    expect(html).toContain(">4,3<");
  });

  it("limita a nota ao intervalo de 1 a 5", () => {
    expect(formatRatingValue(0)).toBe("0");
    expect(formatRatingValue(5.9)).toBe("5");
    expect(renderToString(createElement(RatingStars, { value: 99 }))).toContain('data-rating="5.0"');
  });
});

describe("StarRatingInput", () => {
  it("expõe cinco botões com o estado pressionado conforme a nota", () => {
    const html = renderToString(createElement(StarRatingInput, { value: 3, onChange: () => {} }));

    expect(html).toContain('aria-label="Selecionar nota de 1 a 5 estrelas"');
    expect(html.match(/aria-label="Nota \d estrelas"/g) ?? []).toHaveLength(5);
    expect(html.match(/aria-pressed="true"/g) ?? []).toHaveLength(3);
    expect(html.match(/aria-pressed="false"/g) ?? []).toHaveLength(2);
  });
});
