import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  ImagePreviewCarousel,
  movePreviewIndex,
  normalizePreviewIndex,
  type PreviewImage,
} from "./image-preview-carousel";

const images: PreviewImage[] = [
  { src: "https://storage.test/frente.png", alt: "Foto 1 de Camisa Polo" },
  { src: "https://storage.test/costas.png", alt: "Foto 2 de Camisa Polo" },
  { src: "https://storage.test/detail.png", alt: "Foto 3 de Camisa Polo" },
];

describe("normalizePreviewIndex", () => {
  it("devolve zero quando não há imagens", () => {
    expect(normalizePreviewIndex(4, 0)).toBe(0);
  });

  it("limita índices fora do intervalo disponível", () => {
    expect(normalizePreviewIndex(-2, 3)).toBe(0);
    expect(normalizePreviewIndex(7, 3)).toBe(2);
    expect(normalizePreviewIndex(1, 3)).toBe(1);
  });
});

describe("movePreviewIndex", () => {
  it("avança e volta ao início após a última foto", () => {
    expect(movePreviewIndex(0, 3, 1)).toBe(1);
    expect(movePreviewIndex(2, 3, 1)).toBe(0);
  });

  it("retrocede e vai para a última antes da primeira", () => {
    expect(movePreviewIndex(2, 3, -1)).toBe(1);
    expect(movePreviewIndex(0, 3, -1)).toBe(2);
  });

  it("permanece em zero quando não há fotos", () => {
    expect(movePreviewIndex(0, 0, 1)).toBe(0);
  });
});

describe("ImagePreviewCarousel", () => {
  it("mostra o estado vazio quando nenhuma foto foi selecionada", () => {
    const html = renderToStaticMarkup(createElement(ImagePreviewCarousel, { images: [] }));

    expect(html).toContain("Envie uma foto para ver a prévia");
    expect(html).toContain('aria-roledescription="carrossel"');
    expect(html).not.toContain("Próxima foto");
  });

  it("não exibe controles desnecessários para uma única foto", () => {
    const html = renderToStaticMarkup(
      createElement(ImagePreviewCarousel, { images: [images[0]] }),
    );

    expect(html).toContain("frente.png");
    expect(html).not.toContain("Próxima foto");
    expect(html).not.toContain("Ir para a foto");
  });

  it("oferece botões, indicadores e contador para percorrer todas as fotos", () => {
    const html = renderToStaticMarkup(
      createElement(ImagePreviewCarousel, { images }),
    );

    expect(html).toContain('aria-label="Foto anterior"');
    expect(html).toContain('aria-label="Próxima foto"');
    expect(html).toContain("1 / 3");
    expect(html).toContain('aria-label="Ir para a foto 2 de 3"');
    expect(html).toContain('aria-current="true"');
    expect(html).toContain('aria-roledescription="slide"');
    expect(html).toContain('aria-label="Foto 1 de 3"');
    expect(html).toContain('aria-live="polite"');
    expect(html).toContain('alt="Foto 1 de Camisa Polo"');
    expect(html).not.toContain('alt="Foto 2 de Camisa Polo"');
  });
});
