import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/presentation/components/ui/card";

const layers = [
  {
    title: "domain",
    description: "Entidades e portas (interfaces). Nenhum import de React, Next ou fetch.",
    items: ["entities/", "repositories/", "errors/"],
  },
  {
    title: "application",
    description: "Casos de uso que orquestram as portas. Sem detalhes de transporte.",
    items: ["usecases/"],
  },
  {
    title: "infrastructure",
    description: "Adapters HTTP, BFF, cookie httpOnly, env e composition root.",
    items: ["http/", "repositories/", "config/", "container.ts"],
  },
  {
    title: "presentation",
    description: "MVVM: ViewModels (hooks), Views (componentes), rotas e UI base.",
    items: ["viewmodels/", "views/", "components/", "stores/", "validation/"],
  },
];

const routes = [
  { href: "/products", label: "Catálogo de produtos" },
  { href: "/products/[productId]", label: "Detalhe do produto" },
  { href: "/login", label: "Login" },
  { href: "/register", label: "Cadastro" },
  { href: "/cart", label: "Carrinho" },
  { href: "/favorites", label: "Favoritos" },
  { href: "/orders", label: "Pedidos" },
  { href: "/account", label: "Minha conta" },
  { href: "/seller/products", label: "Painel do vendedor" },
];

export default function HomePage() {
  return (
    <div className="space-y-10">
      <section className="max-w-3xl">
        <p className="text-brand-600 text-xs font-semibold tracking-wide uppercase">
          Estrutura base
        </p>
        <h1 className="text-slate-900 mt-2 text-3xl font-semibold tracking-tight">
          Capstone Marketplace
        </h1>
        <p className="text-slate-600 mt-3 text-base">
          Frontend em Next.js + TypeScript organizado com <strong>Clean Architecture</strong> e{" "}
          <strong>MVVM</strong>. Esta home é apenas um marcador: as telas e regras de negócio devem
          ser implementadas sobre o core já existente.
        </p>
        <p className="text-slate-500 mt-3 text-sm">
          Guia completo em{" "}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">frontend/README.md</code>.
        </p>
      </section>

      <section>
        <h2 className="text-slate-900 text-lg font-semibold">Camadas</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {layers.map((layer) => (
            <Card key={layer.title}>
              <CardHeader>
                <CardTitle>
                  <code className="text-brand-700 text-sm">{layer.title}</code>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600 text-sm">{layer.description}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {layer.items.map((item) => (
                    <span
                      key={item}
                      className="text-slate-600 rounded bg-slate-100 px-2 py-0.5 text-xs"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-slate-900 text-lg font-semibold">Rotas reservadas</h2>
        <p className="text-slate-600 mt-1 text-sm">
          Todas existem como placeholder. Implemente a View e o ViewModel de cada uma.
        </p>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {routes.map((route) => (
            <li key={route.href}>
              <Link
                href={route.href.replace("[productId]", "exemplo")}
                className="border-slate-200 text-slate-700 hover:border-brand-300 hover:text-brand-700 block rounded-lg border bg-white px-3 py-2 text-sm"
              >
                <code className="text-xs">{route.href}</code>
                <span className="text-slate-500 mt-0.5 block text-xs">{route.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
