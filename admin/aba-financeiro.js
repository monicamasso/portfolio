/* =====================================================================
   ABA FINANCEIRO: igual à sua página "Financeiro" do Notion
   Fechamento Futuro no topo e um bloco por mês (Fechamento Novembro...),
   com contagem e somas no rodapé. Ligada às campanhas:
   - pagamento preenchido na campanha aparece aqui sozinho;
   - "Recebido" aqui deixa a campanha como Paga (ou 50% paga).
   ===================================================================== */
(() => {
  const CAMPOS = ["marca", "recebido", "receber_ate", "cache", "produto", "status", "modalidade", "fechamento", "campanha_id"];
  const MESES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
  const STATUS = [["Não começou", "p-cinza"], ["Em andamento", "p-azul"], ["Em transferência", "p-amarelo"], ["Recebido", "p-verde"], ["Em atraso", "p-vermelho"]];
  const MODALIDADES = [["UGC", "p-roxo"], ["Influencer", "p-laranja"], ["Tiktok Shop", "p-escuro"], ["Modelo", "p-rosa"], ["Portfólio", "p-marrom"], ["Mentoria", "p-cinza"]];
  const pilula = (lista, v, bolinha) => (v ? `<span class="pilula ${bolinha ? "p-bolinha " : ""}${(lista.find((x) => x[0] === v) || [0, "p-cinza"])[1]}">${P.esc(v)}</span>` : "");

  let itens = [], camps = [], ano = null, busca = "", el = null;

  const mesDe = (iso) => String(iso || "").slice(0, 7);
  const anoDe = (f) => (f === "futuro" ? null : String(f || "").slice(0, 4));
  const nomeFechamento = (f) => {
    if (!f || f === "futuro") return "Fechamento Futuro";
    if (/^\d{4}$/.test(f)) return `Fechamento ${f}`;
    const [a, m] = f.split("-");
    return `Fechamento ${MESES[Number(m) - 1] || m}${a !== String(new Date().getFullYear()) ? " " + a : ""}`;
  };
  const recebidoDe = (x) => x.status === "Recebido";
  /* Parcela: "" = pagamento único, "1/2" e "2/2" = metade antes e metade depois */
  /* Condição de pagamento: a partir de quando contam os dias */
  const APOS = ["emissão da NF", "emissão da NF e analytics", "aprovação do conteúdo", "término da campanha", "entrega do conteúdo", "postagem"];
  const APOS_CURTO = { "emissão da NF": "NF", "emissão da NF e analytics": "NF e analytics", "aprovação do conteúdo": "aprovação", "término da campanha": "término", "entrega do conteúdo": "entrega", "postagem": "postagem" };
  /* data de início + dias; se paga no fim do mês, vai para o último dia daquele mês */
  const calcularPrazo = (base, dias, fimMes) => {
    if (!base || !(P.num(dias) > 0)) return null;
    const d = P.paraData(P.somarDias(base, P.num(dias)));
    return fimMes ? P.iso(new Date(d.getFullYear(), d.getMonth() + 1, 0)) : P.iso(d);
  };
  const textoPrazo = (x) => [P.num(x.prazo_dias) > 0 ? `${x.prazo_dias} dias` : "", x.prazo_apos ? `após ${APOS_CURTO[x.prazo_apos] || x.prazo_apos}` : "", x.prazo_fim_mes ? "fim do mês" : ""].filter(Boolean).join(" ").replace(" fim do mês", " · fim do mês");
  let temPrazo = true;
  const PARCELAS = [["", "Pagamento único"], ["1/2", "1/2 (primeira metade)"], ["2/2", "2/2 (segunda metade)"], ["1/3", "1/3"], ["2/3", "2/3"], ["3/3", "3/3"]];
  const RE_PARCELA = /\s*(\d+)\s*\/\s*(\d+)\s*$/;
  let temParcela = true; /* o banco já tem o campo "parcela"? (vem do banco.sql) */
  const pilulaParcela = (p) => (p ? `<span class="pilula p-amarelo" title="Pagamento dividido: parcela ${P.esc(p)}">${P.esc(p)}</span>` : `<span class="pilula" title="Pagamento único">Único</span>`);

  /* ---------- Ligação com as campanhas ---------- */
  const modalidadeDoTipo = (t) => ({ "UGC": "UGC", "Tiktok Shop": "Tiktok Shop", "Tiktok": "Influencer", "Reels Collab": "Influencer", "Reels sem Collab": "Influencer" }[t] || "");

  const CONDICAO = ["prazo_dias", "prazo_apos", "prazo_base", "prazo_fim_mes", "prazo_obs"];
  P.financeiro = {
    /* usados também na ficha da campanha (a condição de pagamento aparece nos dois lugares) */
    APOS, PARCELAS, textoPrazo, calcularPrazo, pilulaParcela, recebidoDe,
    /* os recebimentos ligados a uma campanha, do que vence primeiro ao último */
    async ligados(campanhaId) {
      if (!campanhaId) return [];
      try {
        const { data, error } = await banco.from("financeiro").select("*").eq("campanha_id", campanhaId);
        if (error) throw error;
        return (data || []).sort((a, b) => String(a.parcela || "").localeCompare(String(b.parcela || "")) || String(a.receber_ate || "9").localeCompare(String(b.receber_ate || "9")));
      } catch (e) { return []; }
    },
    /* Chamado quando uma campanha é salva: cria ou atualiza o recebimento dela.
       cond = a condição de pagamento preenchida na ficha da campanha (parcela, prazo...) */
    async sincronizarCampanha(c, cond = null) {
      if (!c || !c.id) return;
      const temCond = cond && (P.num(cond.prazo_dias) > 0 || cond.parcela || cond.prazo_apos || cond.prazo_base || cond.prazo_obs);
      if (!(P.num(c.valor) > 0) && !c.previsao_pagamento && !temCond) return;
      let ligados;
      try {
        const { data, error } = await banco.from("financeiro").select("*").eq("campanha_id", c.id);
        if (error) throw error;
        ligados = data || [];
      } catch (e) { return; } /* sem a tabela financeiro ainda: segue sem sincronizar */
      const pago = c.pagamento === "Pago";
      const hoje = P.hoje();
      /* a condição só da parte do prazo (a parcela é de cada linha) */
      const soCondicao = {};
      if (cond) CONDICAO.forEach((k) => { if (k in cond) soCondicao[k] = cond[k]; });
      const calculado = cond ? calcularPrazo(cond.prazo_base, cond.prazo_dias, cond.prazo_fim_mes) : null;
      if (!ligados.length) {
        await P.gravar("financeiro", {
          marca: c.campanha || "", campanha_id: c.id, cache: P.num(c.valor), produto: P.num(c.permuta),
          receber_ate: calculado || c.previsao_pagamento || null, modalidade: modalidadeDoTipo(c.tipo),
          status: pago ? "Recebido" : "Em andamento", recebido: pago ? hoje : null, fechamento: pago ? mesDe(hoje) : "futuro",
          ...(cond ? { ...soCondicao, parcela: cond.parcela || "" } : {})
        });
        P.toast("Também foi para o Financeiro");
        return;
      }
      /* Uma parcela só e ainda não recebida: acompanha a campanha inteira (valor, data e condição) */
      if (ligados.length === 1 && !recebidoDe(ligados[0])) {
        const dados = { cache: P.num(c.valor), receber_ate: calculado || c.previsao_pagamento || ligados[0].receber_ate || null };
        if (cond) Object.assign(dados, soCondicao, { parcela: cond.parcela || "" });
        if (pago) Object.assign(dados, { status: "Recebido", recebido: hoje, fechamento: mesDe(hoje) });
        await P.gravar("financeiro", dados, ligados[0].id);
        return;
      }
      /* Com parcelas (1/2, 2/2): a condição de pagamento vale para as que ainda não foram recebidas */
      if (cond) {
        for (const f of ligados.filter((x) => !recebidoDe(x))) {
          const dados = { ...soCondicao };
          if (calculado) dados.receber_ate = calculado;
          await P.gravar("financeiro", dados, f.id);
        }
      }
    },
    /* Chamado quando um recebimento muda: deixa a campanha Paga, 50% paga ou Nada paga */
    async atualizarCampanha(campanhaId) {
      if (!campanhaId) return;
      const { data } = await banco.from("financeiro").select("status,receber_ate").eq("campanha_id", campanhaId);
      if (!data || !data.length) return;
      const recebidos = data.filter(recebidoDe).length;
      const pagamento = recebidos === data.length ? "Pago" : recebidos > 0 ? "50% pago" : "Nada pago";
      /* a previsão de pagamento da campanha é o próximo "Receber até" que falta receber */
      const proxima = data.filter((x) => !recebidoDe(x) && x.receber_ate).map((x) => String(x.receber_ate).slice(0, 10)).sort()[0];
      await P.gravar("campanhas", proxima ? { pagamento, previsao_pagamento: proxima } : { pagamento }, campanhaId);
    }
  };

  /* ---------- Desenho ---------- */
  function anos() {
    const lista = [...new Set(itens.map((x) => anoDe(x.fechamento)).filter(Boolean))].sort().reverse();
    const atual = String(new Date().getFullYear());
    if (!lista.includes(atual)) lista.unshift(atual);
    return lista;
  }
  const filtrados = () => {
    const b = P.normal(busca);
    return itens.filter((x) => !b || P.normal(x.marca).includes(b) || P.normal(x.modalidade).includes(b) || P.normal(x.status).includes(b));
  };

  function numeros() {
    const reais = itens.filter((x) => !x.exemplo);
    const doAno = reais.filter((x) => anoDe(x.fechamento) === ano);
    const recebido = doAno.filter(recebidoDe).reduce((s, x) => s + P.num(x.cache), 0);
    const produtos = doAno.reduce((s, x) => s + P.num(x.produto), 0);
    const aReceber = reais.filter((x) => !recebidoDe(x)).reduce((s, x) => s + P.num(x.cache), 0);
    const mesesComReceita = new Set(doAno.filter(recebidoDe).map((x) => x.fechamento)).size;
    return `<div class="numeros">
      <div class="numero"><span>Recebido em ${ano}</span><strong>${P.moeda(recebido)}</strong><small>${P.plural(doAno.filter(recebidoDe).length, "recebimento", "recebimentos")}</small></div>
      <div class="numero"><span>Média por mês</span><strong>${P.moeda(P.divide(recebido, mesesComReceita))}</strong><small>${P.plural(mesesComReceita, "mês", "meses")} com recebimento</small></div>
      <div class="numero"><span>Em produtos (permuta)</span><strong>${P.moeda(produtos)}</strong></div>
      <div class="numero"><span>A receber</span><strong>${P.moeda(aReceber)}</strong><small>tudo que ainda não foi recebido</small></div>
    </div>`;
  }

  function etiquetaAtraso(x) {
    if (recebidoDe(x) || !x.receber_ate) return "";
    const d = P.diasAte(x.receber_ate);
    if (d < 0) return ` <span class="pilula p-vermelho">atrasado ${P.plural(-d, "dia", "dias")}</span>`;
    if (d <= 3) return ` <span class="pilula p-amarelo">${d === 0 ? "vence hoje" : `em ${P.plural(d, "dia", "dias")}`}</span>`;
    return "";
  }

  function bloco(fechamento, linhas) {
    const extras = linhas.some((x) => P.num(x.gasto) || x.ads_ate);
    const soma = (k) => linhas.reduce((s, x) => s + P.num(x[k]), 0);
    const ordenadas = [...linhas].sort((a, b) => String(a.recebido || a.receber_ate || "9").localeCompare(String(b.recebido || b.receber_ate || "9")));
    return `<div class="caixa fin-bloco" data-fechamento="${P.esc(fechamento)}">
      <div class="caixa-titulo"><h2>${P.esc(nomeFechamento(fechamento))}</h2>
        <button type="button" class="bt" style="height:28px;margin-left:auto" data-novo-fin="${P.esc(fechamento)}">${P.ic("mais", "ic-p")}Nova</button></div>
      <div class="tabela-rolagem"><table class="tabela">
        <thead><tr><th>Marca</th><th style="width:300px">Pagamento</th><th>Recebido</th><th>Receber até</th>${extras ? "<th>ADS até</th>" : ""}<th class="num">Cachê</th><th class="num">Produto</th>${extras ? '<th class="num">Gasto</th>' : ""}<th>Status</th><th>Modalidade</th></tr></thead>
        <tbody>${ordenadas.map((x) => `<tr class="clicavel" draggable="true" data-id="${x.id}" title="Clique para editar ou arraste para outro fechamento">
          <td><b style="font-weight:500">${P.esc(x.marca || "(sem nome)")}</b>${x.pessoa === "Casal" ? ' <span class="pilula p-verde" title="Recebimento do casal: aqui está só a sua metade">casal</span>' : ""}${x.campanha_id ? ` <span class="fraco" title="Ligado a uma campanha">${P.ic("maleta", "ic-p")}</span>` : ""}${P.seloExemplo(x)}</td>
          <td><div class="fin-pag">${pilulaParcela(x.parcela)}${textoPrazo(x) ? `<div class="fin-prazo" title="${P.esc([textoPrazo(x), x.prazo_obs].filter(Boolean).join(" · "))}">${P.esc(textoPrazo(x))}</div>` : ""}${(x.prazo_apos || P.num(x.prazo_dias) > 0) && !x.prazo_base && x.status !== "Recebido" ? `<div class="fin-prazo falta">falta a data ${x.prazo_apos ? "de " + P.esc(APOS_CURTO[x.prazo_apos] || x.prazo_apos) : "de início"}</div>` : ""}</div></td>
          <td class="fraco" style="white-space:nowrap">${P.dataBR(x.recebido)}</td>
          <td class="fraco" style="white-space:nowrap">${P.dataBR(x.receber_ate)}${etiquetaAtraso(x)}</td>
          ${extras ? `<td class="fraco">${P.dataBR(x.ads_ate)}</td>` : ""}
          <td class="num">${P.moeda(x.cache)}</td>
          <td class="num fraco">${P.num(x.produto) ? P.moeda(x.produto) : ""}</td>
          ${extras ? `<td class="num fraco">${P.num(x.gasto) ? P.moeda(x.gasto) : ""}</td>` : ""}
          <td>${pilula(STATUS, x.status, true)}</td>
          <td>${pilula(MODALIDADES, x.modalidade)}</td>
        </tr>`).join("") || `<tr><td colspan="10" class="vazio">Nada aqui ainda.</td></tr>`}</tbody>
        <tfoot><tr class="fin-rodape"><td>contagem ${linhas.length}</td><td></td><td></td><td></td>${extras ? "<td></td>" : ""}<td class="num">soma ${P.moeda(soma("cache"))}</td><td class="num">soma ${P.moeda(soma("produto"))}</td>${extras ? `<td class="num">soma ${P.moeda(soma("gasto"))}</td>` : ""}<td></td><td></td></tr></tfoot>
      </table></div>
    </div>`;
  }

  function desenhar() {
    P.$("#numerosFin", el).innerHTML = numeros();
    P.$("#anosFin", el).innerHTML = anos().map((a) => `<button type="button" class="chip" data-ano="${a}" aria-pressed="${a === ano}">${a}</button>`).join("");
    const l = filtrados();
    const futuro = l.filter((x) => !x.fechamento || x.fechamento === "futuro");
    const doAno = l.filter((x) => anoDe(x.fechamento) === ano);
    const grupos = [...new Set(doAno.map((x) => x.fechamento))];
    /* o mês atual e o próximo aparecem sempre (mesmo vazios), para dar onde soltar ao arrastar */
    if (ano === String(new Date().getFullYear())) {
      const d = new Date();
      [P.iso(new Date(d.getFullYear(), d.getMonth(), 1)), P.iso(new Date(d.getFullYear(), d.getMonth() + 1, 1))].map((x) => x.slice(0, 7))
        .forEach((m) => { if (!grupos.includes(m)) grupos.push(m); }); /* em dezembro, o próximo é janeiro do ano seguinte */
    }
    grupos.sort().reverse();
    P.$("#blocosFin", el).innerHTML = bloco("futuro", futuro) + (grupos.map((g) => bloco(g, l.filter((x) => x.fechamento === g))).join("")
      || `<div class="caixa vazio">Nenhum recebimento em ${ano}${busca ? " com essa busca" : ""}.</div>`);
  }

  /* ---------- Formulário ---------- */
  function opcoesFechamento(atual) {
    const lista = new Set(["futuro", ...itens.map((x) => x.fechamento).filter(Boolean)]);
    const hoje = new Date();
    for (let i = -2; i <= 12; i++) { const d = new Date(hoje.getFullYear(), hoje.getMonth() - i, 1); lista.add(P.iso(d).slice(0, 7)); }
    if (atual) lista.add(atual);
    return [...lista].sort((a, b) => (a === "futuro" ? -1 : b === "futuro" ? 1 : b.localeCompare(a))).map((f) => [f, nomeFechamento(f).replace("Fechamento ", "")]);
  }

  function abrirForm(x = null, fechamento = "futuro") {
    const opCamp = [["", "Sem ligação"], ...camps.map((c) => [String(c.id), `${c.emoji ? c.emoji + " " : ""}${c.campanha}`])];
    P.formulario({
      titulo: x ? "Editar recebimento" : "Novo recebimento",
      valores: x ? { ...x, campanha_id: x.campanha_id ? String(x.campanha_id) : "" } : { fechamento, status: "Em andamento", campanha_id: "" },
      campos: [
        { tipo: "secao", r: "Recebimento" },
        { n: "marca", r: "Marca", obrig: true, lista: [...new Set(camps.map((c) => c.campanha))] },
        { n: "campanha_id", r: "Ligado à campanha", tipo: "opcoes", meia: true, opcoes: opCamp, ajuda: "Quando marcar Recebido, a campanha fica como Paga sozinha" },
        { n: "fechamento", r: "Fechamento", tipo: "opcoes", meia: true, opcoes: opcoesFechamento(x && x.fechamento) },
        { n: "status", r: "Status", tipo: "pilulas", meia: true, opcoes: STATUS.map(([v, c]) => [v, v, "p-bolinha " + c]) },
        { n: "modalidade", r: "Modalidade", tipo: "pilulas", livre: true, meia: true, opcoes: [["", "Vazio", ""], ...MODALIDADES.map(([v, c]) => [v, v, c])] },
        { n: "cache", r: "Cachê (R$)", tipo: "dinheiro", meia: true },
        { n: "produto", r: "Produto (R$)", tipo: "dinheiro", meia: true },
        { n: "recebido", r: "Recebido em", tipo: "data", meia: true },
        { n: "receber_ate", r: "Receber até", tipo: "data", meia: true, ajuda: "Calculado sozinho quando a condição abaixo tem prazo e data" },
        { tipo: "secao", r: "Condição de pagamento" },
        { n: "parcela", r: "Pagamento", tipo: "pilulas", meia: true, opcoes: PARCELAS.map(([v, t]) => [v, t, v ? "p-amarelo" : "p-cinza"]) },
        { n: "prazo_dias", r: "Prazo em dias", tipo: "numero", meia: true, ajuda: "Ex: 60, 90 (deixe 0 se não tiver)" },
        { n: "prazo_apos", r: "Contados a partir de", tipo: "pilulas", livre: true, meia: true, opcoes: [["", "Vazio", ""], ...APOS.map((a) => [a, a, "p-azul"])] },
        { n: "prazo_base", r: "Data de início da contagem", tipo: "data", meia: true, ajuda: "O dia em que isso aconteceu (ex.: término 30/11)" },
        { n: "prazo_fim_mes", r: "Paga no último dia do mês", tipo: "caixinha" },
        { n: "prazo_obs", r: "Observação do pagamento", ajuda: "Ex: aprovação pela equipe da Seu Influencer" },
        { tipo: "secao", r: "Anúncios (ADS)" },
        { n: "gasto", r: "Gasto (R$)", tipo: "dinheiro", meia: true },
        { n: "ads_ate", r: "ADS até", tipo: "data", meia: true }
      ],
      salvar: async (dados) => {
        dados.campanha_id = dados.campanha_id ? Number(dados.campanha_id) : null;
        /* condição com prazo e data de início: o "Receber até" é calculado sozinho */
        const calculado = calcularPrazo(dados.prazo_base, dados.prazo_dias, dados.prazo_fim_mes);
        if (calculado) dados.receber_ate = calculado;
        /* sem os campos de condição no banco ainda: não envia (para não dar erro) e avisa */
        if (!temPrazo) {
          ["prazo_dias", "prazo_apos", "prazo_fim_mes", "prazo_base", "prazo_obs"].forEach((k) => delete dados[k]);
          P.avisar("prazo-sql", "Para a Condição de pagamento ficar salva, rode o banco.sql de novo no Supabase. O Receber até calculado já foi salvo.");
        }
        /* sem o campo "parcela" no banco ainda: guarda a parcela no fim do nome, como era antes */
        if (!temParcela) {
          if (dados.parcela) dados.marca = `${dados.marca} ${dados.parcela}`;
          delete dados.parcela;
          P.avisar("parcela-sql", "Para a coluna Pagamento (Único, 1/2, 2/2) ficar salva direitinho, rode o banco.sql de novo no Supabase.");
        }
        /* Colocou a data em "Recebido em": já conta como Recebido (e a campanha fica Paga) */
        if (dados.recebido && dados.status !== "Recebido") dados.status = "Recebido";
        /* Marcou Recebido: preenche a data e leva para o mês certo */
        if (dados.status === "Recebido") {
          if (!dados.recebido) dados.recebido = P.hoje();
          if (dados.fechamento === "futuro") dados.fechamento = mesDe(dados.recebido);
        }
        const ok = await P.gravar("financeiro", dados, x ? x.id : null);
        if (ok) {
          const ligadas = new Set([dados.campanha_id, x && x.campanha_id].filter(Boolean));
          for (const id of ligadas) await P.financeiro.atualizarCampanha(id);
          P.toast(x ? "Recebimento atualizado" : "Recebimento adicionado");
          await carregar(); desenhar();
        }
        return ok;
      },
      apagar: x ? async () => {
        const ok = await P.apagar("financeiro", x.id, `Apagar o recebimento ${x.marca || ""}?`);
        if (ok) { if (x.campanha_id) await P.financeiro.atualizarCampanha(x.campanha_id); await carregar(); desenhar(); }
        return ok;
      } : null
    });
  }

  function baixar() {
    const l = filtrados().filter((x) => !x.exemplo);
    if (!l.length) { P.toast("Não tem nada para baixar ainda", true); return; }
    const din = (v) => P.num(v).toFixed(2).replace(".", ",");
    P.baixarCSV(`financeiro-${P.hoje()}.csv`,
      ["Fechamento", "Marca", "Pagamento", "Recebido", "Receber até", "Cachê", "Produto", "Gasto", "Status", "Modalidade"],
      l.map((x) => [nomeFechamento(x.fechamento), x.marca, x.parcela || "Único", P.dataBR(x.recebido), P.dataBR(x.receber_ate), din(x.cache), din(x.produto), din(x.gasto), x.status, x.modalidade]));
  }

  async function carregar() {
    const [lidos, cs] = await Promise.all([
      P.ler("financeiro", (q) => q.select("*")),
      P.ler("campanhas", (q) => q.select("id,campanha,emoji,criado_em").order("criado_em", { ascending: false }))
    ]);
    /* seus recebimentos e os de casal (que entram com a sua metade) */
    itens = (lidos || []).filter((x) => !x.pessoa || x.pessoa === "Mônica" || x.pessoa === "Casal");
    temParcela = !itens.length || "parcela" in itens[0];
    temPrazo = !itens.length || "prazo_dias" in itens[0];
    /* "Truth 1/2" vira marca "Truth" + parcela "1/2" (até o banco.sql fazer isso de vez) */
    itens.forEach((x) => {
      const m = String(x.marca || "").match(RE_PARCELA);
      if (m && !x.parcela) { x.parcela = `${m[1]}/${m[2]}`; x.marca = x.marca.replace(RE_PARCELA, "").trim(); }
    });
    camps = cs || [];
    P.conferirCampos("financeiro", itens, CAMPOS);
  }

  P.abas.financeiro = {
    titulo: "Financeiro",
    async montar(alvo) {
      el = alvo;
      busca = "";
      P.acoes(`<button type="button" class="bt bt-rosa" id="btNovoFin">${P.ic("mais", "ic-p")}Novo recebimento</button>`);
      P.$("#btNovoFin").addEventListener("click", () => abrirForm());
      await carregar();
      if (!ano) ano = String(new Date().getFullYear());
      el.innerHTML = `<div id="numerosFin"></div>
        <div class="caixa"><div class="ferramentas" style="margin:0">
          <div class="chips" id="anosFin"></div>
          <label class="busca">${P.ic("busca", "ic-p")}<input class="entrada" type="search" id="buscaFin" placeholder="Buscar marca, status ou modalidade" aria-label="Buscar no financeiro"></label>
          <div class="direita"><button type="button" class="bt" id="btBaixarFin">${P.ic("baixar", "ic-p")}Baixar CSV</button></div>
        </div></div>
        <div id="blocosFin" style="display:grid;gap:16px"></div>`;
      desenhar();
      P.$("#buscaFin", el).addEventListener("input", (e) => { busca = e.target.value; desenhar(); });
      P.$("#btBaixarFin", el).addEventListener("click", baixar);
      el.addEventListener("click", (e) => {
        const a = e.target.closest("[data-ano]");
        if (a) { ano = a.dataset.ano; return desenhar(); }
        const n = e.target.closest("[data-novo-fin]");
        if (n) return abrirForm(null, n.dataset.novoFin);
        const tr = e.target.closest("tr[data-id]");
        if (tr) abrirForm(itens.find((x) => x.id === Number(tr.dataset.id)));
      });

      /* Arrastar uma linha para outro fechamento (ex.: de Novembro para Dezembro) */
      let arrastado = null;
      el.addEventListener("dragstart", (e) => {
        const tr = e.target.closest("tr[data-id]");
        if (!tr) return;
        arrastado = Number(tr.dataset.id);
        tr.classList.add("arrastando");
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", tr.dataset.id);
      });
      el.addEventListener("dragend", (e) => {
        const tr = e.target.closest("tr[data-id]");
        if (tr) tr.classList.remove("arrastando");
        P.$$(".fin-bloco.solta", el).forEach((b) => b.classList.remove("solta"));
      });
      el.addEventListener("dragover", (e) => {
        const b = e.target.closest(".fin-bloco");
        if (!b || arrastado == null) return;
        e.preventDefault();
        P.$$(".fin-bloco.solta", el).forEach((x) => x !== b && x.classList.remove("solta"));
        b.classList.add("solta");
      });
      el.addEventListener("drop", async (e) => {
        const b = e.target.closest(".fin-bloco");
        if (!b || arrastado == null) return;
        e.preventDefault();
        b.classList.remove("solta");
        const id = arrastado, destino = b.dataset.fechamento;
        arrastado = null;
        const x = itens.find((i) => i.id === id);
        if (!x || (x.fechamento || "futuro") === destino) return;
        if (await P.gravar("financeiro", { fechamento: destino }, id)) {
          x.fechamento = destino;
          P.toast(`${x.marca} foi para ${nomeFechamento(destino)}`);
          desenhar();
        }
      });
    }
  };
})();
