/* =====================================================================
   ABA CAMPANHAS: igual ao seu Notion "Produção"
   Duas visões: Quadro (colunas por etapa, arrasta o card entre elas)
   e Tabela (todas as colunas ordenam ao clicar no cabeçalho).
   ===================================================================== */
(() => {
  const CAMPOS = ["campanha", "cliente", "tipo", "status", "etapa", "qtd", "valor", "prazo", "pagamento", "ativa", "favorita"];

  /* As cores seguem as do Notion */
  const COR = { cinza: "p-cinza", rosa: "p-rosa", roxo: "p-roxo", amarelo: "p-amarelo", azul: "p-azul", verde: "p-verde", vermelho: "p-vermelho", laranja: "p-laranja", marrom: "p-marrom" };
  /* Colunas do quadro e status: você edita no painel ("Editar colunas" e "Editar status").
     Cada item: [nome, cor, tipo]. A ordem dos status é a ordem usada para ordenar a tabela. */
  let ETAPAS = [], STATUS = [];
  const aplicarAjustes = () => {
    ETAPAS = P.ajustes.pegar("campanhas.etapas").map((x) => [x.nome, x.cor, x.tipo || "andamento"]);
    STATUS = P.ajustes.pegar("campanhas.status").map((x) => [x.nome, x.cor]);
  };
  const TIPOS = [["Reels Collab", "amarelo"], ["Reels sem Collab", "roxo"], ["UGC", "rosa"], ["Tiktok", "azul"], ["Tiktok Shop", "marrom"]];
  const PAGAMENTOS = [["Nada pago", "marrom"], ["50% pago", "amarelo"], ["Pago", "verde"]];
  const NOTAS = [["Emitida", "verde"], ["Emitir", "amarelo"], ["Não é necessário", "marrom"]];
  const CONTRATOS = [["Assinado", "verde"], ["Pendente de assinatura", "amarelo"], ["Não é necessário", "marrom"], ["Enviar", "cinza"]];
  const PRIORIDADES = [["Alta 🔥", "vermelho"], ["Média", "amarelo"], ["Baixa", "verde"]];
  const PLATAFORMAS = [["Storm", "verde"], ["Comû", "cinza"], ["MIS", "roxo"], ["Squid", "marrom"], ["SI", "amarelo"], ["Noovid", "rosa"], ["Creatify", "azul"], ["Whatsapp", "verde"], ["Instagram", "roxo"], ["E-mail", "amarelo"], ["Flip", "azul"], ["AllFluence", "rosa"], ["Creator ADS", "laranja"]];

  const cor = (lista, v) => COR[(lista.find((x) => x[0] === v) || [0, "cinza"])[1]];
  const pilula = (lista, v, bolinha = true) => (v ? `<span class="pilula ${bolinha ? "p-bolinha " : ""}${cor(lista, v)}">${P.esc(v)}</span>` : "");
  const pos = (lista, v) => { const i = lista.findIndex((x) => x[0] === v); return i < 0 ? 99 : i; };
  /* "Arquivado" (antes "Organização"): marcas que não responderam. Ficam fora de todas as contas. */
  const primeiraDoTipo = (t) => (ETAPAS.find((e) => e[2] === t) || [])[0];
  /* Em qual coluna o card fica: a dele; se a coluna não existe mais, vai para uma que faça sentido */
  const etapaDe = (x) => {
    if (ETAPAS.some((e) => e[0] === x.etapa)) return x.etapa;
    if (x.etapa === "Organização" || x.etapa === "Arquivado") return primeiraDoTipo("arquivada") || ETAPAS[0][0];
    if (x.ativa === false) return primeiraDoTipo("finalizada") || ETAPAS[ETAPAS.length - 1][0];
    return ETAPAS[0][0];
  };
  const tipoDe = (x) => (ETAPAS.find((e) => e[0] === etapaDe(x)) || [])[2] || "andamento";
  const arquivada = (x) => tipoDe(x) === "arquivada";
  const finalizada = (x) => tipoDe(x) === "finalizada";

  let camps = [], nomesMarcas = [], filtro = "todas", busca = "", visao = "quadro", ordem = { col: "prazo", dir: 1 }, el = null;
  let verTodosFinalizados = false;
  try { visao = localStorage.getItem("painel-campanhas-visao") || "quadro"; } catch (e) { /* ok */ }

  const COLUNAS = [
    { c: "favorita", t: "", val: (x) => (x.favorita ? 0 : 1) },
    { c: "campanha", t: "Campanha", val: (x) => P.normal(x.campanha) },
    { c: "etapa", t: "Etapa", val: (x) => pos(ETAPAS, etapaDe(x)) },
    { c: "status", t: "Status", val: (x) => pos(STATUS, x.status) },
    { c: "tipo", t: "Tipo", val: (x) => P.normal(x.tipo) },
    { c: "valor", t: "Cachê", val: (x) => P.num(x.valor), num: true },
    { c: "prazo", t: "Prazo", val: (x) => prazoAtual(x) || null },
    { c: "pagamento", t: "Pagamento", val: (x) => pos(PAGAMENTOS, x.pagamento) }
  ];

  function lista() {
    const b = P.normal(busca);
    return camps
      .filter((x) => filtro === "todas" || (filtro === "arquivadas" ? arquivada(x) : filtro === "ativas" ? !finalizada(x) && !arquivada(x) : finalizada(x)))
      .filter((x) => !b || [x.campanha, x.cliente, x.status, x.tipo, x.plataforma].some((v) => P.normal(v).includes(b)));
  }
  function ordenada() {
    const col = COLUNAS.find((c) => c.c === ordem.col) || COLUNAS[6];
    return lista().sort((a, z) => {
      const va = col.val(a), vz = col.val(z);
      if (va === null || vz === null) return va === vz ? 0 : va === null ? 1 : -1; /* sem prazo vai pro fim */
      const r = typeof va === "number" ? va - vz : String(va).localeCompare(String(vz), "pt");
      return r * ordem.dir || P.num(a.id) - P.num(z.id);
    });
  }

  /* Conteúdo já entregue: do status "Enviar para Aprovação" em diante (na ordem dos seus status) */
  const entregue = (x) => { const i = STATUS.findIndex((s) => s[0] === x.status), corte = STATUS.findIndex((s) => s[0] === "Enviar para Aprovação"); return i >= 0 && corte >= 0 && i >= corte; };
  /* "Entregue" no card: vale o seu tique (aqui ou no Calendário); sem tique, conta sozinho pelo status ou etapa */
  const entregou = (x) => { const k = `cal:prazo:${x.id}`; return k in ticks ? ticks[k] === true : entregue(x) || finalizada(x) || x.status === "Concluído" || x.status === "Entregue"; };
  /* ---------- Campanhas com mais de um vídeo ---------- */
  const extrasDe = (x) => (P.videosCamp ? P.videosCamp.extras(x) : []);
  const feitoExtra = (tipo, x, v) => { const k = `cal:${tipo}:${x.id}:v${v.n}`; return k in ticks ? ticks[k] === true : finalizada(x) || x.status === "Concluído"; };
  /* a próxima entrega que falta, entre todos os vídeos (com um vídeo só, é o prazo da campanha) */
  function prazoAtual(x) {
    const extras = extrasDe(x);
    if (!extras.length) return x.prazo;
    const faltam = [entregou(x) ? null : x.prazo, ...extras.map((v) => (feitoExtra("prazo", x, v) ? null : v.prazo))].filter(Boolean);
    return faltam.sort()[0] || null;
  }
  /* No card, uma linha por vídeo: o próximo passo dele, ou "entregue"/"postado" */
  function linhasVideos(x) {
    const linha = (nome, dados, feito) => {
      const passos = [["gravar", "dia_gravacao", "gravar", "video"], ["editar", "dia_edicao", "editar", "editar"], ["prazo", "prazo", "entrega", "calendario"], ["postar", "dia_postagem", "postar", "calendario"]]
        .filter(([t, campo]) => t !== "postar" || dados[campo] || feito(t));
      const ultimo = passos.map(([t]) => feito(t)).lastIndexOf(true), prox = passos[ultimo + 1];
      if (!prox) return `<span class="card-data card-feito">${P.ic("check", "ic-p")}${P.esc(nome)} ${passos[ultimo][0] === "postar" ? "postado" : "entregue"}</span>`;
      const quando = dados[prox[1]] ? " " + P.dataBR(dados[prox[1]]) : prox[0] !== "prazo" && dados.prazo ? ` (entrega ${P.dataBR(dados.prazo)})` : "";
      return `<span class="card-data">${P.ic(prox[3], "ic-p")}${P.esc(nome)}: ${prox[2]}${quando}</span>`;
    };
    return linha("vídeo 1", x, (t) => (t === "prazo" ? entregou(x) : feitoTique(t, x.id)))
      + extrasDe(x).map((v, i) => linha(P.videosCamp.nome(v, i), v, (t) => feitoExtra(t, x, v))).join("");
  }
  function etiquetaPrazo(x) {
    const prazo = prazoAtual(x);
    if (!prazo || finalizada(x) || arquivada(x) || x.status === "Concluído") return "";
    if (!extrasDe(x).length && (entregue(x) || entregou(x))) return "";
    const d = P.diasAte(prazo);
    if (d < 0) return `<span class="pilula p-vermelho">atrasada ${P.plural(-d, "dia", "dias")}</span>`;
    if (d === 0) return '<span class="pilula p-amarelo">vence hoje</span>';
    if (d === 1) return '<span class="pilula p-amarelo">vence amanhã</span>';
    if (d <= 3) return `<span class="pilula p-amarelo">vence em ${d} dias</span>`;
    return "";
  }
  const nome = (x) => `${x.emoji ? `<span class="emoji-card">${P.esc(x.emoji)}</span>` : ""}${P.esc(x.campanha || "(sem nome)")}`;

  /* ---------- Números do topo ---------- */
  function numeros() {
    const reais = camps.filter((x) => !x.exemplo && !arquivada(x));
    const nArquivadas = camps.filter((x) => !x.exemplo && arquivada(x)).length;
    const ativas = reais.filter((x) => !finalizada(x)).length;
    const total = reais.reduce((s, x) => s + P.num(x.valor), 0);
    const videos = reais.reduce((s, x) => s + P.num(x.qtd), 0);
    const parte = (x) => (x.pagamento === "Pago" ? 1 : x.pagamento === "50% pago" ? 0.5 : 0);
    const recebido = reais.reduce((s, x) => s + P.num(x.valor) * parte(x), 0);
    const receber = reais.filter((x) => x.pagamento === "Nada pago" || x.pagamento === "50% pago").reduce((s, x) => s + P.num(x.valor) * (1 - parte(x)), 0);
    return `<div class="numeros">
      <div class="numero"><span>Campanhas</span><strong>${reais.length}</strong>${nArquivadas ? `<small>+${P.plural(nArquivadas, "arquivada", "arquivadas")} (fora das contas)</small>` : ""}</div>
      <div class="numero"><span>Ativas</span><strong>${ativas}</strong></div>
      <div class="numero"><span>Valor total (cachês)</span><strong>${P.moeda(total)}</strong><small>ticket médio por vídeo ${P.moeda(P.divide(total, videos))}</small></div>
      ${finLinhas ? numeroDoFinanceiro() : `<div class="numero"><span>A receber</span><strong>${P.moeda(receber)}</strong><small>já recebido ${P.moeda(recebido)}</small></div>`}
    </div>`;
  }
  /* "A receber" e "já recebido" vêm do Financeiro, com a mesma conta de lá:
     a receber = tudo que ainda não foi recebido; já recebido = recebido nos fechamentos deste ano */
  function numeroDoFinanceiro() {
    const ano = String(new Date().getFullYear());
    const reais = finLinhas.filter((f) => !f.exemplo);
    const aReceber = reais.filter((f) => f.status !== "Recebido").reduce((s, f) => s + P.num(f.cache), 0);
    const recebidoAno = reais.filter((f) => f.status === "Recebido" && String(f.fechamento || "").slice(0, 4) === ano).reduce((s, f) => s + P.num(f.cache), 0);
    return `<div class="numero"><span>A receber</span><strong>${P.moeda(aReceber)}</strong><small>já recebido em ${ano}: ${P.moeda(recebidoAno)} (do Financeiro)</small></div>`;
  }

  /* ---------- Visão QUADRO ---------- */
  function card(x) {
    const varios = extrasDe(x).length > 0;
    const datas = [
      varios ? linhasVideos(x) : "",
      /* "Já gravado" / "Já editado" (ticado aqui ou no Calendário) aparece no lugar da data */
      varios ? "" : feitoTique("gravar", x.id) ? `<span class="card-data card-feito">${P.ic("check", "ic-p")}gravado</span>` : x.dia_gravacao ? `<span class="card-data">${P.ic("video", "ic-p")}gravar ${P.dataBR(x.dia_gravacao)}</span>` : "",
      varios ? "" : feitoTique("editar", x.id) ? `<span class="card-data card-feito">${P.ic("check", "ic-p")}editado</span>` : x.dia_edicao ? `<span class="card-data">${P.ic("editar", "ic-p")}editar ${P.dataBR(x.dia_edicao)}</span>` : "",
      varios ? "" : feitoTique("postar", x.id) ? `<span class="card-data card-feito">${P.ic("check", "ic-p")}postado${x.dia_postagem ? " " + P.dataBR(x.dia_postagem) : ""}</span>` : x.dia_postagem ? `<span class="card-data">${P.ic("calendario", "ic-p")}postar ${P.dataBR(x.dia_postagem)}</span>` : "",
      x.dia_nf && x.nota_fiscal !== "Emitida" ? `<span class="card-data">${P.ic("calendario", "ic-p")}emitir NF ${P.dataBR(x.dia_nf)}</span>` : "",
      varios ? "" : entregou(x) ? `<span class="card-data card-feito">${P.ic("check", "ic-p")}entregue</span>` : x.prazo ? `<span class="card-data">${P.ic("calendario", "ic-p")}entrega ${P.dataBR(x.prazo)}</span>` : "",
      x.pagamento === "Pago" ? `<span class="card-data card-feito">${P.ic("check", "ic-p")}pago</span>` : x.pagamento === "50% pago" ? `<span class="card-data card-feito">${P.ic("check", "ic-p")}50% pago</span>${x.previsao_pagamento ? `<span class="card-data">${P.ic("maleta", "ic-p")}restante ${P.dataBR(x.previsao_pagamento)}</span>` : ""}` : x.previsao_pagamento ? `<span class="card-data">${P.ic("maleta", "ic-p")}pagamento ${P.dataBR(x.previsao_pagamento)}</span>` : ""
    ].join("");
    return `<div class="card-camp${x.favorita ? " favorita" : ""}" draggable="true" data-id="${x.id}" tabindex="0">
      <div class="card-nome">${nome(x)}${P.seloExemplo(x)}</div>
      <div class="card-pilulas"><span class="pilula-troca" data-troca-status title="Trocar o status" tabindex="0">${pilula(STATUS, x.status) || '<span class="pilula p-bolinha p-cinza">Sem status</span>'}</span>${etiquetaPrazo(x)}</div>
      ${datas ? `<div class="card-datas">${datas}</div>` : ""}
      ${P.num(x.valor) ? `<div class="card-valor">${P.moeda(x.valor)}</div>` : ""}
    </div>`;
  }
  function menuStatus(ancora, x) {
    document.querySelectorAll(".menu-status").forEach((m) => m.remove());
    const menu = document.createElement("div");
    menu.className = "menu-status";
    menu.innerHTML = STATUS.map((s) => `<button type="button" class="menu-status-op${s[0] === x.status ? " atual" : ""}" data-s="${P.esc(s[0])}">${pilula(STATUS, s[0])}${s[0] === x.status ? P.ic("check", "ic-p") : ""}</button>`).join("");
    document.body.appendChild(menu);
    const r = ancora.getBoundingClientRect(), h = menu.offsetHeight, w = menu.offsetWidth;
    menu.style.left = Math.max(8, Math.min(r.left, window.innerWidth - w - 8)) + "px";
    menu.style.top = (r.bottom + 4 + h > window.innerHeight ? Math.max(8, r.top - h - 4) : r.bottom + 4) + "px";
    const fechar = () => { menu.remove(); document.removeEventListener("mousedown", fora, true); document.removeEventListener("keydown", tecla, true); };
    const fora = (e) => { if (!menu.contains(e.target)) fechar(); };
    const tecla = (e) => { if (e.key === "Escape") fechar(); };
    document.addEventListener("mousedown", fora, true);
    document.addEventListener("keydown", tecla, true);
    menu.addEventListener("click", async (e) => {
      const b = e.target.closest("[data-s]");
      if (!b) return;
      const novo = b.dataset.s;
      fechar();
      if (novo === x.status) return;
      if (await P.gravar("campanhas", { status: novo }, x.id)) { x.status = novo; desenhar(); }
    });
  }
  function quadro() {
    const l = lista();
    const colunas = ETAPAS;
    return `<div class="quadro">${colunas.map(([e, c]) => {
      let itens = ordenarColuna(e, l.filter((x) => etapaDe(x) === e));
      const total = itens.length;
      const corta = e === primeiraDoTipo("finalizada") && !verTodosFinalizados && total > 12;
      if (corta) itens = itens.slice(0, 12);
      return `<section class="coluna col-${c}" data-etapa="${P.esc(e)}">
        <div class="coluna-topo"><span class="pilula ${COR[c]}">${P.esc(e)}</span><small>${total}</small></div>
        <div class="coluna-cards">${itens.map(card).join("")}</div>
        ${corta ? `<button type="button" class="coluna-mais" data-ver-todos>Ver mais ${total - 12}</button>` : ""}
        <button type="button" class="coluna-nova" data-nova="${P.esc(e)}">${P.ic("mais", "ic-p")}Nova</button>
      </section>`;
    }).join("")}</div>`;
  }

  /* ---------- Visão TABELA ---------- */
  function tabela() {
    const cab = `<tr>${COLUNAS.map((c) => {
      const ativa = ordem.col === c.c;
      const seta = ativa ? (ordem.dir === 1 ? "▲" : "▼") : "↕";
      return `<th${c.num ? ' class="num"' : ""} aria-sort="${ativa ? (ordem.dir === 1 ? "ascending" : "descending") : "none"}"><button type="button" class="th-ordena${ativa ? " ativa" : ""}" data-col="${c.c}" aria-label="Ordenar por ${c.c === "favorita" ? "destaque" : c.t}">${c.c === "favorita" ? P.ic("estrela", "ic-p") : P.esc(c.t)}<span class="seta" aria-hidden="true">${seta}</span></button></th>`;
    }).join("")}</tr>`;
    const linhas = ordenada().map((x) => `<tr class="clicavel${x.favorita ? " favorita" : ""}" data-id="${x.id}">
      <td style="width:36px"><button type="button" class="bt bt-icone estrela${x.favorita ? " ligada" : ""}" data-estrela aria-label="${x.favorita ? "Tirar destaque" : "Destacar campanha"}" aria-pressed="${!!x.favorita}">${P.ic("estrela", "ic-p")}</button></td>
      <td><b style="font-weight:500">${nome(x)}</b>${P.seloExemplo(x)}</td>
      <td>${pilula(ETAPAS, etapaDe(x), false)}</td>
      <td>${pilula(STATUS, x.status)}</td>
      <td>${pilula(TIPOS, x.tipo, false)}</td>
      <td class="num">${P.moeda(x.valor)}</td>
      <td style="white-space:nowrap">${prazoAtual(x) ? P.dataBR(prazoAtual(x)) : `<span class="fraco">${extrasDe(x).length && x.prazo ? "tudo entregue" : "sem prazo"}</span>`} ${etiquetaPrazo(x)}</td>
      <td>${pilula(PAGAMENTOS, x.pagamento, false)}</td>
    </tr>`).join("");
    return `<div class="tabela-rolagem"><table class="tabela"><thead>${cab}</thead>
      <tbody>${linhas || `<tr><td colspan="8" class="vazio">${camps.length ? "Nenhuma campanha com esse filtro." : "Nenhuma campanha ainda. Clique em \"Adicionar campanha\"."}</td></tr>`}</tbody></table></div>`;
  }

  function desenhar() {
    P.$("#numerosCamp", el).innerHTML = numeros();
    const conta = { todas: camps.length, ativas: camps.filter((x) => !finalizada(x) && !arquivada(x)).length, finalizadas: camps.filter(finalizada).length, arquivadas: camps.filter(arquivada).length };
    P.$("#chipsCamp", el).innerHTML = [["todas", "Todas"], ["ativas", "Ativas"], ["finalizadas", "Finalizadas"], ["arquivadas", "Arquivadas"]].map(([v, t]) =>
      `<button type="button" class="chip" data-filtro="${v}" aria-pressed="${filtro === v}">${t} <small>${conta[v]}</small></button>`).join("");
    P.$("#visoesCamp", el).innerHTML = [["quadro", "Quadro"], ["tabela", "Tabela"]].map(([v, t]) =>
      `<button type="button" class="sub-aba" data-visao="${v}" aria-selected="${visao === v}">${t}</button>`).join("");
    P.$("#conteudoCamp", el).innerHTML = visao === "quadro" ? quadro() : tabela();
    P.$("#caixaCamp", el).classList.toggle("caixa-quadro", visao === "quadro");
  }

  /* ---------- Formulário ---------- */
  /* Campos da condição de pagamento (iguais aos do Financeiro). Com mais de uma parcela,
     mostra as parcelas e deixa mudar só a condição; cada parcela se ajusta no Financeiro. */
  function camposCondicao(F, fin) {
    if (!F) return [];
    const lista = fin.length > 1 ? [{ tipo: "html", r: "Parcelas no Financeiro", html: `<div class="fin-resumo">${fin.map((f) => {
      const cond = F.textoPrazo(f);
      return `<div class="fin-resumo-linha">${F.pilulaParcela(f.parcela)}${cond ? `<span class="fraco">${P.esc(cond)}</span>` : ""}
        <span class="direita">${f.receber_ate ? "até " + P.dataBR(f.receber_ate) : ""} ${P.esc(P.moeda(f.cache))} <span class="pilula ${F.recebidoDe(f) ? "p-verde" : "p-azul"} p-bolinha">${P.esc(f.status || "Em andamento")}</span></span></div>`;
    }).join("")}</div>` }]
      : [{ n: "_parcela", r: "Parcela", tipo: "pilulas", meia: true, opcoes: F.PARCELAS.map(([v, t]) => [v, t, v ? "p-amarelo" : "p-cinza"]) }];
    return [
      { tipo: "secao", r: "Condição de pagamento (a mesma do Financeiro)" },
      ...lista,
      { n: "_prazo_dias", r: "Prazo em dias", tipo: "numero", meia: true, ajuda: "Ex: 60, 90 (deixe 0 se não tiver)" },
      { n: "_prazo_apos", r: "Contados a partir de", tipo: "pilulas", livre: true, meia: true, opcoes: [["", "Vazio", ""], ...F.APOS.map((a) => [a, a, "p-azul"])] },
      { n: "_prazo_base", r: "Data de início da contagem", tipo: "data", meia: true, ajuda: "O dia em que isso aconteceu (ex.: término 30/11)" },
      { n: "_prazo_obs", r: "Observação do pagamento", meia: true },
      { n: "_prazo_fim_mes", r: "Paga no último dia do mês", tipo: "caixinha" }
    ];
  }

  async function abrirForm(x = null, etapaInicial = null) {
    /* Instagram e e-mail ficam na aba Marcas: busca a marca desta campanha para mostrar aqui */
    const marca = x && P.marcasSync ? await P.marcasSync.acharDeCampanha(x) : null;
    /* opções coloridas: [valor, texto, cor] (as cores são as do seu Notion) */
    const op = (l) => [["", "Vazio", ""], ...l.map(([v, c]) => [v, v, COR[c] || "p-cinza"])];
    /* Condição de pagamento: a mesma do Financeiro (lê de lá e grava lá) */
    const F = P.financeiro || null;
    const fin = x && F ? await F.ligados(x.id) : [];
    const base = fin.find((f) => !F.recebidoDe(f)) || fin[0] || {};
    const valoresFin = { _parcela: base.parcela || "", _prazo_dias: base.prazo_dias || "", _prazo_apos: base.prazo_apos || "", _prazo_base: base.prazo_base || "", _prazo_fim_mes: !!base.prazo_fim_mes, _prazo_obs: base.prazo_obs || "" };
    P.formulario({
      titulo: x ? "Editar campanha" : "Adicionar campanha",
      valores: x ? { ...x, ...valoresFin, etapa: etapaDe(x), _gravado: feitoTique("gravar", x.id), _editado: feitoTique("editar", x.id), _postado: feitoTique("postar", x.id), _entregue: entregou(x), _nf_emitida: x.nota_fiscal === "Emitida", _instagram: (marca && marca.instagram) || "", _email: (marca && marca.email) || "", telefone: x.telefone || (marca && marca.telefone) || "" } : { etapa: etapaInicial || ETAPAS[0][0], status: "Aguardando Produtos", qtd: 1, pagamento: "Nada pago", favorita: false },
      campos: [
        { tipo: "secao", r: "Marca" },
        { n: "campanha", r: "Campanha / marca", obrig: true },
        { n: "emoji", r: "Emoji do card (opcional)", meia: true },
        { n: "cliente", r: "Cliente (opcional)", meia: true, lista: nomesMarcas },
        { n: "plataforma", r: "Plataforma de abordagem", tipo: "pilulas", livre: true, meia: true, opcoes: op(PLATAFORMAS) },
        { n: "telefone", r: "Telefone / WhatsApp", tipo: "tel", meia: true },
        { n: "_instagram", r: "Instagram da marca", meia: true, ajuda: "Vai sozinho para a aba Marcas" },
        { n: "_email", r: "E-mail da marca", tipo: "email", meia: true, ajuda: "Vai sozinho para a aba Marcas" },
        { n: "tipo", r: "Tipo de conteúdo", tipo: "pilulas", meia: true, opcoes: op(TIPOS) },
        { n: "prioridade", r: "Prioridade", tipo: "pilulas", meia: true, opcoes: op(PRIORIDADES) },
        { tipo: "secao", r: "Andamento" },
        { n: "etapa", r: "Etapa (coluna do quadro)", tipo: "pilulas", meia: true, opcoes: ETAPAS.map(([v, c]) => [v, v, COR[c] || "p-cinza"]) },
        { n: "status", r: "Status", tipo: "pilulas", meia: true, opcoes: STATUS.map(([v, c]) => [v, v, "p-bolinha " + (COR[c] || "p-cinza")]) },
        { tipo: "secao", r: "Valores e pagamento" },
        { n: "valor", r: "Cachê (R$)", tipo: "dinheiro", meia: true },
        { n: "permuta", r: "Valor da permuta (R$)", tipo: "dinheiro", meia: true },
        { n: "qtd", r: "Quantidade de vídeos", tipo: "numero", meia: true },
        { n: "pagamento", r: "Pagamento", tipo: "pilulas", meia: true, opcoes: op(PAGAMENTOS) },
        { n: "nota_fiscal", r: "Nota fiscal", tipo: "pilulas", meia: true, opcoes: op(NOTAS) },
        { n: "contrato", r: "Contrato", tipo: "pilulas", meia: true, opcoes: op(CONTRATOS) },
        ...camposCondicao(F, fin),
        /* Datas por Status: estes campos sobem para logo abaixo do Status (ver datasPorStatus) */
        { n: "dia_gravacao", r: "Dia da gravação", tipo: "data", meia: true },
        { n: "_gravado", r: "Já gravado", tipo: "caixinha" },
        { n: "dia_edicao", r: "Dia da edição", tipo: "data", meia: true },
        { n: "_editado", r: "Já editado", tipo: "caixinha" },
        { n: "dia_postagem", r: "Dia da postagem", tipo: "data", meia: true },
        { n: "_postado", r: "Já foi postado", tipo: "caixinha" },
        { n: "dia_nf", r: "Dia para emitir a NF", tipo: "data", meia: true },
        { n: "_nf_emitida", r: "NF já emitida", tipo: "caixinha" },
        { n: "previsao_pagamento", r: "Pagamento previsto (Receber até)", tipo: "data", meia: true, ajuda: F ? "Calculada sozinha quando tem prazo e data de início" : "" },
        { tipo: "secao", r: "Entrega" },
        { n: "prazo", r: "Prazo de entrega", tipo: "data", meia: true },
        { n: "_entregue", r: "Entregue", tipo: "caixinha" },
        { tipo: "secao", r: "Anotações" },
        { n: "obs", r: "Briefing, roteiro e links", tipo: "area", ajuda: x && x.notion_url ? `Veio do Notion: <a href="${P.esc(x.notion_url)}" target="_blank" rel="noopener">abrir o card original</a>` : "" },
        { n: "favorita", r: "Destacar com estrela", tipo: "caixinha" }
      ],
      salvar: async (dados) => {
        /* "Já gravado" e "Já editado" não vão na tabela campanhas: viram tiques (os mesmos do Calendário) */
        const gravado = dados._gravado, editado = dados._editado, postado = dados._postado, entregouMarcado = dados._entregue;
        delete dados._entregue;
        const nfEmitida = !!dados._nf_emitida, nfAntes = !!(x && x.nota_fiscal === "Emitida");
        delete dados._gravado; delete dados._editado; delete dados._postado; delete dados._nf_emitida;
        /* "NF já emitida" só mexe na Nota fiscal quando você mudou a caixinha */
        if (nfEmitida !== nfAntes) dados.nota_fiscal = nfEmitida ? "Emitida" : "Emitir";
        /* banco ainda sem as colunas novas: não quebra o salvar, só avisa */
        if (!temColunasNovas()) {
          if (dados.dia_postagem || dados.dia_nf) P.toast("A data de postagem/NF ainda não pode ser salva: rode o banco.sql no Supabase", true);
          delete dados.dia_postagem; delete dados.dia_nf;
        }
        const contatoMarca = { instagram: dados._instagram, email: dados._email };
        delete dados._instagram; delete dados._email;
        /* a condição de pagamento vai para o Financeiro (não fica na tabela campanhas) */
        let cond = null;
        if (F) {
          cond = {};
          Object.keys(dados).filter((k) => /^_(parcela|prazo_)/.test(k)).forEach((k) => { cond[k.slice(1)] = dados[k]; delete dados[k]; });
          if (!("parcela" in cond)) delete cond.parcela; /* com várias parcelas, cada uma é ajustada no Financeiro */
          const calculado = F.calcularPrazo(cond.prazo_base, cond.prazo_dias, cond.prazo_fim_mes);
          if (calculado) dados.previsao_pagamento = calculado;
        }
        dados.ativa = (ETAPAS.find((e) => e[0] === dados.etapa) || [])[2] !== "finalizada" && (ETAPAS.find((e) => e[0] === dados.etapa) || [])[2] !== "arquivada";
        let ok, id = x ? x.id : null;
        /* os outros vídeos vão primeiro: se não salvar, a ficha continua aberta e nada se perde */
        if (x && !(await salvarVideos(x.id))) return false;
        if (x) ok = await P.gravar("campanhas", dados, x.id);
        else {
          /* campanha nova: guarda o número dela para ligar ao Financeiro */
          try {
            const { data, error } = await banco.from("campanhas").insert(dados).select("id").single();
            if (error) throw error;
            id = data.id; ok = true;
          } catch (e) { P.toast(P.erroAmigavel(e, "campanhas"), true); ok = false; }
        }
        if (ok) {
          P.toast(x ? "Campanha atualizada" : "Campanha adicionada");
          await salvarTique("gravar", id, !!gravado);
          await salvarTique("editar", id, !!editado);
          await salvarTique("postar", id, !!postado);
          if (!x) await salvarVideos(id);
          await salvarTiquesVideos(id);
          /* com vários vídeos, o Status passa a ser do vídeo da vez: o Entregue do Vídeo 1 fica gravado à parte */
          if (videosFicha.lista.length) await salvarTique("prazo", id, !!entregouMarcado, true);
          else if (x ? entregou({ ...x, ...dados }) !== !!entregouMarcado : !!entregouMarcado) await salvarTique("prazo", id, !!entregouMarcado, true);
          await salvarPostagens(dados.campanha);
          /* a marca desta campanha entra (ou se atualiza) na aba Marcas */
          if (P.marcasSync) await P.marcasSync.daCampanha({ ...(x || {}), ...dados, id }, contatoMarca);
          /* cachê ou previsão de pagamento preenchidos: aparece sozinha no Financeiro */
          if (P.financeiro) await P.financeiro.sincronizarCampanha({ ...(x || {}), ...dados, id }, cond);
          await carregar(); desenhar();
        }
        return ok;
      },
      apagar: x ? async () => { const ok = await P.apagar("campanhas", x.id, `Apagar a campanha ${x.campanha || ""}?`); if (ok) { await carregar(); desenhar(); } return ok; } : null
    });
    prepararVideos(x);
    datasPorStatus();
    await outrasPostagens(x);
    contarDiasUteis();
    /* anotações grandes ficam com mais espaço */
    const area = document.querySelector('#formJanela textarea[name="obs"]');
    if (area) { area.style.minHeight = "160px"; area.closest(".janela").classList.add("larga"); }
  }

  /* ---------- Datas conforme o Status ----------
     Ao escolher o Status, a data daquele momento aparece logo abaixo dele. As outras ficam
     guardadas (e continuam no Calendário); um resumo mostra o que já foi registrado. */
  const DATAS_STATUS = [
    { quando: /gravar/, campo: "dia_gravacao", feito: "_gravado", nome: "gravação" },
    { quando: /^(editar|enviar para edicao|aguardando edicao)$/, campo: "dia_edicao", feito: "_editado", nome: "edição" },
    { quando: /^postar$/, campo: "dia_postagem", feito: "_postado", nome: "postagem" },
    { quando: /emitir nf/, campo: "dia_nf", feito: "_nf_emitida", nome: "NF" },
    { quando: /aguardando pagamento/, campo: "previsao_pagamento", feito: null, nome: "pagamento previsto" }
  ];
  const temColunasNovas = () => !camps.length || "dia_postagem" in camps[0];

  function datasPorStatus() {
    const janela = document.querySelector("#formJanela");
    const status = janela && janela.elements.status;
    if (!status) return;
    const bloco = document.createElement("div");
    bloco.className = "datas-status";
    status.closest(".campo").after(bloco);
    const grupos = DATAS_STATUS.map((d) => {
      const g = document.createElement("div");
      g.className = "datas-grupo";
      g.appendChild(janela.elements[d.campo].closest(".campo"));
      if (d.feito) g.appendChild(janela.elements[d.feito].closest("label"));
      bloco.appendChild(g);
      return g;
    });
    const resumo = document.createElement("p");
    resumo.className = "datas-resumo";
    bloco.appendChild(resumo);
    /* Seção Entrega em cartões: Prazo de entrega e, quando o conteúdo é Reels ou TikTok,
       Dia da postagem (que então sai de baixo do Status e fica sempre à mostra aqui) */
    const iPost = DATAS_STATUS.findIndex((d) => d.campo === "dia_postagem");
    const grupoPost = grupos[iPost];
    const campoPrazo = janela.elements.prazo && janela.elements.prazo.closest(".campo");
    let cartaoPost = null;
    if (campoPrazo) {
      const cartoes = document.createElement("div");
      cartoes.className = "entrega-cartoes";
      campoPrazo.before(cartoes);
      const cartaoPrazo = document.createElement("div");
      cartaoPrazo.className = "entrega-cartao";
      cartaoPrazo.innerHTML = `<div class="entrega-titulo">${P.ic("calendario", "ic-p")}Prazo de entrega</div>`;
      cartaoPrazo.appendChild(campoPrazo);
      if (janela.elements._entregue) cartaoPrazo.appendChild(janela.elements._entregue.closest("label"));
      cartaoPost = document.createElement("div");
      cartaoPost.className = "entrega-cartao";
      cartaoPost.innerHTML = `<div class="entrega-titulo">${P.ic("calendario", "ic-p")}Dia da postagem</div>`;
      cartoes.append(cartaoPrazo, cartaoPost);
    }
    const tipoCampo = janela.elements.tipo;
    if (campoPrazo) montarVideos({ janela, cartoes: janela.querySelector(".entrega-cartoes"), bloco, grupos, mudou: () => mostrar() });
    const arrumarEntrega = () => {
      if (!cartaoPost) return;
      const postavel = /reels|tiktok/.test(P.normal(tipoCampo ? tipoCampo.value : ""));
      if (postavel && !grupoPost.dataset.entrega) { grupoPost.dataset.entrega = "1"; cartaoPost.appendChild(grupoPost); }
      if (!postavel && grupoPost.dataset.entrega) { delete grupoPost.dataset.entrega; (grupos[iPost + 1] || resumo).before(grupoPost); }
      cartaoPost.hidden = !postavel;
      janela.classList.toggle("sem-postagem", !postavel); /* esconde também a postagem dos outros vídeos */
    };
    const mostrar = () => {
      arrumarEntrega();
      const atual = P.normal(status.value);
      let algum = false;
      DATAS_STATUS.forEach((d, i) => {
        if (grupos[i].dataset.entrega) { grupos[i].hidden = false; return; }
        const vale = d.quando.test(atual); grupos[i].hidden = !vale; algum = algum || vale;
      });
      const outras = DATAS_STATUS.filter((d, i) => !grupos[i].dataset.entrega && grupos[i].hidden && janela.elements[d.campo].value)
        .map((d) => `${d.nome} ${P.dataBR(janela.elements[d.campo].value)}`);
      resumo.textContent = outras.length ? `Já registrado: ${outras.join(" · ")}` : "";
      resumo.hidden = !outras.length;
      bloco.hidden = !algum && !outras.length;
    };
    janela.closest(".janela").addEventListener("click", (e) => { if (e.target.closest("[data-valor]") || e.target.closest(".escolha-op")) setTimeout(mostrar, 0); });
    janela.addEventListener("click", () => setTimeout(mostrar, 0));
    mostrar();
  }

  /* ---------- Vários vídeos na mesma campanha ----------
     Com um vídeo só, a seção Entrega fica como sempre, com o botão "Outro vídeo".
     Com dois ou mais, vira um bloco por vídeo: gravação, edição, entrega (e postagem). */
  const PASSOS_VIDEO = [["gravar", "dia_gravacao", "Gravação", "Já gravado", "video"], ["editar", "dia_edicao", "Edição", "Já editado", "editar"], ["prazo", "prazo", "Prazo de entrega", "Entregue", "calendario"], ["postar", "dia_postagem", "Dia da postagem", "Já foi postado", "calendario"]];
  let videosFicha = { prox: 2, lista: [] }, videosAntes = "", tiquesVideos = {}, tiquesAntes = {};

  function prepararVideos(x) {
    videosFicha = JSON.parse(JSON.stringify((x && x._videos) || { prox: 2, lista: [] }));
    videosAntes = JSON.stringify(videosFicha);
    tiquesVideos = {};
    videosFicha.lista.forEach((v) => PASSOS_VIDEO.forEach(([t]) => { tiquesVideos[`${t}:${v.n}`] = feitoExtra(t, x, v); }));
    tiquesAntes = { ...tiquesVideos };
  }

  function montarVideos({ janela, cartoes, bloco, grupos, mudou }) {
    const secao = cartoes.previousElementSibling; /* o título "Entrega" */
    const v1 = document.createElement("div");
    v1.className = "video-bloco";
    v1.innerHTML = `<div class="video-topo"><b>vídeo 1</b></div>`;
    cartoes.before(v1);
    v1.appendChild(cartoes);
    /* cartões de gravação e edição do Vídeo 1: só aparecem quando há mais de um vídeo */
    const cartoesV1 = [0, 1].map((i) => {
      const k = document.createElement("div");
      k.className = "entrega-cartao";
      k.innerHTML = `<div class="entrega-titulo">${P.ic(PASSOS_VIDEO[i][4], "ic-p")}${PASSOS_VIDEO[i][2]}</div>`;
      return k;
    });
    cartoes.prepend(...cartoesV1);
    const outros = document.createElement("div");
    outros.className = "videos-outros";
    v1.after(outros);

    const desenharVideos = () => {
      const varios = videosFicha.lista.length > 0;
      if (secao && secao.classList.contains("form-secao")) secao.textContent = varios ? "Vídeos" : "Entrega";
      v1.classList.toggle("sozinho", !varios);
      cartoesV1.forEach((k, i) => {
        k.hidden = !varios;
        if (varios) { grupos[i].dataset.entrega = "1"; k.appendChild(grupos[i]); } else delete grupos[i].dataset.entrega;
      });
      if (!varios) bloco.prepend(grupos[0], grupos[1]);
      outros.innerHTML = videosFicha.lista.map((v, i) => `<div class="video-bloco" data-n="${v.n}">
          <div class="video-topo"><input type="text" value="${P.esc(P.videosCamp.nome(v, i))}" data-v="nome" aria-label="Nome do vídeo ${i + 2}"><button type="button" class="bt bt-icone" data-tirar-video aria-label="Tirar este vídeo" title="Tirar este vídeo">×</button></div>
          <div class="entrega-cartoes">${PASSOS_VIDEO.map(([t, campo, nomeCampo, feito, icone]) => `<div class="entrega-cartao${t === "postar" ? " so-postagem" : ""}">
            <div class="entrega-titulo">${P.ic(icone, "ic-p")}${nomeCampo}</div>
            <div class="campo"><input type="date" value="${P.esc(String(v[campo] || "").slice(0, 10))}" data-v="${campo}" aria-label="${nomeCampo} do vídeo ${i + 2}"></div>
            <label class="campo-check"><input type="checkbox" data-t="${t}"${tiquesVideos[`${t}:${v.n}`] ? " checked" : ""}> ${feito}</label>
          </div>`).join("")}</div>
        </div>`).join("") + `<button type="button" class="bt" data-mais-video>${P.ic("mais", "ic-p")}Outro vídeo</button>`;
      mudou();
    };
    outros.addEventListener("input", (e) => {
      const caixa = e.target.closest("[data-n]"), v = caixa && videosFicha.lista.find((y) => y.n === Number(caixa.dataset.n));
      if (!v) return;
      if (e.target.dataset.v) v[e.target.dataset.v] = e.target.dataset.v === "nome" ? e.target.value : e.target.value || null;
      if (e.target.dataset.t) tiquesVideos[`${e.target.dataset.t}:${v.n}`] = e.target.checked;
    });
    outros.addEventListener("click", (e) => {
      if (e.target.closest("[data-mais-video]")) {
        const n = videosFicha.prox || 2;
        /* o Vídeo 1 já entregue também já foi gravado e editado */
        if (!videosFicha.lista.length && janela.elements._entregue.checked) { janela.elements._gravado.checked = true; janela.elements._editado.checked = true; }
        videosFicha.lista.push({ n, nome: `vídeo ${videosFicha.lista.length + 2}`, dia_gravacao: null, dia_edicao: null, prazo: null, dia_postagem: null });
        videosFicha.prox = n + 1;
        const qtd = janela.elements.qtd;
        if (qtd && P.num(qtd.value) < videosFicha.lista.length + 1) qtd.value = videosFicha.lista.length + 1;
        return desenharVideos();
      }
      const tirar = e.target.closest("[data-tirar-video]");
      if (tirar) {
        const n = Number(tirar.closest("[data-n]").dataset.n), v = videosFicha.lista.find((y) => y.n === n);
        const temAlgo = PASSOS_VIDEO.some(([t, campo]) => v[campo] || tiquesVideos[`${t}:${n}`]);
        if (temAlgo && !confirm("Tirar este vídeo e as datas dele?")) return;
        videosFicha.lista = videosFicha.lista.filter((y) => y.n !== n);
        desenharVideos();
      }
    });
    /* atalho no começo da ficha, em Andamento: cria o vídeo e leva até ele */
    const atalho = document.createElement("div");
    atalho.className = "atalho-video";
    atalho.innerHTML = `<button type="button" class="bt">${P.ic("mais", "ic-p")}Outro vídeo</button><span class="ajuda">Para campanhas com mais de um vídeo, cada um com suas datas</span>`;
    bloco.after(atalho);
    atalho.querySelector("button").addEventListener("click", () => {
      outros.querySelector("[data-mais-video]").click();
      v1.scrollIntoView({ block: "start", behavior: "smooth" });
    });
    /* espera o resto da ficha ficar pronto para o primeiro desenho */
    setTimeout(desenharVideos, 0);
  }

  async function salvarVideos(id) {
    if (JSON.stringify(videosFicha) === videosAntes) return true;
    if (!videosLidos) { P.toast("Não consegui ler os vídeos antes. Recarregue a página e tente de novo.", true); return false; }
    const ok = await P.videosCamp.salvar(id, videosFicha);
    if (ok) videosAntes = JSON.stringify(videosFicha);
    return ok;
  }
  async function salvarTiquesVideos(id) {
    for (const v of videosFicha.lista) for (const [t] of PASSOS_VIDEO) {
      const k = `${t}:${v.n}`;
      if (!!tiquesVideos[k] !== !!tiquesAntes[k]) await salvarTique(t, `${id}:v${v.n}`, !!tiquesVideos[k], true);
    }
  }

  /* ---------- Várias postagens ----------
     A ficha guarda a data principal; as outras viram cartões "Postar" no Calendário
     (mesma marca da campanha), e aparecem aqui para ticar, mudar ou apagar. */
  let postagens = [], postagensApagadas = [];
  const marcaDaCampanha = (nomeCamp) => String(nomeCamp || "").trim();

  async function outrasPostagens(x) {
    postagens = []; postagensApagadas = [];
    const janela = document.querySelector("#formJanela");
    const campo = janela && janela.elements.dia_postagem;
    if (!campo) return;
    if (x && marcaDaCampanha(x.campanha)) {
      const lidas = await P.ler("calendario", (q) => q.select("*").eq("tipo", "postar").eq("marca", marcaDaCampanha(x.campanha)));
      postagens = (lidas || []).sort((a, b) => String(a.data).localeCompare(String(b.data)))
        .map((i) => ({ id: i.id, data: String(i.data).slice(0, 10), titulo: i.titulo || "", feito: i.status === "feito" }));
    }
    const caixa = document.createElement("div");
    caixa.className = "postagens";
    campo.closest(".datas-grupo").appendChild(caixa);
    const desenharPostagens = () => {
      caixa.innerHTML = postagens.map((p, i) => `<div class="postagem" data-i="${i}">
          <input type="date" value="${P.esc(p.data)}" data-p="data" aria-label="Data da postagem ${i + 2}">
          <input type="text" value="${P.esc(p.titulo)}" data-p="titulo" placeholder="ex.: vídeo ${i + 2}" aria-label="Detalhe da postagem ${i + 2}">
          <label class="campo-check"><input type="checkbox" data-p="feito"${p.feito ? " checked" : ""}> Postado</label>
          <button type="button" class="bt bt-icone" data-tirar aria-label="Apagar esta postagem">×</button>
        </div>`).join("") + `<button type="button" class="bt" data-mais-postagem>${P.ic("mais", "ic-p")}Outra postagem</button>`;
    };
    caixa.addEventListener("input", (e) => {
      const linha = e.target.closest(".postagem"), k = e.target.dataset.p;
      if (linha && k) postagens[Number(linha.dataset.i)][k] = k === "feito" ? e.target.checked : e.target.value;
    });
    caixa.addEventListener("click", (e) => {
      if (e.target.closest("[data-mais-postagem]")) { postagens.push({ id: null, data: P.hoje(), titulo: `vídeo ${postagens.length + 2}`, feito: false }); return desenharPostagens(); }
      if (e.target.closest("[data-tirar]")) {
        const [fora] = postagens.splice(Number(e.target.closest(".postagem").dataset.i), 1);
        if (fora.id) postagensApagadas.push(fora.id);
        desenharPostagens();
      }
    });
    desenharPostagens();
  }

  async function salvarPostagens(nomeCamp) {
    const marca = marcaDaCampanha(nomeCamp);
    for (const id of postagensApagadas) {
      const { error } = await banco.from("calendario").delete().eq("id", id);
      if (error) P.toast(P.erroAmigavel(error, "calendario"), true);
    }
    for (const p of postagens) {
      if (!p.data) continue;
      await P.gravar("calendario", { marca, tipo: "postar", titulo: String(p.titulo || "").trim(), data: p.data, status: p.feito ? "feito" : "a fazer" }, p.id);
    }
    postagens = []; postagensApagadas = [];
  }

  /* ---------- Pagamento em dias úteis ----------
     Conta N dias úteis (sem sábado e domingo; feriados não entram na conta) e preenche a data. */
  const somarUteis = (iso, n) => {
    let d = iso, resta = n;
    while (resta > 0) { d = P.somarDias(d, 1); const s = P.paraData(d).getDay(); if (s !== 0 && s !== 6) resta--; }
    return d;
  };
  function contarDiasUteis() {
    const janela = document.querySelector("#formJanela");
    const campo = janela && janela.elements.previsao_pagamento;
    if (!campo) return;
    const caixa = document.createElement("div");
    caixa.className = "uteis";
    caixa.innerHTML = `<span>Contar</span><input type="number" min="1" step="1" value="5" aria-label="Quantidade de dias úteis"><span>dias úteis a partir de hoje</span><button type="button" class="bt">Calcular</button>`;
    campo.closest(".datas-grupo").appendChild(caixa);
    caixa.querySelector("button").addEventListener("click", () => {
      const n = Math.max(0, Math.round(P.num(caixa.querySelector("input").value)));
      if (!n) return;
      campo.value = somarUteis(P.hoje(), n);
      /* sem "Prazo em dias", para o cálculo automático (dias corridos) não trocar a data */
      if (janela.elements._prazo_dias) janela.elements._prazo_dias.value = "";
      P.toast(`${n} dias úteis: ${P.dataBR(campo.value)}`);
    });
  }

  /* ---------- Ordem dos cards dentro de cada coluna ----------
     Guardada na tabela "ajustes" (chave campanhas.ordem) como { "Coluna": [ids na ordem] }.
     Sem a tabela, fica neste navegador. */
  /* Tiques de "gravado" e "editado": os mesmos do Calendário (tabela marcados, chave cal:gravar:id) */
  let ticks = {};
  const feitoTique = (tipo, id) => ticks[`cal:${tipo}:${id}`] === true;
  async function carregarTiques() {
    const m = await P.ler("marcados", (q) => q.select("chave,marcado").like("chave", "cal:%"));
    ticks = {};
    (m || []).forEach((t) => { ticks[t.chave] = t.marcado !== false; });
  }
  async function salvarTique(tipo, id, sim, sempre = false) {
    const chave = `cal:${tipo}:${id}`;
    if (!sempre && (ticks[chave] === true) === sim) return;
    ticks[chave] = sim;
    try {
      const { error } = await banco.from("marcados").upsert({ chave, marcado: sim, atualizado_em: new Date().toISOString() });
      if (error) throw error;
    } catch (e) { P.toast(P.erroAmigavel(e, "marcados"), true); }
  }

  let ordemCards = {};
  async function carregarOrdem() {
    try { ordemCards = JSON.parse(localStorage.getItem("painel-ajuste:campanhas.ordem") || "{}") || {}; } catch (e) { ordemCards = {}; }
    try {
      const { data, error } = await banco.from("ajustes").select("valor").eq("chave", "campanhas.ordem").maybeSingle();
      if (!error && data && data.valor && typeof data.valor === "object" && !Array.isArray(data.valor)) ordemCards = data.valor;
    } catch (e) { /* segue com o que tem no navegador */ }
  }
  async function salvarOrdem(coluna, ids) {
    /* o card sai das outras colunas e entra nesta, na posição certa */
    for (const k in ordemCards) ordemCards[k] = (ordemCards[k] || []).filter((x) => !ids.includes(x));
    ordemCards[coluna] = ids;
    try { localStorage.setItem("painel-ajuste:campanhas.ordem", JSON.stringify(ordemCards)); } catch (e) { /* ok */ }
    try {
      const { error } = await banco.from("ajustes").upsert({ chave: "campanhas.ordem", valor: ordemCards, atualizado_em: new Date().toISOString() });
      if (error) throw error;
    } catch (e) { /* sem a tabela ajustes: fica só neste navegador */ }
  }
  /* Ordem de exibição: primeiro os cards novos (que ainda não têm posição), depois os que você arrumou */
  const ordenarColuna = (coluna, itens) => {
    const lista = ordemCards[coluna] || [];
    const pos = (x) => { const i = lista.indexOf(x.id); return i < 0 ? -1 : i; };
    return itens.sort((a, z) => {
      const pa = pos(a), pz = pos(z);
      if (pa < 0 || pz < 0) {
        if (pa < 0 && pz < 0) return (z.favorita - a.favorita) || String(z.criado_em || "").localeCompare(String(a.criado_em || ""));
        return pa < 0 ? -1 : 1;
      }
      return pa - pz;
    });
  };

  async function moverPara(id, etapa) {
    const x = camps.find((c) => c.id === id);
    if (!x || etapaDe(x) === etapa) return;
    const tipo = (ETAPAS.find((c) => c[0] === etapa) || [])[2] || "andamento";
    const dados = { etapa, ativa: tipo === "andamento" };
    if (tipo === "finalizada" && x.status !== "Concluído" && STATUS.some((s) => s[0] === "Concluído")) dados.status = "Concluído";
    if (await P.gravar("campanhas", dados, id)) { Object.assign(x, dados); P.toast(`${x.campanha} foi para ${etapa}`); desenhar(); }
  }

  function baixar() {
    const l = ordenada().filter((x) => !x.exemplo);
    if (!l.length) { P.toast("Não tem nenhuma campanha para baixar ainda", true); return; }
    P.baixarCSV(`campanhas-${P.hoje()}.csv`,
      ["Campanha", "Cliente", "Etapa", "Status", "Tipo", "Cachê", "Permuta", "Qtd", "Pagamento", "Prazo de entrega", "Previsão de pagamento", "Nota fiscal", "Contrato", "Plataforma", "Telefone", "Destaque"],
      l.map((x) => [x.campanha, x.cliente, etapaDe(x), x.status, x.tipo, P.num(x.valor).toFixed(2).replace(".", ","), P.num(x.permuta).toFixed(2).replace(".", ","), P.num(x.qtd),
        x.pagamento, P.dataBR(x.prazo), P.dataBR(x.previsao_pagamento), x.nota_fiscal, x.contrato, x.plataforma, x.telefone, x.favorita ? "Sim" : "Não"]));
  }

  /* O Pagamento da campanha segue o Financeiro: todas as parcelas recebidas = Pago,
     parte recebida = 50% pago. Vale para os recebimentos ligados à campanha e, quando
     não tem nenhum ligado, para os que têm o mesmo nome da campanha.
     Se estava diferente no banco, já corrige lá também. */
  let finLinhas = null; /* os recebimentos do Financeiro (para os números do topo) */
  async function pagamentoDoFinanceiro() {
    let fin;
    try {
      const { data, error } = await banco.from("financeiro").select("*");
      if (error) throw error;
      fin = (data || []).filter((f) => !f.pessoa || f.pessoa === "Mônica" || f.pessoa === "Casal");
      finLinhas = fin;
    } catch (e) { finLinhas = null; return; } /* sem o Financeiro: fica como está */
    const porId = {}, porNome = {};
    fin.forEach((f) => {
      if (f.campanha_id) (porId[f.campanha_id] = porId[f.campanha_id] || []).push(f);
      else { const n = P.normal(f.marca); if (n) (porNome[n] = porNome[n] || []).push(f); }
    });
    for (const c of camps) {
      const linhas = porId[c.id] || porNome[P.normal(c.campanha)] || [];
      if (!linhas.length) continue;
      const recebidas = linhas.filter((f) => f.status === "Recebido").length;
      const certo = recebidas === linhas.length ? "Pago" : recebidas > 0 ? "50% pago" : "Nada pago";
      if (c.pagamento === certo) continue;
      /* "Nada pago" só corrige quando há recebimento ligado de verdade (para não apagar um Pago escrito à mão) */
      if (certo === "Nada pago" && !porId[c.id]) continue;
      c.pagamento = certo;
      P.gravar("campanhas", { pagamento: certo }, c.id);
    }
  }

  let videosLidos = false;
  async function carregar() {
    const lidas = await P.ler("campanhas", (q) => q.select("*"));
    camps = lidas || [];
    P.conferirCampos("campanhas", camps, CAMPOS);
    videosLidos = await P.videosCamp.juntar(camps);
    await pagamentoDoFinanceiro();
    if (camps.length && !("etapa" in camps[0])) {
      P.avisar("campanhas-notion", "As campanhas ainda estão no formato antigo. Rode o banco.sql de novo no Supabase para ganhar as etapas e os campos do Notion.");
    }
  }

  P.abas.campanhas = {
    titulo: "Campanhas",
    async montar(alvo, opcoes = {}) {
      el = alvo;
      busca = opcoes.busca || "";
      if (opcoes.busca) filtro = "todas";
      P.acoes(`<button type="button" class="bt bt-rosa" id="btNovaCamp">${P.ic("mais", "ic-p")}Adicionar campanha</button>`);
      P.$("#btNovaCamp").addEventListener("click", () => abrirForm());
      await Promise.all([P.ajustes.carregar("campanhas.etapas"), P.ajustes.carregar("campanhas.status")]);
      aplicarAjustes();
      await carregar();
      await carregarTiques();
      await carregarOrdem();
      P.ler("marcas", (q) => q.select("nome")).then((m) => { nomesMarcas = [...new Set((m || []).map((x) => x.nome).filter(Boolean))].sort(); });

      el.innerHTML = `<div id="numerosCamp"></div>
        <div class="caixa" id="caixaCamp">
          <div class="ferramentas">
            <div class="sub-abas" role="tablist" id="visoesCamp"></div>
            <div class="chips" id="chipsCamp"></div>
            <label class="busca">${P.ic("busca", "ic-p")}<input class="entrada" type="search" id="buscaCamp" placeholder="Buscar campanha, status, tipo" aria-label="Buscar campanhas"></label>
            <div class="direita"><button type="button" class="bt" data-editar-lista="campanhas.etapas">Editar colunas</button><button type="button" class="bt" data-editar-lista="campanhas.status">Editar status</button><button type="button" class="bt" id="btBaixarCamp">${P.ic("baixar", "ic-p")}Baixar CSV</button></div>
          </div>
          <div id="conteudoCamp"></div>
        </div>`;
      P.$("#buscaCamp", el).value = busca;
      desenhar();
      /* Vindo do Calendário: já abre a ficha da campanha clicada */
      if (opcoes.abrir) { const x = camps.find((c) => c.id === Number(opcoes.abrir)); if (x) abrirForm(x); }
      P.$("#buscaCamp", el).addEventListener("input", (e) => { busca = e.target.value; desenhar(); });
      P.$("#btBaixarCamp", el).addEventListener("click", baixar);

      el.addEventListener("click", async (e) => {
        const v = e.target.closest("[data-visao]");
        if (v) { visao = v.dataset.visao; try { localStorage.setItem("painel-campanhas-visao", visao); } catch (er) { /* ok */ } return desenhar(); }
        const ed = e.target.closest("[data-editar-lista]");
        if (ed) {
          const chave = ed.dataset.editarLista, ehColuna = chave === "campanhas.etapas", campo = ehColuna ? "etapa" : "status";
          return P.ajustes.editar({
            titulo: ehColuna ? "Editar colunas do quadro" : "Editar status", chave, comTipo: ehColuna, campo,
            contar: (nome) => camps.filter((x) => (ehColuna ? etapaDe(x) : x.status) === nome).length,
            aoSalvar: async ({ renomeados, apagados }) => {
              /* as campanhas acompanham: nome novo e destino das apagadas */
              /* coluna renomeada: a ordem dos cards dela acompanha o nome novo */
              if (ehColuna) for (const [antigo, novo] of renomeados) {
                if (ordemCards[antigo]) { await salvarOrdem(novo, ordemCards[antigo]); delete ordemCards[antigo]; }
              }
              for (const [antigo, novo] of [...renomeados, ...apagados]) {
                if (!(await P.gravar("campanhas", { [campo]: novo }, antigo, campo))) return false;
              }
              aplicarAjustes();
              await carregar();
              desenhar();
              return true;
            }
          });
        }
        const ch = e.target.closest("[data-filtro]");
        if (ch) { filtro = ch.dataset.filtro; return desenhar(); }
        if (e.target.closest("[data-ver-todos]")) { verTodosFinalizados = true; return desenhar(); }
        const nova = e.target.closest("[data-nova]");
        if (nova) return abrirForm(null, nova.dataset.nova);
        const th = e.target.closest("[data-col]");
        if (th) {
          ordem = ordem.col === th.dataset.col ? { col: ordem.col, dir: -ordem.dir } : { col: th.dataset.col, dir: 1 };
          return desenhar();
        }
        /* Clicar no status do card abre a lista de status ali mesmo, sem abrir a ficha */
        const troca = e.target.closest("[data-troca-status]");
        if (troca) {
          const cardId = Number(troca.closest("[data-id]").dataset.id), cx = camps.find((c) => c.id === cardId);
          if (cx) menuStatus(troca, cx);
          return;
        }
        const alvoId = e.target.closest("[data-id]");
        if (!alvoId) return;
        const x = camps.find((c) => c.id === Number(alvoId.dataset.id));
        if (!x) return;
        if (e.target.closest("[data-estrela]")) {
          if (await P.gravar("campanhas", { favorita: !x.favorita }, x.id)) { x.favorita = !x.favorita; desenhar(); }
          return;
        }
        abrirForm(x);
      });
      el.addEventListener("keydown", (e) => {
        const c = e.target.closest(".card-camp");
        if (c && e.key === "Enter") abrirForm(camps.find((x) => x.id === Number(c.dataset.id)));
      });

      /* Arrastar o card para cima, para baixo ou para outra coluna (como no Notion).
         Uma linha rosa mostra onde ele vai cair. */
      let arrastado = null;
      const linha = Object.assign(document.createElement("div"), { className: "linha-soltar" });
      /* em qual posição da coluna o card cai, pela altura do mouse */
      const posicaoNa = (col, y) => {
        const cards = P.$$(".card-camp:not(.arrastando)", col);
        const depois = cards.find((c) => { const r = c.getBoundingClientRect(); return y < r.top + r.height / 2; });
        return { cards, depois };
      };
      el.addEventListener("dragstart", (e) => {
        const c = e.target.closest(".card-camp");
        if (!c) return;
        arrastado = Number(c.dataset.id);
        c.classList.add("arrastando");
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", c.dataset.id);
      });
      el.addEventListener("dragend", (e) => {
        const c = e.target.closest(".card-camp");
        if (c) c.classList.remove("arrastando");
        P.$$(".coluna.solta", el).forEach((x) => x.classList.remove("solta"));
        linha.remove();
      });
      el.addEventListener("dragover", (e) => {
        const col = e.target.closest(".coluna");
        if (!col || arrastado == null) return;
        e.preventDefault();
        P.$$(".coluna.solta", el).forEach((x) => x !== col && x.classList.remove("solta"));
        col.classList.add("solta");
        const { depois } = posicaoNa(col, e.clientY);
        const lista = P.$(".coluna-cards", col);
        if (depois) lista.insertBefore(linha, depois); else lista.appendChild(linha);
      });
      el.addEventListener("drop", async (e) => {
        const col = e.target.closest(".coluna");
        if (!col || arrastado == null) return;
        e.preventDefault();
        col.classList.remove("solta");
        linha.remove();
        const id = arrastado;
        arrastado = null;
        /* nova ordem da coluna: os cards que estão nela, com o arrastado na posição onde caiu */
        const { cards, depois } = posicaoNa(col, e.clientY);
        /* usa a coluna inteira (inclusive cards escondidos pela busca ou pelo "Ver mais") */
        const etapa = col.dataset.etapa;
        const ids = ordenarColuna(etapa, camps.filter((x) => etapaDe(x) === etapa)).map((x) => x.id).filter((x) => x !== id);
        let pos = ids.length;
        if (depois) pos = ids.indexOf(Number(depois.dataset.id));
        else if (cards.length) pos = ids.indexOf(Number(cards[cards.length - 1].dataset.id)) + 1;
        ids.splice(pos < 0 ? ids.length : pos, 0, id);
        await salvarOrdem(col.dataset.etapa, ids);
        const x = camps.find((c) => c.id === id);
        if (x && etapaDe(x) !== col.dataset.etapa) await moverPara(id, col.dataset.etapa);
        else desenhar();
      });
    }
  };
})();
