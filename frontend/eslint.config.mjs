import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier";

// presentation -> application -> domain
const layerMessage = "Importação não permitida entre camadas (veja frontend/README.md).";

export default defineConfig([
  ...nextVitals,
  ...nextTypescript,
  prettier,
  globalIgnores([".next/**", "node_modules/**", "next-env.d.ts", "coverage/**"]),
  {
    files: ["src/domain/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "@/application/*",
                "@/infrastructure/*",
                "@/presentation/*",
                "next",
                "next/*",
                "react",
                "react-dom",
                "react-dom/*",
              ],
              message: `${layerMessage} A camada domain deve ser pura.`,
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/application/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "@/infrastructure/*",
                "@/presentation/*",
                "next",
                "next/*",
                "react",
                "react-dom",
                "react-dom/*",
              ],
              message: `${layerMessage} A camada application só pode depender de domain.`,
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/infrastructure/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/presentation/*"],
              message: `${layerMessage} A camada infrastructure não deve depender de presentation.`,
            },
          ],
        },
      ],
    },
  },
]);
