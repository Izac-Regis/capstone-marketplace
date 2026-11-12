# ═══════════════════════════════════════════════════
# Capstone Marketplace – Backend Dockerfile
# Multi-stage build: Maven build → JRE runtime
# ═══════════════════════════════════════════════════

# ── Stage 1: Build ────────────────────────────────
FROM eclipse-temurin:21-jdk-alpine AS build

WORKDIR /app

# Dependências necessárias para o Maven Wrapper (download e extração da distribuição)
RUN apk add --no-cache unzip ca-certificates

# Copiar Maven wrapper e configuração
COPY .mvn/ .mvn/
COPY mvnw pom.xml ./

# Garantir permissão de execução e quebras de linha Unix
RUN sed -i 's/\r$//' mvnw .mvn/wrapper/maven-wrapper.properties && chmod +x mvnw

# Baixar dependências (cache layer)
RUN ./mvnw dependency:go-offline -B

# Copiar código-fonte
COPY src/ src/

# Build do projeto (skip tests no build da imagem)
RUN ./mvnw package -DskipTests -B

# ── Stage 2: Runtime ─────────────────────────────
FROM eclipse-temurin:21-jre-alpine AS runtime

WORKDIR /app

# Criar usuário não-root
RUN addgroup -g 1001 -S appgroup && \
    adduser -u 1001 -S appuser -G appgroup

# Copiar JAR do stage de build
COPY --from=build /app/target/*.jar app.jar

# Mudar para usuário não-root
USER appuser

# Expor porta
EXPOSE 8080

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
    CMD wget -qO- http://localhost:8080/api/actuator/health || exit 1

# Executar aplicação
ENTRYPOINT ["java", \
    "-XX:+UseContainerSupport", \
    "-XX:MaxRAMPercentage=75.0", \
    "-Djava.security.egd=file:/dev/./urandom", \
    "-jar", "app.jar"]
