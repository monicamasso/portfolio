#!/bin/bash
# Coloca um número de versão novo nos arquivos do painel (admin e login).
# Assim o navegador sempre baixa a versão mais nova depois de cada publicação.
# Rode antes de publicar qualquer mudança no painel:   bash atualizar-versao.sh
cd "$(dirname "$0")" || exit 1
v=$(date +%Y%m%d%H%M)
for f in admin/index.html login/index.html; do
  sed -i -E "s#(src|href)=\"([^\"]+\.(js|css))(\?v=[0-9]+)?\"#\1=\"\2?v=$v\"#g" "$f"
  # links externos (CDN, Google Fonts) não recebem versão
  sed -i -E "s#(https?://[^\"]+)\?v=[0-9]+\"#\1\"#g" "$f"
done
echo "versão $v aplicada"
