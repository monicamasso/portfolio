#!/bin/bash
# O arquivo que você EDITA é o investimento.html (versão completa, com valores, em monicamasso.com.br/investimento).
# Este script gera, a partir dele:
#   index.html    = página pública (monicamasso.com.br), SEM nenhum valor, com o botão "Pedir valores" (WhatsApp)
#   proposta.html = apenas redireciona para a página principal (links antigos de /proposta continuam funcionando)
# Rode sempre que mudar o investimento.html:   bash gerar-proposta.sh
# NÃO edite o index.html direto: ele é sobrescrito aqui.
cd "$(dirname "$0")" || exit 1
sed -E \
  -e 's|<html lang="pt-BR">|<html lang="pt-BR" class="proposta">|' \
  -e '/<meta name="robots" content="noindex, nofollow">/d' \
  -e 's|<head>|<head>\n<!-- ARQUIVO GERADO por gerar-proposta.sh a partir de investimento.html. Não edite aqui. -->|' \
  -e 's| \(casal: vídeo criativo unitário de R\$ 800\)||' \
  -e 's|preco: *"R\$[^"]*"|preco: ""|g' \
  -e 's|preco: *"[0-9]+%"|preco: ""|g' \
  -e 's|(og:url" content=")[^"]*"|\1https://monicamasso.com.br/"|' \
  investimento.html > index.html
cat > proposta.html <<'EOF'
<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="robots" content="noindex, nofollow">
<meta http-equiv="refresh" content="0; url=/">
<link rel="canonical" href="https://monicamasso.com.br/">
<title>Mônica Masso | Portfólio Creator</title>
<script>location.replace("/" + location.search + location.hash);</script>
</head>
<body><a href="/">Ir para o portfólio</a></body>
</html>
EOF
echo "index.html gerado: $(grep -c 'preco: ""' index.html) preços removidos, $(grep -c 'preco: "R\$' index.html) restantes"
