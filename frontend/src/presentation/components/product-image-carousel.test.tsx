import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ProductImageCarousel } from "./product-image-carousel";

const images = ["/images/tenis-frente.png", "/images/tenis-costas.png"];

describe("ProductImageCarousel", () => {
  it("oferece navegação, indicadores e contador quando há várias fotos", () => {
    const html = renderToStaticMarkup(
      createElement(ProductImageCarousel, { images, alt: "Tênis esportivo" }),
    );

    expect(html).toContain('aria-label="Fotos de Tênis esportivo"');
    expect(html).toContain('aria-label="Foto anterior"');
    expect(html).toContain('aria-label="Próxima foto"');
    expect(html).toContain('aria-label="Ir para a foto 2 de 2"');
    expect(html).toContain('aria-label="Foto 1 de 2"');
    expect(html).toContain("1 / 2");
    expect(html).toContain('alt="Tênis esportivo - foto 1"');
    expect(html).not.toContain("data-carousel-autoplay");
  });

  it("marca o carrossel do catálogo para avançar fotos automaticamente no hover", () => {
    const html = renderToStaticMarkup(
      createElement(ProductImageCarousel, {
        images,
        alt: "Tênis esportivo",
        showControls: false,
        autoPlayOnHover: true,
      }),
    );

    expect(html).toContain('data-carousel-autoplay="true"');
    expect(html).toContain("1 / 2");
    expect(html).not.toContain('aria-label="Próxima foto"');
    expect(html).not.toContain('aria-label="Ir para a foto 2 de 2"');
  });

  it("não exibe controles para uma única foto", () => {
    const html = renderToStaticMarkup(
      createElement(ProductImageCarousel, { images: [images[0]], alt: "Tênis esportivo" }),
    );

    expect(html).toContain('alt="Tênis esportivo - foto 1"');
    expect(html).not.toContain('aria-label="Próxima foto"');
    expect(html).not.toContain("1 / 1");
  });

  it("mostra o estado vazio quando o produto não tem fotos", () => {
    const html = renderToStaticMarkup(
      createElement(ProductImageCarousel, { images: [], alt: "Tênis esportivo", label: "Sem imagem" }),
    );

    expect(html).toContain("Sem imagem");
    expect(html).toContain('aria-label="Fotos de Tênis esportivo"');
    expect(html).not.toContain('aria-label="Próxima foto"');
  });
});
