# Plano temporário — aprovação de vendedor via ADMIN (status)

> **Documento temporário.** Registra o que já foi implementado e o que falta para arquivar o fluxo de aprovação de vendedor. Atualizado em 28/11/2026, após os commits concorrentes `c0114fe`–`9be741b` e o seed de ADMIN em `DevDataSeeder.java`.
>
> Diagnóstico original: 27/11/2026.

## 1. Decisão de escopo

- Usar o papel `ADMIN` existente; **não** criar `MODERATOR`.
- Aprovação continua humana, sem SLA, convite, verificação externa ou aprovação automática.
- Nenhuma mudança de contrato nos endpoints existentes.
- Fora do escopo deste plano: moderação de avaliações/anúncios, denúncias e notificações. `GET /seller-applications/me` foi implementado posteriormente no plano de acompanhamento buyer → seller.

## 2. Status por etapa

| Etapa | Status | Evidência |
| --- | --- | --- |
| 0 — Config da conta ADMIN | Concluído | `e6a0636`: `.env.example`, `docker-compose.yml` e tabela de variáveis do README já definem `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME`. `AdminAccountInitializer.java` cria a conta quando `ADMIN_EMAIL` está presente. |
| 1 — Init do MongoDB | Concluído | `e6a0636`: `01-init-db.js` aceita `ADMIN` e cria `seller_applications`. No volume ativo foi aplicado `collMod` preservando dados para incluir `ADMIN` no enum de `users.roles`. |
| 2 — Testes do serviço | Concluído | `c0114fe`: `SellerApplicationServiceTest.java` cobre `apply`, `approve`, `reject`, filtros e erros. |
| 3 — Camada de dados do painel | Concluído | `8d42c0c`: repositório/use cases/admin no frontend, reaproveitando `/api/proxy`. |
| 4 — Tela e ViewModel | Concluído | `98261f6`: `/admin/seller-applications`, filtro, paginação, aprovar/rejeitar com motivo e testes. |
| 5 — Documentação de contrato | Concluído | `fd72350`: `docs/API_CONTRACTS.md`, README raiz e backend/README atualizados. |
| 6 — Verificação ponta a ponta | Parcial | Login ADMIN, papel `ADMIN` em `/users/me`, build e validator confirmados. Falta a sequência completa de solicitação → aprovação/rejeição → papel do solicitante. |
| Seed ADMIN no perfil `dev` | Concluído (`4f0857b`) | `backend/src/main/java/com/capstone/marketplace/infrastructure/seed/DevDataSeeder.java`. Cria `admin@marketplace.dev` com `User.Role.ADMIN` e a senha padrão de desenvolvimento usada pelos demais seeds; não sobrescreve usuário existente. |

## 3. Verificações executadas

- `./mvnw -q -DskipTests compile`: **OK**.
- `docker compose up -d --build backend`: **OK**; log `Seed: usuário administrador criado (admin@marketplace.dev)`.
- `POST /api/v1/auth/login` + `GET /api/v1/users/me` com a conta seed: **OK**, papel `ADMIN`.
- `./mvnw -q test`: 249 testes, 1 erro preexistente e ambiental — `MarketplaceApplicationTests.contextLoads` falha porque o teste tenta criar índices em `localhost:27017` sem autenticação. Os outros 248 passaram.
- `./mvnw -q checkstyle:check`: **OK** com `backend/checkstyle.xml` versionado e plugin configurado no `pom.xml`; as 9 violações remanescentes foram corrigidas.

## 4. Pendências para arquivar este plano

1. Executar a validação E2E completa: solicitar como `CONSUMER`, aprovar como `ADMIN`, confirmar `SELLER` no solicitante e rejeitar outro pedido com motivo.
2. Confirmar este plano como documento final (ou removê-lo). O seed de `DevDataSeeder.java` já foi commitado separadamente em `4f0857b`, sem incluir alterações pré-existentes em `.gitlab-ci.yml` e no frontend de produtos.
3. Tratar separadamente o teste de contexto; o lint do backend já passa no job `backend:lint`.

## 5. Comandos úteis

```bash
cd backend
./mvnw -q -DskipTests compile
./mvnw -q test
./mvnw -q checkstyle:check

cd ..
docker compose up -d --build backend
docker compose logs --since 2m backend
```

Para validar o validador do volume ativo:

```bash
docker compose exec mongodb mongosh \
  -u "$MONGO_ROOT_USER" -p "$MONGO_ROOT_PASSWORD" \
  --authenticationDatabase admin capstone_marketplace \
  --quiet --eval 'db.getCollectionInfos({name:"users"})[0].options.validator'
```
