/* =====================================================================
   ABA MARCAS: a sua base de contatos de empresas
   Ligada às Campanhas pelo nome da marca:
   - na primeira vez, traz todas as marcas que já estão nas campanhas;
   - campanha nova cria a marca aqui sozinha;
   - telefone, Instagram e e-mail preenchidos na campanha vêm para cá.
   ===================================================================== */
(() => {
  const CAMPOS = ["nome", "instagram", "email", "telefone", "situacao", "obs", "ultimo_contato"];
  const SITUACOES = [
    ["lead", "Lead", "p-azul"],
    ["conversando", "Conversando", "p-amarelo"],
    ["cliente", "Cliente", "p-verde"],
    ["parada", "Parada", "p-cinza"]
  ];
  const nomeSit = (s) => (SITUACOES.find((x) => x[0] === s) || [s, s || "Lead"])[1];
  const corSit = (s) => (SITUACOES.find((x) => x[0] === s) || [0, 0, "p-cinza"])[2];

  let marcas = [], camps = [], filtro = "todas", busca = "", el = null;

  /* ---------- Ligação com as Campanhas ---------- */
  /* O nome da marca de uma campanha: o Cliente, se preenchido; senão o nome da campanha sem o "(2)" */
  const nomeDaMarca = (c) => String((c.cliente || "").trim() || c.campanha || "").replace(/\s*\(\d+\)\s*$/, "").trim();
  const chave = (nome) => P.normal(nome).replace(/[^a-z0-9]+/g, " ").trim();
  const arquivada = (c) => c.etapa === "Arquivado" || c.etapa === "Organização";
  /* Situação pela etapa das campanhas: trabalhou ou está trabalhando = Cliente; negociando = Conversando; só arquivadas = Parada */
  function situacaoDe(lista) {
    if (lista.every(arquivada)) return "parada";
    if (lista.some((c) => !arquivada(c) && c.etapa !== "Negociação")) return "cliente";
    return "conversando";
  }
  const diaDe = (c) => String(c.criado_em || "").slice(0, 10) || P.hoje();

  P.marcasSync = {
    nomeDaMarca, chave,
    /* Acha a marca de uma campanha (para mostrar Instagram e e-mail na ficha da campanha) */
    async acharDeCampanha(c) {
      const k = chave(nomeDaMarca(c));
      if (!k) return null;
      const { data } = await banco.from("marcas").select("*");
      return (data || []).find((m) => chave(m.nome) === k) || null;
    },
    /* Campanha salva: cria a marca (se não existir) e atualiza o contato */
    async daCampanha(c, extras = {}) {
      const nome = nomeDaMarca(c), k = chave(nome);
      if (!k || c.exemplo) return;
      try {
        const { data, error } = await banco.from("marcas").select("*");
        if (error) throw error;
        const m = (data || []).find((x) => chave(x.nome) === k);
        const contato = {};
        if (c.telefone && c.telefone.trim()) contato.telefone = c.telefone.trim();
        if (extras.instagram && extras.instagram.trim()) contato.instagram = "@" + P.instaUsuario(extras.instagram);
        if (extras.email && extras.email.trim()) contato.email = extras.email.trim();
        if (!m) {
          await banco.from("marcas").insert({
            nome, ...contato, situacao: situacaoDe([c]), ultimo_contato: P.hoje(), origem: "campanha",
            obs: c.plataforma ? `Plataforma de abordagem: ${c.plataforma}` : ""
          });
          P.toast(`${nome} também entrou na aba Marcas`);
          return;
        }
        const mudou = {};
        for (const k2 in contato) if (contato[k2] !== (m[k2] || "")) mudou[k2] = contato[k2];
        if (m.situacao === "lead" || m.situacao === "conversando") { const s = situacaoDe([c]); if (s === "cliente") mudou.situacao = s; }
        if (!m.ultimo_contato || m.ultimo_contato < P.hoje()) mudou.ultimo_contato = P.hoje();
        if (Object.keys(mudou).length) await banco.from("marcas").update(mudou).eq("id", m.id);
      } catch (e) { /* sem a tabela marcas: a campanha salva normal */ }
    }
  };

  /* Na primeira vez que a aba abre, traz todas as marcas das campanhas (fica anotado em "ajustes") */
  async function importarUmaVez() {
    let feito = false;
    try { feito = localStorage.getItem("painel-marcas-importadas") === "1"; } catch (e) { /* ok */ }
    if (!feito) {
      try {
        const { data } = await banco.from("ajustes").select("valor").eq("chave", "marcas.importadas").maybeSingle();
        feito = !!(data && data.valor && data.valor.feito);
      } catch (e) { /* ok */ }
    }
    if (feito) return 0;
    const grupos = new Map();
    camps.filter((c) => !c.exemplo).forEach((c) => {
      const nome = nomeDaMarca(c), k = chave(nome);
      if (!k) return;
      if (!grupos.has(k)) grupos.set(k, { nome, lista: [] });
      grupos.get(k).lista.push(c);
    });
    const existentes = new Map(marcas.map((m) => [chave(m.nome), m]));
    const novas = [], atualizar = [];
    for (const [k, g] of grupos) {
      const lista = g.lista.sort((a, b) => diaDe(b).localeCompare(diaDe(a)));
      const telefone = (lista.find((c) => c.telefone && c.telefone.trim()) || {}).telefone || "";
      const plataformas = [...new Set(lista.map((c) => c.plataforma).filter(Boolean))];
      const m = existentes.get(k);
      if (!m) {
        novas.push({
          nome: g.nome, telefone, situacao: situacaoDe(lista), ultimo_contato: diaDe(lista[0]), origem: "campanha",
          obs: [plataformas.length ? `Plataforma de abordagem: ${plataformas.join(", ")}` : "", `${P.plural(lista.length, "campanha", "campanhas")} no painel`].filter(Boolean).join(" · ")
        });
      } else if (!m.telefone && telefone) atualizar.push([m.id, { telefone }]);
    }
    let ok = true;
    if (novas.length) ok = await P.gravar("marcas", novas);
    for (const [id, d] of atualizar) await P.gravar("marcas", d, id);
    if (ok) {
      try { localStorage.setItem("painel-marcas-importadas", "1"); } catch (e) { /* ok */ }
      try { await banco.from("ajustes").upsert({ chave: "marcas.importadas", valor: { feito: true }, atualizado_em: new Date().toISOString() }); } catch (e) { /* ok */ }
    }
    return novas.length;
  }

  /* ---------- Tabela ---------- */
  const campanhasDa = (m) => { const k = chave(m.nome); return camps.filter((c) => chave(nomeDaMarca(c)) === k); };

  function filtradas() {
    const b = P.normal(busca).replace(/^@/, "");
    return marcas.filter((m) =>
      (filtro === "todas" || m.situacao === filtro) &&
      (!b || [m.nome, m.instagram, m.email].some((x) => P.normal(x).replace(/^@/, "").includes(b))));
  }

  function linha(m) {
    const insta = P.instaUsuario(m.instagram);
    const wa = P.whatsLink(m.telefone);
    const n = campanhasDa(m).length;
    return `<tr class="clicavel" data-id="${m.id}">
      <td><b style="font-weight:500">${P.esc(m.nome || "(sem nome)")}</b>${P.seloExemplo(m)}${m.origem === "site" ? ' <span class="pilula p-rosa">pelo site</span>' : ""}${n ? ` <button type="button" class="pilula p-azul" style="border:0;cursor:pointer" data-campanhas="${P.esc(m.nome)}" title="Ver as campanhas desta marca">${P.plural(n, "campanha", "campanhas")}</button>` : ""}</td>
      <td>${insta ? `<a href="https://instagram.com/${encodeURIComponent(insta)}" target="_blank" rel="noopener" data-link>@${P.esc(insta)}</a>` : '<span class="fraco"></span>'}</td>
      <td class="corta">${m.email ? `<a href="mailto:${P.esc(m.email)}" data-link>${P.esc(m.email)}</a>` : ""}</td>
      <td style="white-space:nowrap">${P.esc(m.telefone)}${wa ? `<span class="mini-links"><a class="bt bt-icone" href="${wa}" target="_blank" rel="noopener" data-link aria-label="Abrir conversa no WhatsApp" title="Abrir no WhatsApp">${P.ic("whats", "ic-p")}</a></span>` : ""}</td>
      <td><span class="pilula p-bolinha ${corSit(m.situacao)}">${nomeSit(m.situacao)}</span></td>
      <td class="corta fraco" title="${P.esc(m.obs)}">${P.esc(m.obs)}</td>
      <td class="fraco" style="white-space:nowrap">${P.dataBR(m.ultimo_contato)}</td>
    </tr>`;
  }

  function desenhar() {
    const lista = filtradas();
    const conta = (s) => marcas.filter((m) => m.situacao === s).length;
    P.$("#chipsSit", el).innerHTML = [["todas", "Todas"], ...SITUACOES].map(([v, t]) =>
      `<button type="button" class="chip" data-sit="${v}" aria-pressed="${filtro === v}">${t} <small>${v === "todas" ? marcas.length : conta(v)}</small></button>`).join("");
    P.$("#corpoMarcas", el).innerHTML = lista.map(linha).join("") ||
      `<tr><td colspan="7" class="vazio">${marcas.length ? "Nenhuma marca encontrada com essa busca." : "A sua base ainda está vazia. Clique em \"Adicionar marca\"."}</td></tr>`;
  }

  function abrirForm(m = null) {
    P.formulario({
      titulo: m ? "Editar marca" : "Adicionar marca",
      valores: m || { situacao: "lead", ultimo_contato: P.hoje() },
      campos: [
        { n: "nome", r: "Marca", obrig: true },
        { n: "instagram", r: "Instagram", meia: true, ajuda: "Ex: @marca" },
        { n: "email", r: "E-mail", tipo: "email", meia: true },
        { n: "telefone", r: "Telefone / WhatsApp", tipo: "tel", meia: true, ajuda: "Com DDD. Ex: 16 99999-9999" },
        { n: "situacao", r: "Situação", tipo: "pilulas", meia: true, opcoes: SITUACOES.map(([v, t, c]) => [v, t, "p-bolinha " + c]) },
        { n: "ultimo_contato", r: "Último contato", tipo: "data", meia: true },
        { n: "obs", r: "Observação", tipo: "area" }
      ],
      salvar: async (dados) => {
        if (dados.instagram) dados.instagram = "@" + P.instaUsuario(dados.instagram);
        const ok = await P.gravar("marcas", dados, m ? m.id : null);
        if (ok) { P.toast(m ? "Marca atualizada" : "Marca adicionada"); await carregar(); desenhar(); }
        return ok;
      },
      apagar: m ? async () => { const ok = await P.apagar("marcas", m.id, `Apagar ${m.nome || "esta marca"} da sua base?`); if (ok) { await carregar(); desenhar(); } return ok; } : null
    });
  }

  function baixar() {
    const lista = filtradas().filter((m) => !m.exemplo);
    if (!lista.length) { P.toast("Não tem nenhuma marca para baixar ainda", true); return; }
    P.baixarCSV(`marcas-${P.hoje()}.csv`,
      ["Marca", "Instagram", "E-mail", "Telefone", "Situação", "Observação", "Último contato", "Campanhas", "Origem"],
      lista.map((m) => [m.nome, m.instagram, m.email, m.telefone, nomeSit(m.situacao), m.obs, P.dataBR(m.ultimo_contato), campanhasDa(m).length,
        m.origem === "site" ? "Formulário do site" : m.origem === "campanha" ? "Campanhas" : "Painel"]));
  }

  async function carregar() {
    const [lidas, cs] = await Promise.all([
      P.ler("marcas", (q) => q.select("*").order("criado_em", { ascending: false })),
      P.ler("campanhas", (q) => q.select("*"))
    ]);
    marcas = lidas || [];
    camps = cs || [];
    P.conferirCampos("marcas", marcas, CAMPOS);
  }

  P.abas.marcas = {
    titulo: "Marcas",
    async montar(alvo) {
      el = alvo;
      busca = ""; filtro = "todas";
      P.acoes(`<button type="button" class="bt" id="btBaixarMarcas">${P.ic("baixar", "ic-p")}Baixar CSV</button>
               <button type="button" class="bt bt-rosa" id="btNovaMarca">${P.ic("mais", "ic-p")}Adicionar marca</button>`);
      P.$("#btNovaMarca").addEventListener("click", () => abrirForm());
      P.$("#btBaixarMarcas").addEventListener("click", baixar);
      await carregar();
      /* primeira vez: traz as marcas que estão nas campanhas */
      const trazidas = await importarUmaVez();
      if (trazidas) { await carregar(); P.toast(`${P.plural(trazidas, "marca veio", "marcas vieram")} das suas campanhas`); }
      el.innerHTML = `<div class="caixa">
        <div class="ferramentas">
          <label class="busca">${P.ic("busca", "ic-p")}<input class="entrada" type="search" id="buscaMarcas" placeholder="Buscar por nome, @ ou e-mail" aria-label="Buscar marcas"></label>
          <div class="chips" id="chipsSit"></div>
        </div>
        <div class="tabela-rolagem"><table class="tabela">
          <thead><tr><th>Marca</th><th>Instagram</th><th>E-mail</th><th>Telefone</th><th>Situação</th><th>Observação</th><th>Último contato</th></tr></thead>
          <tbody id="corpoMarcas"></tbody>
        </table></div>
      </div>`;
      desenhar();
      P.$("#buscaMarcas", el).addEventListener("input", (e) => { busca = e.target.value; desenhar(); });
      el.addEventListener("click", (e) => {
        const chip = e.target.closest("[data-sit]");
        if (chip) { filtro = chip.dataset.sit; desenhar(); return; }
        const vc = e.target.closest("[data-campanhas]");
        if (vc) { P.ir("campanhas", { busca: vc.dataset.campanhas }); return; }
        if (e.target.closest("[data-link]")) return; /* WhatsApp, Instagram e e-mail abrem sem editar */
        const tr = e.target.closest("tr[data-id]");
        if (tr) abrirForm(marcas.find((m) => m.id === Number(tr.dataset.id)));
      });
    }
  };
})();
