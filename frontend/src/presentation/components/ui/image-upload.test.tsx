import { describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ImageUpload } from "./image-upload";

const file = new File(["imagem"], "frente.png", { type: "image/png" });

const baseProps = {
  files: [],
  onChange: vi.fn(),
};

describe("ImageUpload", () => {
  it("oferece seleção múltipla de arquivos de imagem, sem campo de URL", () => {
    const html = renderToStaticMarkup(createElement(ImageUpload, baseProps));

    expect(html).toContain('type="file"');
    expect(html).toContain("multiple");
    expect(html).toContain("image/jpeg");
    expect(html).toContain("image/png");
    expect(html).toContain("image/webp");
    expect(html).toContain("0/10 imagens");
    expect(html).toContain("escolha arquivos");
    expect(html).not.toContain("URL da Imagem");
  });

  it("lista as imagens selecionadas com ação de remoção", () => {
    const html = renderToStaticMarkup(
      createElement(ImageUpload, { ...baseProps, files: [file] }),
    );

    expect(html).toContain("frente.png");
    expect(html).toContain("1/10 imagem");
    expect(html).toContain('aria-label="Remover frente.png"');
    expect(html).toContain("6 B");
  });

  it("exibe mensagem de validação com acessibilidade", () => {
    const html = renderToStaticMarkup(
      createElement(ImageUpload, {
        ...baseProps,
        error: "Use apenas imagens JPEG, PNG ou WebP.",
      }),
    );

    expect(html).toContain('role="alert"');
    expect(html).toContain("Use apenas imagens JPEG, PNG ou WebP.");
    expect(html).toContain('aria-invalid="true"');
  });
});
