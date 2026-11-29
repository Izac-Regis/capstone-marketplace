#!/usr/bin/env bash
set -euo pipefail

root_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

echo "== Backend (JaCoCo) =="
(
  cd "${root_dir}/backend"
  ./mvnw verify -Pcoverage -Dtest='!MarketplaceApplicationTests'
)

echo "== Frontend (Vitest/V8) =="
(
  cd "${root_dir}/frontend"
  npm run test:coverage
)
