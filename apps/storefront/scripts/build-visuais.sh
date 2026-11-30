#!/usr/bin/env bash
# Monta as versões do visual juntas, para a loja comparar (seletor no canto):
#   V2 (identidade Bradeco) na raiz, V1 (modelo BeautyNow) em /v1 e,
#   quando o JSON chegar, V3 em /v3 (VISUAIS_PRONTOS=1,2,3).
# Saída: dist-visuais/ (é a pasta que o Render publica).
set -euo pipefail
cd "$(dirname "$0")/.."

PRONTOS="${VISUAIS_PRONTOS:-1,2}"
rm -rf dist-visuais
mkdir -p dist-visuais

for v in ${PRONTOS//,/ }; do
  base=""
  if [ "$v" != "2" ]; then base="/v$v"; fi
  echo ">> visual $v em '${base:-/}'"
  rm -rf out .next
  STATIC_EXPORT=1 BASE_PATH="$base" \
    NEXT_PUBLIC_VISUAL="$v" NEXT_PUBLIC_VISUAIS_PRONTOS="$PRONTOS" NEXT_PUBLIC_SELETOR_VISUAL=1 \
    npx next build
  mkdir -p "dist-visuais$base"
  cp -r out/. "dist-visuais$base/"
done
echo ">> pronto: dist-visuais/"
