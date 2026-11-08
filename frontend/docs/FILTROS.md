# Filtros do catálogo

## Alternativa adotada

**Atividade 2 — alternativa 1:** a filtragem é conduzida pelo front-end e executada pela
listagem pública `GET /v1/products` entregue na Atividade 1. O navegador mantém o estado dos
filtros na URL e envia os parâmetros para o backend a cada alteração; não há download do
catálogo completo nem filtragem em memória.

Essa alternativa foi escolhida porque:

- reaproveita o contrato JSON:API já implementado no backend;
- mantém paginação, ordenação e contagem consistentes com o banco;
- permite compartilhar e restaurar o estado do catálogo pela URL;
- evita carregar todos os produtos no cliente.

## Fluxo

```text
app/products/page.tsx
  └── ProductCatalog (View)
        ├── useProductCatalog (ViewModel) ── parse/serialize da URL
        │     └── ProductUseCases.list
        │           └── HttpProductRepository.list
        │                 └── GET /v1/products
        ├── useProductFilters (estado do formulário e validação)
        └── useProductCategories (categorias derivadas da listagem)
```

A URL é a fonte de verdade. Qualquer alteração de filtro, ordenação ou página chama
`router.replace` e provoca uma nova consulta. O React Query usa `keepPreviousData` para
manter os resultados anteriores enquanto a próxima página carrega.

## Contrato usado

| Parâmetro          | Origem na interface | Observação                                       |
| ------------------ | ------------------- | ------------------------------------------------ |
| `filter[name]`     | campo de busca      | enviado apenas quando preenchido                 |
| `filter[category]` | rádio de categoria  | uma categoria por vez                            |
| `filter[minPrice]` | campo "Mínimo"      | decimal, inclusivo                               |
| `filter[maxPrice]` | campo "Máximo"      | decimal, inclusivo                               |
| `sort`             | select de ordenação | `-createdAt`, `price`, `-price`, `name`, `-name` |
| `page[number]`     | paginação           | base 1                                           |
| `page[size]`       | fixo em 12          | máximo do backend é 100                          |

Os parâmetros são montados em `buildProductQuery` (infraestrutura) e a resposta JSON:API é
convertida para `ProductPage` por `toProductPage`. A camada de apresentação nunca lê
`attributes`, `meta` ou `links` diretamente.

## Comportamento

- **Desktop:** painel de filtros fixo na lateral esquerda.
- **Mobile:** botão "Filtrar" abre um drawer com o mesmo painel.
- **Categoria:** lista derivada dos produtos disponíveis, em ordem alfabética. Quando a
  listagem não retorna categorias, o campo vira texto livre.
- **Preço:** mínimo e máximo aceitam vírgula ou ponto. O botão de aplicar fica desabilitado
  enquanto o intervalo for inválido (`mínimo > máximo` ou valor negativo).
- **Busca:** preserva categoria e faixa de preço já aplicadas.
- **Ordenação e paginação:** voltam para a página 1 ao alterar filtros ou ordenação.
- **Filtros ativos:** aparecem como chips removíveis acima da grade.
- **Estados:** esqueleto durante o carregamento, mensagem com ação de limpar quando vazio,
  alerta com "Tentar novamente" em caso de erro.

## Testes

| Arquivo                                                       | Cobertura                                                                                             |
| ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `infrastructure/http/json-api.test.ts`                        | montagem da query e conversão do envelope JSON:API                                                    |
| `infrastructure/repositories/http-product-repository.test.ts` | parâmetros enviados e mapeamento da resposta                                                          |
| `infrastructure/http/api-error.test.ts`                       | extração de `errors[].detail`/`title`                                                                 |
| `presentation/lib/product-query.test.ts`                      | leitura, serialização e contagem de filtros da URL                                                    |
| `presentation/viewmodels/use-product-filters.test.ts`         | validação, merge e reset do rascunho                                                                  |
| `presentation/views/products/product-catalog.test.tsx`        | carregamento, sucesso, vazio, erro/retry, aplicação de filtros, validação de preço, busca e ordenação |

```bash
cd frontend
npm run test
```

## Limitações

- As categorias vêm da primeira página de produtos (`page[size]=100`, ordenada por nome).
  Catálogos maiores que 100 produtos podem não exibir todas as categorias.
- A listagem pública retorna somente produtos ativos e com estoque, então categorias sem
  itens disponíveis não aparecem.
- O backend aceita apenas uma categoria por requisição; a interface usa seleção única.
- Filtro por avaliação não faz parte desta versão.
- Erros de query desconhecida ou valores fora do intervalo são exibidos a partir da resposta
  JSON:API do backend.
