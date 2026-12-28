/* =====================================================================
   ABA CALENDÁRIO: o mês inteiro, com o que gravar, editar e postar,
   e os prazos das campanhas puxados sozinhos da tabela campanhas
   ===================================================================== */
(() => {
  const CAMPOS = ["titulo", "marca", "tipo", "data", "status"];
  const TIPOS = [["gravar", "Gravar"], ["editar", "Editar"], ["postar", "Postar"]];
  const ORDEM_TIPO = { gravar: 0, editar: 1, postar: 2, prazo: 3, nf: 4, pagamento: 5 };
  const EXTRAS = { prazo: "Entrega", nf: "NF", pagamento: "Pagamento" };
  /* nome do cartão depois de feito: mostra o que aconteceu naquele dia */
  const FEITO = { gravar: "Gravado: ", editar: "Editado: ", postar: "Postado: ", prazo: "Entregue: ", nf: "NF emitida: ", pagamento: "Pago: " };
  const CAMPO_DATA = { gravar: "dia_gravacao", editar: "dia_edicao", postar: "dia_postagem", prazo: "prazo", nf: "dia_nf", pagamento: "previsao_pagamento" };
  const SEMANA = ["seg", "ter", "qua", "qui", "sex", "sáb", "dom"];
  const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

  let itens = [], prazos = [], nomesMarcas = [], nomesCampanhas = [];
  let ano, mes, filtro = "todos", el = null;

  const nomeTipo = (t) => EXTRAS[t] || (TIPOS.find((x) => x[0] === t) || [t, t])[1];

  /* postado: concluída ou já na parte de pagamento */
  const postou = (c) => concluida(c) || ["Aguardando Pagamento", "Emitir NF"].includes(c.status);
  /* Campanhas: a gravação conta como feita quando a campanha chega na Pós-Produção,
     a edição quando chega em aprovação, postagem ou depois, e o prazo quando foi concluída */
  const ETAPAS = ["Arquivado", "Negociação", "Pré-Produção", "Produção", "Pós-Produção", "Aguardando Pagamento", "Finalizado"];
  const DEPOIS_DA_EDICAO = ["Enviar para Aprovação", "Aguardando Aprovação", "Postar", "Aguardando Pagamento", "Emitir NF", "Concluído", "Entregue"];
  const etapaPos = (c) => ETAPAS.indexOf(c.etapa || (c.ativa === false ? "Finalizado" : "Negociação"));
  const concluida = (c) => c.status === "Entregue" || c.status === "Concluído" || c.etapa === "Finalizado" || c.ativa === false;
  const gravou = (c) => concluida(c) || etapaPos(c) >= ETAPAS.indexOf("Pós-Produção") || editou(c); /* se já editou, já gravou */
  const editou = (c) => concluida(c) || etapaPos(c) >= ETAPAS.indexOf("Aguardando Pagamento") || DEPOIS_DA_EDICAO.includes(c.status);

  /* ---------- Campanhas com mais de um vídeo ----------
     O Vídeo 1 são as datas da própria campanha. Os outros ficam na tabela "ajustes",
     chave campanha.videos:ID = { prox, lista: [{ n, nome, dia_gravacao, dia_edicao, prazo, dia_postagem }] }.
     O n nunca se repete, e os tiques de cada vídeo usam a chave cal:tipo:ID:vN. */
  P.videosCamp = {
    /* coloca c._videos em cada campanha; devolve false se não conseguiu ler */
    async juntar(camps) {
      const { data, error } = await banco.from("ajustes").select("chave,valor").like("chave", "campanha.videos:%");
      const mapa = {};
      (data || []).forEach((l) => { if (String(l.chave).startsWith("campanha.videos:")) mapa[String(l.chave).split(":")[1]] = l.valor; });
      camps.forEach((c) => { const v = mapa[c.id]; c._videos = v && Array.isArray(v.lista) ? v : { prox: 2, lista: [] }; });
      if (error) P.avisar("videos-camp", "Não consegui ler os vídeos separados das campanhas agora. Recarregue a página.");
      return !error;
    },
    async salvar(id, valor) {
      try {
        const { error } = await banco.from("ajustes").upsert({ chave: `campanha.videos:${id}`, valor, atualizado_em: new Date().toISOString() });
        if (error) throw error;
        return true;
      } catch (e) { P.toast(P.erroAmigavel(e, "ajustes"), true); return false; }
    },
    extras: (c) => (c && c._videos && c._videos.lista) || [],
    nome: (v, i) => String(v.nome || "").trim() || `vídeo ${i + 2}`
  };

  /* Os compromissos que vêm sozinhos das campanhas: gravar, editar e prazo de entrega */
  /* Checklist: o que você ticou fica na tabela "marcados" (chave cal:tipo:id).
     Se você ticou ou desticou, vale o seu tique; se não mexeu, vale o automático pela etapa/status. */
  let ticks = {};
  const comTique = (chave, auto) => (chave in ticks ? (ticks[chave] ? "feito" : "a fazer") : auto ? "feito" : "a fazer");
  function daCampanha(c) {
    const base = { _camp: true, id: c.id, titulo: c.campanha || "Campanha", marca: c.cliente };
    const extras = P.videosCamp.extras(c);
    /* v = { n, nome } quando o item é de um vídeo específico */
    const um = (tipo, data, rotulo, auto, v = null) => {
      if (!data) return null;
      const chave = `cal:${tipo}:${c.id}${v && v.n ? `:v${v.n}` : ""}`, status = comTique(chave, auto);
      const doVideo = v ? { titulo: `${base.titulo} · ${v.nome}`, marca: c.cliente === c.campanha ? "" : c.cliente, _n: v.n || null } : {};
      return { ...base, ...doVideo, _tipo: tipo, data, chave, status, rotulo: status === "feito" && FEITO[tipo] ? FEITO[tipo] : rotulo };
    };
    const v1 = extras.length ? { n: null, nome: "vídeo 1" } : null;
    return [
      um("gravar", c.dia_gravacao, "Gravar: ", gravou(c), v1),
      um("editar", c.dia_edicao, "Editar: ", editou(c), v1),
      um("postar", c.dia_postagem, "Postar: ", postou(c), v1),
      um("prazo", c.prazo, "Entrega: ", concluida(c) || DEPOIS_DA_EDICAO.includes(c.status), v1),
      /* os outros vídeos: só contam como feitos com o seu tique (ou com a campanha concluída) */
      ...extras.flatMap((x, i) => {
        const v = { n: x.n, nome: P.videosCamp.nome(x, i) };
        return [
          um("gravar", x.dia_gravacao, "Gravar: ", concluida(c), v),
          um("editar", x.dia_edicao, "Editar: ", concluida(c), v),
          um("postar", x.dia_postagem, "Postar: ", concluida(c), v),
          um("prazo", x.prazo, "Entrega: ", concluida(c), v)
        ];
      }),
      c.nota_fiscal === "Não é necessário" ? null : um("nf", c.dia_nf, "Emitir NF: ", c.nota_fiscal === "Emitida"),
      um("pagamento", c.previsao_pagamento, "Receber: ", c.pagamento === "Pago" || concluida(c))
    ].filter(Boolean);
  }


  /* As mesmas regras ficam disponíveis para o Dashboard (Meu Dia) */
  P.agenda = {
    daCampanha: (c, tiques) => { const antes = ticks; ticks = tiques || {}; try { return daCampanha(c); } finally { ticks = antes; } },
    arquivada: (c) => c.etapa === "Arquivado" || c.etapa === "Organização"
  };

  /* Ticar ou desticar um item (do calendário ou de uma campanha) */
  async function alternar(tk) {
    const chave = tk.dataset.tick, feito = tk.dataset.feito !== "1";
    if (chave.startsWith("cal:")) {
      ticks[chave] = feito;
      desenhar();
      try {
        const { error } = await banco.from("marcados").upsert({ chave, marcado: feito, atualizado_em: new Date().toISOString() });
        if (error) throw error;
      } catch (e) { P.toast(P.erroAmigavel(e, "marcados"), true); }
    } else {
      const id = Number(chave.slice(1)), item = itens.find((x) => x.id === id);
      if (await P.gravar("calendario", { status: feito ? "feito" : "a fazer" }, id)) { if (item) item.status = feito ? "feito" : "a fazer"; desenhar(); }
    }
    P.toast(feito ? "Feito!" : "Voltou para a fazer");
  }

  /* Junta os itens do calendário com o que vem das campanhas */
  function doDia(iso) {
    const a = itens.filter((i) => String(i.data).slice(0, 10) === iso).map((i) => ({ ...i, _tipo: i.tipo || "gravar" }));
    const b = prazos.flatMap(daCampanha).filter((x) => String(x.data).slice(0, 10) === iso);
    return [...a, ...b]
      .filter((x) => filtro === "todos" || x._tipo === filtro)
      .sort((x, y) => (ORDEM_TIPO[x._tipo] ?? 9) - (ORDEM_TIPO[y._tipo] ?? 9));
  }

  /* Itens seus sem detalhe aparecem como "Postar: HONOR"; com detalhe, "Postar: HONOR · vídeo 1" */
  function rotuloDe(x) {
    if (x._camp) return x.rotulo + x.titulo;
    const t = String(x.titulo || "").trim(), m = String(x.marca || "").trim();
    if (!t) return m ? `${nomeTipo(x._tipo)}: ${m}` : "(sem título)";
    return m && !t.toLowerCase().includes(m.toLowerCase()) ? `${nomeTipo(x._tipo)}: ${m} · ${t}` : t;
  }

  function itemHtml(x) {
    const feito = x.status === "feito";
    const rotulo = rotuloDe(x);
    const tique = x._camp ? x.chave : `c${x.id}`;
    return `<div role="button" tabindex="0" draggable="true" class="cal-item t-${x._tipo}${feito ? " feito" : ""}${x._camp && feito ? " registro" : ""}" data-item="${x._camp ? "p" : "c"}${x.id}" data-mover="${x._camp ? "p" : "c"}:${x._tipo}:${x.id}${x._n ? ":" + x._n : ""}" title="${P.esc(rotulo + (x.marca && x.marca !== x.titulo ? " · " + x.marca : "") + (x._camp ? " (da campanha)" : ""))}">
      <span class="cal-check${feito ? " marcado" : ""}" data-tick="${P.esc(tique)}" data-feito="${feito ? "1" : "0"}" role="checkbox" aria-checked="${feito}" aria-label="${feito ? "Desmarcar" : "Marcar como feito"}" title="${feito ? "Feito. Clique para desmarcar" : "Marcar como feito"}">${feito ? P.ic("check", "ic-p") : ""}</span>
      <span class="cal-rotulo">${P.esc(rotulo)}</span></div>`;
  }

  function grade() {
    const primeiro = new Date(ano, mes, 1);
    const recuo = (primeiro.getDay() + 6) % 7; /* segunda = 0 */
    const diasNoMes = new Date(ano, mes + 1, 0).getDate();
    const semanas = Math.ceil((recuo + diasNoMes) / 7);
    const inicio = P.somarDias(P.iso(primeiro), -recuo);
    const hoje = P.hoje();
    let html = SEMANA.map((d) => `<div class="cal-semana">${d}</div>`).join("");
    for (let i = 0; i < semanas * 7; i++) {
      const iso = P.somarDias(inicio, i);
      const d = P.paraData(iso);
      const lista = doDia(iso);
      const fora = d.getMonth() !== mes;
      html += `<div class="cal-dia${fora ? " fora" : ""}${iso === hoje ? " hoje" : ""}" data-dia="${iso}">
        <span class="cal-num">${d.getDate()}</span>
        <button type="button" class="cal-mais-add" data-novo="${iso}" aria-label="Adicionar no dia ${P.dataBR(iso)}">${P.ic("mais", "ic-p")}</button>
        ${lista.slice(0, 3).map(itemHtml).join("")}
        ${lista.length > 3 ? `<button type="button" class="cal-ver-mais" data-ver="${iso}">+${lista.length - 3} mais</button>` : ""}
      </div>`;
    }
    return html;
  }

  function atrasados() {
    const hoje = P.hoje();
    const daAgenda = itens.map((i) => ({ ...i, _tipo: i.tipo || "gravar" }));
    const lista = [...daAgenda, ...prazos.flatMap(daCampanha).filter((x) => x._tipo !== "prazo")]
      .filter((i) => i.status !== "feito" && i.data && String(i.data).slice(0, 10) < hoje)
      .sort((a, b) => String(a.data).localeCompare(String(b.data)));
    if (!lista.length) return `<div class="vazio">Nada ficou pra trás. Tudo em dia!</div>`;
    return `<div class="atrasos">${lista.map((i) => {
      const dias = -P.diasAte(i.data);
      /* "Feito" tica o item; nas campanhas dá também para abrir a ficha */
      const botao = `${i._camp ? `<button type="button" class="bt" style="height:28px" data-item="p${i.id}">${P.ic("maleta", "ic-p")}Abrir</button>` : ""}
        <button type="button" class="bt" style="height:28px" data-tick="${P.esc(i._camp ? i.chave : "c" + i.id)}" data-feito="0">${P.ic("check", "ic-p")}Feito</button>`;
      return `<div class="atraso"><span class="pilula t-${P.esc(i._tipo)}">${nomeTipo(i._tipo)}</span>
        <span><b style="font-weight:500">${P.esc(i._camp ? i.titulo : rotuloDe(i))}</b>${i._camp && i.marca && i.marca !== i.titulo ? ` <span class="fraco">· ${P.esc(i.marca)}</span>` : ""}${i._camp ? ' <span class="pilula p-rosa">campanha</span>' : ""}${P.seloExemplo(i)}</span>
        <span class="quando">${P.dataBR(i.data)} · há ${P.plural(dias, "dia", "dias")}</span>
        ${botao}</div>`;
    }).join("")}</div>`;
  }

  function desenhar() {
    P.$("#mesAtual", el).textContent = `${MESES[mes]} ${ano}`;
    P.$("#chipsTipo", el).innerHTML = [["todos", "Todos"], ...TIPOS, ["prazo", "Entregas"], ["nf", "NF"], ["pagamento", "Pagamentos"]].map(([v, t]) =>
      `<button type="button" class="chip" data-tipo="${v}" aria-pressed="${filtro === v}">${t}</button>`).join("");
    P.$("#gradeCal", el).innerHTML = grade();
    P.$("#atrasos", el).innerHTML = atrasados();
  }

  function abrirForm(item = null, dataInicial = P.hoje()) {
    P.formulario({
      titulo: item ? "Editar no calendário" : `Adicionar em ${P.dataBR(dataInicial)}`,
      valores: item || { data: dataInicial, tipo: "postar", status: "a fazer" },
      campos: [
        { n: "marca", r: "Marca ou campanha", meia: true, lista: [...new Set([...nomesCampanhas, ...nomesMarcas])].sort() },
        { n: "tipo", r: "Tipo", tipo: "opcoes", meia: true, opcoes: TIPOS },
        { n: "titulo", r: "Detalhe (opcional)", ajuda: "Ex.: vídeo 1, vídeo 2, stories" },
        { n: "data", r: "Data", tipo: "data", meia: true, obrig: true },
        { n: "status", r: "Status", tipo: "opcoes", meia: true, opcoes: [["a fazer", "A fazer"], ["feito", "Feito"]] }
      ],
      salvar: async (dados) => {
        dados.titulo = String(dados.titulo || "").trim();
        dados.marca = String(dados.marca || "").trim();
        if (!dados.titulo && !dados.marca) { P.toast("Coloque a marca ou um detalhe", true); return false; }
        const ok = await P.gravar("calendario", dados, item ? item.id : null);
        if (ok) { P.toast(item ? "Atualizado" : "Adicionado ao calendário"); await carregar(); desenhar(); }
        return ok;
      },
      apagar: item ? async () => { const ok = await P.apagar("calendario", item.id); if (ok) { await carregar(); desenhar(); } return ok; } : null
    });
  }

  function abrirDia(iso) {
    const lista = doDia(iso);
    const f = P.janela({
      titulo: P.esc(P.paraData(iso).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })),
      corpo: `<div style="display:grid;gap:6px">${lista.map((x) => `${itemHtml(x).replace('class="cal-item', 'style="font-size:13px;padding:6px 10px" class="cal-item')}`).join("")}</div>`,
      pe: `<div class="direita"><button type="button" class="bt bt-rosa" data-add>${P.ic("mais", "ic-p")}Adicionar neste dia</button></div>`
    });
    P.$("[data-add]", f).addEventListener("click", () => abrirForm(null, iso));
    f.addEventListener("click", async (e) => {
      const tk = e.target.closest("[data-tick]");
      if (tk) { await alternar(tk); P.fecharJanela(); abrirDia(iso); return; }
      const b = e.target.closest("[data-item]");
      if (b) abrirItem(b.dataset.item);
    });
  }

  function abrirItem(chave) {
    const id = Number(chave.slice(1));
    if (chave[0] === "p") {
      P.fecharJanela();
      P.ir("campanhas", { abrir: id }); /* abre a ficha da campanha */
      return;
    }
    abrirForm(itens.find((x) => x.id === id));
  }

  async function carregar() {
    const [lidos, camps, marcados] = await Promise.all([
      P.ler("calendario", (q) => q.select("*").order("data", { ascending: true })),
      P.ler("campanhas", (q) => q.select("*")),
      P.ler("marcados", (q) => q.select("chave,marcado").like("chave", "cal:%"))
    ]);
    itens = lidos || [];
    nomesCampanhas = [...new Set((camps || []).filter((c) => c.etapa !== "Arquivado" && c.etapa !== "Organização").flatMap((c) => [c.cliente, c.campanha]).map((n) => String(n || "").trim()).filter(Boolean))];
    ticks = {};
    (marcados || []).forEach((m) => { if (String(m.chave).startsWith("cal:")) ticks[m.chave] = m.marcado !== false; });
    /* Campanhas arquivadas (marcas que não responderam) não aparecem no calendário */
    await P.videosCamp.juntar(camps || []);
    prazos = (camps || []).filter((c) => (Object.values(CAMPO_DATA).some((k) => c[k]) || P.videosCamp.extras(c).length) && c.etapa !== "Arquivado" && c.etapa !== "Organização");
    P.conferirCampos("calendario", itens, CAMPOS);
  }

  P.abas.calendario = {
    titulo: "Calendário",
    async montar(alvo) {
      el = alvo;
      const agora = new Date();
      if (ano == null) { ano = agora.getFullYear(); mes = agora.getMonth(); }
      P.acoes(`<button type="button" class="bt bt-rosa" id="btNovoCal">${P.ic("mais", "ic-p")}Adicionar</button>`);
      P.$("#btNovoCal").addEventListener("click", () => abrirForm());
      await carregar();
      P.ler("marcas", (q) => q.select("nome")).then((m) => { nomesMarcas = [...new Set((m || []).map((x) => x.nome).filter(Boolean))].sort(); });

      el.innerHTML = `<div class="caixa">
          <div class="ferramentas">
            <div class="cal-nav">
              <button type="button" class="bt bt-icone" id="mesAntes" aria-label="Mês anterior">${P.ic("esquerda")}</button>
              <h2 id="mesAtual"></h2>
              <button type="button" class="bt bt-icone" id="mesDepois" aria-label="Próximo mês">${P.ic("direita")}</button>
              <button type="button" class="bt" id="esteMes" style="height:30px">Este mês</button>
            </div>
            <div class="chips direita" id="chipsTipo"></div>
          </div>
          <div class="cal" id="gradeCal"></div>
        </div>
        <div class="caixa"><div class="caixa-titulo"><h2>Ficou pra trás</h2><span class="ajuda">O que passou do dia e não foi feito</span></div><div id="atrasos"></div></div>`;
      desenhar();

      el.addEventListener("click", async (e) => {
        const t = e.target;
        if (t.closest("#mesAntes")) { mes--; if (mes < 0) { mes = 11; ano--; } return desenhar(); }
        if (t.closest("#mesDepois")) { mes++; if (mes > 11) { mes = 0; ano++; } return desenhar(); }
        if (t.closest("#esteMes")) { ano = new Date().getFullYear(); mes = new Date().getMonth(); return desenhar(); }
        const chip = t.closest("[data-tipo]");
        if (chip) { filtro = chip.dataset.tipo; return desenhar(); }
        const tk = t.closest("[data-tick]");
        if (tk) return alternar(tk); /* a bolinha (ou o botão Feito) tica sem abrir a ficha */
        const item = t.closest("[data-item]");
        if (item) return abrirItem(item.dataset.item);
        const ver = t.closest("[data-ver]");
        if (ver) return abrirDia(ver.dataset.ver);
        const novo = t.closest("[data-novo]");
        if (novo) return abrirForm(null, novo.dataset.novo);
        const dia = t.closest(".cal-dia");
        if (dia) abrirForm(null, dia.dataset.dia);
      });

      /* Arrastar um item para outro dia.
         Itens das campanhas mudam a data certa da campanha: Gravar = dia de gravação,
         Editar = dia de edição, Prazo = prazo de entrega. */
      let arrastado = null;
      el.addEventListener("dragstart", (e) => {
        const it = e.target.closest("[data-mover]");
        if (!it) return;
        arrastado = it.dataset.mover;
        it.classList.add("arrastando");
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", arrastado);
      });
      el.addEventListener("dragend", (e) => {
        const it = e.target.closest("[data-mover]");
        if (it) it.classList.remove("arrastando");
        P.$$(".cal-dia.solta", el).forEach((d) => d.classList.remove("solta"));
      });
      el.addEventListener("dragover", (e) => {
        const d = e.target.closest(".cal-dia");
        if (!d || !arrastado) return;
        e.preventDefault();
        P.$$(".cal-dia.solta", el).forEach((x) => x !== d && x.classList.remove("solta"));
        d.classList.add("solta");
      });
      el.addEventListener("drop", async (e) => {
        const d = e.target.closest(".cal-dia");
        if (!d || !arrastado) return;
        e.preventDefault();
        d.classList.remove("solta");
        const [origem, tipo, idTxt, nVideo] = arrastado.split(":"), id = Number(idTxt), novaData = d.dataset.dia;
        arrastado = null;
        if (origem === "c") {
          const item = itens.find((x) => x.id === id);
          if (!item || String(item.data).slice(0, 10) === novaData) return;
          if (await P.gravar("calendario", { data: novaData }, id)) { item.data = novaData; P.toast(`${item.titulo || "Item"} foi para ${P.dataBR(novaData)}`); desenhar(); }
        } else {
          const campo = CAMPO_DATA[tipo];
          const c = prazos.find((x) => x.id === id);
          /* item de outro vídeo da campanha: muda só a data daquele vídeo */
          if (nVideo) {
            const v = P.videosCamp.extras(c).find((x) => x.n === Number(nVideo));
            if (!campo || !v || String(v[campo] || "").slice(0, 10) === novaData) return;
            const antes = v[campo];
            v[campo] = novaData;
            if (await P.videosCamp.salvar(id, c._videos)) P.toast(`${nomeTipo(tipo)} · ${c.campanha}, ${P.videosCamp.nome(v, P.videosCamp.extras(c).indexOf(v))} foi para ${P.dataBR(novaData)}`);
            else v[campo] = antes;
            return desenhar();
          }
          if (!campo || !c || String(c[campo] || "").slice(0, 10) === novaData) return;
          if (await P.gravar("campanhas", { [campo]: novaData }, id)) {
            c[campo] = novaData;
            P.toast(`${nomeTipo(tipo)} · ${c.campanha} foi para ${P.dataBR(novaData)}`);
            desenhar();
          }
        }
      });
    }
  };
})();
