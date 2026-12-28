/* =====================================================================
   ABA DASHBOARD
   Sub-abas no topo (por enquanto só "Meu Dia"; dá para acrescentar outras).
   Meu Dia: o que está marcado para hoje no calendário, pagamentos para
   receber, notas fiscais para emitir, o que ficou para trás e os próximos dias.
   ===================================================================== */
(() => {
  const SUBS = [["dia", "Meu Dia"]];
  const NOME_TIPO = { gravar: "Gravar", editar: "Editar", postar: "Postar", prazo: "Entrega", nf: "NF", pagamento: "Pagamento" };
  let sub = "dia", el = null;
  let agenda = [], camps = [], fin = [], ticks = {};

  const hoje = () => P.hoje();
  const mesDe = (iso) => String(iso || "").slice(0, 7);

  /* Todos os compromissos: os do calendário e os que vêm das campanhas */
  function compromissos() {
    const proprios = agenda.map((i) => ({ ...i, _tipo: i.tipo || "gravar", chave: `c${i.id}` }));
    const dasCampanhas = camps.filter((c) => !(P.agenda && P.agenda.arquivada(c)))
      .flatMap((c) => (P.agenda ? P.agenda.daCampanha(c, ticks) : []));
    return [...proprios, ...dasCampanhas].map((x) => ({ ...x, dia: String(x.data || "").slice(0, 10) }));
  }

  /* ---------- Pedacinhos de tela ---------- */
  function linhaCompromisso(x, mostrarData) {
    const feito = x.status === "feito";
    const titulo = x._camp ? x.titulo : x.titulo || x.marca || "(sem título)";
    const atraso = !feito && x.dia < hoje() ? `<span class="quando">há ${P.plural(-P.diasAte(x.dia), "dia", "dias")}</span>` : "";
    return `<div class="dash-linha${feito ? " feito" : ""}">
      <span class="cal-check t-${x._tipo}${feito ? " marcado" : ""}" data-tick="${P.esc(x.chave)}" data-feito="${feito ? "1" : "0"}" role="checkbox" aria-checked="${feito}" title="${feito ? "Feito. Clique para desmarcar" : "Marcar como feito"}">${feito ? P.ic("check", "ic-p") : ""}</span>
      <span class="pilula t-${x._tipo}">${NOME_TIPO[x._tipo] || x._tipo}</span>
      <span class="dash-titulo"${x._camp ? ` data-abrir="${x.id}" title="Abrir a campanha"` : ""}>${P.esc(titulo)}${x.marca && x.marca !== titulo ? ` <span class="fraco">· ${P.esc(x.marca)}</span>` : ""}</span>
      ${mostrarData ? `<span class="fraco dash-data">${P.paraData(x.dia).toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit", month: "2-digit" })}</span>` : ""}
      ${atraso}
    </div>`;
  }
  const caixa = (titulo, ajuda, corpo, extra = "") => `<div class="caixa dash-caixa${extra}"><div class="caixa-titulo"><h2>${titulo}</h2>${ajuda ? `<span class="ajuda">${ajuda}</span>` : ""}</div>${corpo}</div>`;
  const vazio = (t) => `<div class="dash-vazio">${t}</div>`;

  function meuDia() {
    const h = hoje(), todos = compromissos();
    const deHoje = todos.filter((x) => x.dia === h);
    const atrasados = todos.filter((x) => x.dia && x.dia < h && x.status !== "feito" && !["prazo", "nf", "pagamento"].includes(x._tipo)).sort((a, b) => a.dia.localeCompare(b.dia));
    const em3 = P.somarDias(h, 3);
    const proximos = todos.filter((x) => x.dia > h && x.dia <= em3 && x.status !== "feito").sort((a, b) => a.dia.localeCompare(b.dia));

    /* Pagamentos: o que tem "Receber até" hoje e o que já passou da data sem ser recebido */
    const naoRecebido = fin.filter((f) => f.status !== "Recebido" && f.receber_ate);
    const pagHoje = naoRecebido.filter((f) => String(f.receber_ate).slice(0, 10) === h);
    const pagAtrasados = naoRecebido.filter((f) => String(f.receber_ate).slice(0, 10) < h).sort((a, b) => String(a.receber_ate).localeCompare(String(b.receber_ate)));
    const linhaPag = (f) => {
      const d = P.diasAte(f.receber_ate);
      return `<div class="dash-linha">
        <span class="dash-titulo"><b>${P.esc(f.marca || "(sem nome)")}</b>${f.parcela ? ` <span class="pilula p-amarelo">${P.esc(f.parcela)}</span>` : ""}</span>
        <span class="dash-valor">${P.moeda(f.cache)}</span>
        ${d < 0 ? `<span class="quando">atrasado ${P.plural(-d, "dia", "dias")}</span>` : ""}
        <button type="button" class="bt" style="height:26px" data-recebido="${f.id}">${P.ic("check", "ic-p")}Recebido</button>
      </div>`;
    };
    const somaHoje = pagHoje.reduce((s, f) => s + P.num(f.cache), 0);

    /* Notas fiscais para emitir */
    const notas = camps.filter((c) => !(P.agenda && P.agenda.arquivada(c)) && c.nota_fiscal !== "Emitida" && (c.nota_fiscal === "Emitir" || c.status === "Emitir NF"));

    const dataLonga = P.paraData(h).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
    const pendHoje = deHoje.filter((x) => x.status !== "feito").length;

    return `
      <div class="dash-cabeca">
        <h2>${dataLonga.charAt(0).toUpperCase() + dataLonga.slice(1)}</h2>
        <p class="fraco">${pendHoje ? `${P.plural(pendHoje, "coisa", "coisas")} pra fazer hoje` : deHoje.length ? "Tudo de hoje está feito ✓" : "Nada marcado pra hoje no calendário"}${pagHoje.length ? ` · ${P.moeda(somaHoje)} pra receber hoje` : ""}${notas.length ? ` · ${P.plural(notas.length, "nota", "notas")} pra emitir` : ""}</p>
      </div>
      <div class="dash-grade">
        ${caixa("Hoje no calendário", "", deHoje.length ? deHoje.map((x) => linhaCompromisso(x, false)).join("") : vazio("Nada marcado pra hoje. Aproveite!"))}
        ${caixa("Pagamentos", "pelo Receber até do Financeiro",
          (pagHoje.length ? `<div class="dash-sub">Para receber hoje</div>${pagHoje.map(linhaPag).join("")}` : vazio("Nenhum pagamento previsto pra hoje."))
          + (pagAtrasados.length ? `<div class="dash-sub alerta">Já passou da data</div>${pagAtrasados.map(linhaPag).join("")}` : ""))}
        ${caixa("Notas fiscais para emitir", "", notas.length ? notas.map((c) => `<div class="dash-linha">
            <span class="dash-titulo" data-abrir="${c.id}" title="Abrir a campanha">${c.emoji ? P.esc(c.emoji) + " " : ""}<b>${P.esc(c.campanha)}</b></span>
            <span class="dash-valor">${P.num(c.valor) ? P.moeda(c.valor) : ""}</span>
            <button type="button" class="bt" style="height:26px" data-emitida="${c.id}" title="Marcar a nota fiscal como emitida">${P.ic("check", "ic-p")}Emitida</button>
            <button type="button" class="bt" style="height:26px" data-abrir="${c.id}">Abrir</button></div>`).join("") : vazio("Nenhuma nota pendente."))}
        ${caixa("Ficou pra trás", "do calendário", atrasados.length ? atrasados.slice(0, 8).map((x) => linhaCompromisso(x, true)).join("") + (atrasados.length > 8 ? `<div class="dash-vazio">+${atrasados.length - 8} no Calendário</div>` : "") : vazio("Nada atrasado. Tudo em dia!"))}
        ${caixa("Próximos 3 dias", "", proximos.length ? proximos.map((x) => linhaCompromisso(x, true)).join("") : vazio("Nada marcado pros próximos dias."), " dash-largo")}
      </div>`;
  }

  function desenhar() {
    P.$("#subDash", el).innerHTML = SUBS.map(([v, t]) => `<button type="button" role="tab" class="sub-aba" data-sub="${v}" aria-selected="${sub === v}">${t}</button>`).join("");
    P.$("#conteudoDash", el).innerHTML = sub === "dia" ? meuDia() : "";
  }

  async function carregar() {
    const [a, c, f, m] = await Promise.all([
      P.ler("calendario", (q) => q.select("*")),
      P.ler("campanhas", (q) => q.select("*")),
      P.ler("financeiro", (q) => q.select("*")),
      P.ler("marcados", (q) => q.select("chave,marcado").like("chave", "cal:%"))
    ]);
    agenda = a || [];
    camps = c || [];
    if (P.videosCamp) await P.videosCamp.juntar(camps);
    fin = (f || []).filter((x) => !x.pessoa || x.pessoa === "Mônica" || x.pessoa === "Casal");
    ticks = {};
    (m || []).forEach((t) => { ticks[t.chave] = t.marcado !== false; });
  }

  /* Ticar: mesma regra do Calendário (tique das campanhas na tabela marcados; itens do calendário mudam o status) */
  async function alternar(tk) {
    const chave = tk.dataset.tick, feito = tk.dataset.feito !== "1";
    if (chave.startsWith("cal:")) {
      ticks[chave] = feito;
      try { const { error } = await banco.from("marcados").upsert({ chave, marcado: feito, atualizado_em: new Date().toISOString() }); if (error) throw error; }
      catch (e) { P.toast(P.erroAmigavel(e, "marcados"), true); }
    } else {
      const id = Number(chave.slice(1));
      if (await P.gravar("calendario", { status: feito ? "feito" : "a fazer" }, id)) { const i = agenda.find((x) => x.id === id); if (i) i.status = feito ? "feito" : "a fazer"; }
    }
    P.toast(feito ? "Feito!" : "Voltou para a fazer");
    desenhar();
  }

  /* Nota fiscal emitida: a campanha passa a "Nota fiscal: Emitida" e sai da lista */
  async function marcarEmitida(id) {
    const c = camps.find((x) => x.id === id);
    if (!c) return;
    if (await P.gravar("campanhas", { nota_fiscal: "Emitida" }, id)) { c.nota_fiscal = "Emitida"; P.toast(`Nota da ${c.campanha} marcada como emitida`); desenhar(); }
  }

  async function marcarRecebido(id) {
    const f = fin.find((x) => x.id === id);
    if (!f) return;
    const dados = { status: "Recebido", recebido: hoje(), fechamento: f.fechamento && f.fechamento !== "futuro" ? f.fechamento : mesDe(hoje()) };
    if (await P.gravar("financeiro", dados, id)) {
      Object.assign(f, dados);
      if (f.campanha_id && P.financeiro) await P.financeiro.atualizarCampanha(f.campanha_id);
      P.toast("Recebido! Já está no Financeiro");
      desenhar();
    }
  }

  P.abas.dashboard = {
    titulo: "Dashboard",
    async montar(alvo) {
      el = alvo;
      await carregar();
      el.innerHTML = `<div class="sub-abas" role="tablist" id="subDash"></div><div id="conteudoDash"></div>`;
      desenhar();
      el.addEventListener("click", (e) => {
        const s = e.target.closest("[data-sub]");
        if (s) { sub = s.dataset.sub; return desenhar(); }
        const tk = e.target.closest("[data-tick]");
        if (tk) return alternar(tk);
        const r = e.target.closest("[data-recebido]");
        if (r) return marcarRecebido(Number(r.dataset.recebido));
        const em = e.target.closest("[data-emitida]");
        if (em) return marcarEmitida(Number(em.dataset.emitida));
        const ab = e.target.closest("[data-abrir]");
        if (ab) P.ir("campanhas", { abrir: Number(ab.dataset.abrir) });
      });
    }
  };
})();
