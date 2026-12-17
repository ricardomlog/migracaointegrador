/* Protótipo navegável do LogHub com a proposta de migração do Integrador.
   SPA sem dependências: rotas por hash (#/modulo/pagina/id). */
(function () {
  const D = window.D;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const brl = n => 'R$ ' + n.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
  const mi = n => 'R$ ' + (n / 1e6).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' mi';
  const conta = id => D.contas.find(c => c.id === id);

  // ---------- ícones ----------
  const P = {
    chart: '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>',
    trend: '<path d="m3 17 6-6 4 4 8-8"/><path d="M14 7h7v7"/>',
    chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    printer: '<path d="M6 9V2h12v7"/><rect x="6" y="14" width="12" height="8"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/>',
    brief: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    bug: '<rect x="8" y="6" width="8" height="14" rx="4"/><path d="M19 7l-3 2M5 7l3 2M19 19l-3-2M5 19l3-2M20 13h-4M4 13h4"/>',
    home: '<path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
    inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8"/>',
    clip: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>',
    check: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
    cart: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18M16 10a4 4 0 0 1-8 0"/>',
    kanban: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v18"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    badge: '<path d="M9 12l2 2 4-4"/><path d="M12 2l2.4 2.1 3.2-.3.7 3.1 2.8 1.6-1.3 2.9 1.3 2.9-2.8 1.6-.7 3.1-3.2-.3L12 22l-2.4-2.1-3.2.3-.7-3.1-2.8-1.6L4.2 12 2.9 9.1l2.8-1.6.7-3.1 3.2.3z"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    truck: '<path d="M1 3h15v13H1zM16 8h4l3 3v5h-7z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>',
    box: '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="M3.3 7 12 12l8.7-5M12 22V12"/>',
    layers: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/>',
    gift: '<rect x="3" y="8" width="18" height="4"/><path d="M12 8v13M19 12v9H5v-9M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
    building: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a6 6 0 0 1 12 0v1"/>',
    key: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/>',
    plug: '<path d="M12 22v-5M9 8V2M15 8V2M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8z"/>',
    swap: '<path d="m16 3 4 4-4 4M20 7H4M8 21l-4-4 4-4M4 17h16"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
    chev: '<path d="m7 15 5 5 5-5M7 9l5-5 5 5"/>',
    calc: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    alert: '<path d="m21.7 18-8-14a2 2 0 0 0-3.4 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3z"/><path d="M12 9v4M12 17h.01"/>',
  };
  const ic = n => `<svg viewBox="0 0 24 24" class="ico">${P[n] || ''}</svg>`;

  // ---------- módulos e menu ----------
  const MODS = {
    financeiro: { nome: 'Financeiro', icon: 'chart', desc: 'Faturamento, margens, forecast e assistente financeiro.', nav: [
      ['relatorio-de-faturamento', 'Relatório de faturamento', 'chart'], ['forecast', 'Forecast', 'trend', 'volta'], ['assistente', 'Assistente financeiro', 'chat']] },
    producao: { nome: 'Produção', icon: 'printer', desc: 'Programação e capacidade das impressoras.', nav: [
      ['programacao-de-impressao', 'Programação de impressão', 'printer']] },
    comercial: { nome: 'Comercial', icon: 'brief', desc: 'Clientes, orçamentos e pedidos até a confirmação.', nav: [
      ['mesa', 'Mesa do dia', 'home', 'novo'], ['entrada', 'Caixa de entrada', 'inbox', 'novo'], 'sep',
      ['orcamentos', 'Orçamentos', 'file'], ['executivos', 'Executivos', 'clip'], ['confirmados', 'Confirmados', 'check'],
      ['pedidos', 'Pedidos do cliente', 'cart', 'novo'], ['kanban', 'Kanban', 'kanban'], 'sep', ['clientes', 'Clientes', 'users']] },
    'key-accounts': { nome: 'Key Accounts', icon: 'target', novo: true, desc: 'Arco, Somos e Moderna: visão da conta, validação, PCP do cliente, kits e papel.', nav: [
      ['visao', 'Visão da conta', 'target', 'novo'], ['validacao', 'Validação de preço', 'badge', 'novo'], ['pcp-cliente', 'PCP da Arco', 'calendar', 'novo'],
      ['saida', 'Mapa de saída', 'truck', 'novo'], ['kits', 'Kits', 'box', 'novo'], ['papel', 'Papel do cliente', 'layers', 'novo'], ['doacoes', 'Doações', 'gift', 'novo'],
      'sep', ['contas', 'Contas Key Account', 'building', 'novo']] },
    admin: { nome: 'Administração', icon: 'shield', desc: 'Usuários, permissões, integrações, laminações, logística, papéis e calculadora digital.', nav: [
      ['usuarios', 'Usuários', 'users'], ['permissoes', 'Permissões', 'key'], ['integracoes', 'Integrações', 'plug'], ['laminacoes', 'Laminações', 'layers'],
      ['logistica', 'Logística', 'truck'], ['papeis', 'Papéis', 'file'], ['de-para', 'De/para da Nora', 'swap'], ['programacao-de-impressao', 'Importar programação de impressão', 'upload'],
      ['referencia-de-precos', 'Referência de preços', 'chart'], ['calculadora-digital', 'Calculadora digital', 'calc']] },
    debug: { nome: 'Debug', icon: 'bug', desc: 'Ferramentas de diagnóstico para superadmin.', nav: [['cotacoes-nora', 'Cotações Nora', 'bug']] },
  };

  // ---------- estado ----------
  const S = { inboxSel: 1, inboxFiltro: 'todos', resolvidos: {}, modMenu: false };
  try { if (localStorage.getItem('hideNew') === '1') document.body.classList.add('hide-new'); } catch (e) {}

  // ---------- peças ----------
  const tagNew = (t = 'novo') => `<span class="tag-new">${t}</span>`;
  const note = html => `<div class="new-note">${ic('alert')}<div>${html}</div></div>`;
  const chip = id => { const c = conta(id); return c ? `<span class="chip ${c.chip}">${c.nome}</span>` : ''; };
  const caminhoChip = k => `<span class="chip">${esc(D.caminhos[k].nome)}</span>`;
  const badge = s => {
    const m = { 'Aberto': '', 'Validado': 'good', 'Ganho': 'good', 'Faturado': 'good', 'Entregue': 'good', 'No prazo': 'good', 'Confirmado': 'good', 'Aplicado': 'good',
      'Em validação': 'warn', 'Em correção': 'warn', 'Parcial': 'warn', 'Aguardando PCP': 'warn', 'Aguardando preço': 'gray', 'Prévia': 'gray', 'Não enviado': 'bad',
      'Conferir': 'bad', 'Perdido': 'bad', 'Proposta enviada': '', 'Enviado': '', 'Entregue com atraso': 'warn', 'Confirmado parcial': 'warn' };
    let cls = m[s] ?? (/Atrasou/.test(s) ? 'bad' : '');
    return `<span class="badge ${cls}">${esc(s)}</span>`;
  };
  const head = (title, sub, actions = '', crumbs = '') => `${crumbs}<div class="page-head"><div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div>${actions ? `<div class="actions">${actions}</div>` : ''}</div>`;
  const crumbs = arr => `<div class="crumbs">${arr.map(([t, h]) => h ? `<a href="${h}">${esc(t)}</a>` : `<span>${esc(t)}</span>`).join('')}</div>`;
  const table = (cols, rows, opts = {}) => `<div class="tbl-wrap"><table><thead><tr>${cols.map(c => `<th class="${c.num ? 'num' : ''}">${c.t ?? c}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
  const stat = (k, v, d = '', href = '') => href ? `<a class="stat link" href="${href}"><div class="k">${k}</div><div class="v">${v}</div><div class="d">${d}</div></a>` : `<div class="stat"><div class="k">${k}</div><div class="v">${v}</div><div class="d">${d}</div></div>`;
  const tabsLinks = (items, cur) => `<div class="tabs">${items.map(([k, t, h]) => `<a class="${k === cur ? 'on' : ''}" href="${h}">${t}</a>`).join('')}</div>`;
  function toast(msg) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2600); }
  function modal(html) { $('#modal-root').innerHTML = `<div class="modal-bg" data-close="bg"><div class="modal">${html}</div></div>`; }
  function closeModal() { $('#modal-root').innerHTML = ''; }

  // ---------- layout ----------
  function layout(modKey, pageKey, body) {
    const m = MODS[modKey];
    const nav = m.nav.map(n => n === 'sep' ? '<div class="sep"></div>' :
      `<a href="#/${modKey}/${n[0]}" class="${n[0] === pageKey ? 'active' : ''}">${ic(n[2])}<span>${n[1]}</span>${n[3] ? tagNew(n[3]) : ''}</a>`).join('');
    const menu = S.modMenu ? `<div class="mod-menu">${Object.entries(MODS).map(([k, v]) => `<a href="#/${k}/${v.nav[0][0]}">${ic(v.icon)}<span>${v.nome}</span>${v.novo ? tagNew() : ''}</a>`).join('')}<div class="sep" style="height:1px;background:var(--border);margin:6px 4px"></div><a href="#/">${ic('home')}<span>Todos os módulos</span></a></div>` : '';
    return `<div class="shell"><aside class="sidebar">
      <div class="mod-switch" data-act="modmenu"><div class="logo">LH</div><div><div class="t1">${m.nome}</div><div class="t2">LogHub · Log&amp;Print</div></div><svg viewBox="0 0 24 24" class="ico chev">${P.chev}</svg>${menu}</div>
      <nav class="nav">${nav}</nav>
      <div class="user">${ic('user')}<span>${D.usuario}</span></div>
    </aside><main class="main">${body}</main></div>`;
  }

  // ---------- home ----------
  function home() {
    const mods = Object.entries(MODS).map(([k, v]) => `<a class="mod" href="#/${k}/${v.nav[0][0]}"><div class="ic">${ic(v.icon)}</div><div><div class="t">${v.nome}</div><div class="d">${v.desc}</div></div>${v.novo ? tagNew() : ''}</a>`).join('');
    return `<div class="shell"><aside class="sidebar"><div class="mod-switch"><div class="logo">LH</div><div><div class="t1">LogHub</div><div class="t2">Log&amp;Print</div></div></div>
      <nav class="nav"><div class="group">Módulos</div>${Object.entries(MODS).map(([k, v]) => `<a href="#/${k}/${v.nav[0][0]}">${ic(v.icon)}<span>${v.nome}</span>${v.novo ? tagNew() : ''}</a>`).join('')}</nav>
      <div class="user">${ic('user')}<span>${D.usuario}</span></div></aside>
      <main class="main">${head('Módulos', 'Escolha a área do LogHub que você quer abrir.')}
      ${note('<b>Protótipo da migração do Integrador.</b> As telas marcadas com <span class="tag-new" style="margin:0">novo</span> são a proposta; as demais seguem o LogHub de hoje. Todos os dados são de exemplo. Comece pela <a href="#/comercial/mesa">Mesa do dia</a> ou pela <a href="#/key-accounts/visao">Visão da conta</a>.')}
      <div class="mods">${mods}</div></main></div>`;
  }

  // ================= COMERCIAL =================
  function mesa() {
    const pend = D.entrada.filter(e => !S.resolvidos[e.id]).length;
    return head('Mesa do dia', 'Bom dia, Ricardo. O que pede a sua ação hoje, das três contas e do resto da carteira.', '<a class="btn primary" href="#/comercial/orcamentos/novo">Novo orçamento</a>') +
      note('<b>Substitui a tela inicial do Integrador.</b> Junta num lugar só o que hoje fica espalhado em sinos, filas de e-mail e painéis: entrada do cliente, validações a vencer, consultas ao PCP e a meta do mês.') +
      `<div class="grid g4" style="margin-bottom:16px">
        ${stat('Caixa de entrada', pend, 'e-mails do cliente para confirmar', '#/comercial/entrada')}
        ${stat('Prontas para confirmar', 24, 'propostas com retorno do cliente', '#/comercial/orcamentos')}
        ${stat('Validação a vencer', 2, 'lotes da Arco a menos de 7 dias úteis da coleta', '#/key-accounts/validacao')}
        ${stat('Em aberto com o cliente', 'R$ 2,98 mi', '186 negócios · 62 em orçamento', '#/comercial/kanban')}
      </div>
      <div class="grid g2">
        <div class="card"><div class="card-head"><div><h2>Para fazer hoje</h2><p class="sub mt0">Ordenado pelo que vence primeiro</p></div></div>
          ${table(['', 'O quê', 'Conta', 'Prazo'], [
            ['bad', 'Lote V3 · Escola da Inteligência · Fundamental 1 não foi enviado para validação', 'arco', 'coleta 28/12 · 6 dias úteis', '#/key-accounts/validacao/V3-EI-FUND1'],
            ['warn', 'Pedido 88231 com 1 linha sem item vinculado', 'arco', 'recebido 15/12', '#/comercial/pedidos/88231'],
            ['warn', 'Cotação 400871: retorno ao cliente até 19/12 (312 itens)', 'moderna', '19/12', '#/comercial/orcamentos/grupos/GRUPO-27'],
            ['', 'Cotarys 2254: PCP respondeu, 3 itens a liberar', 'somos', 'expira 20/12', '#/comercial/orcamentos/59'],
            ['', 'Chamado 1287 aguardando preço da calculadora', 'arco', 'coleta 22/01', '#/comercial/orcamentos/56'],
          ].map(r => `<tr class="click" data-href="${r[4]}"><td>${r[0] ? `<span class="badge ${r[0]}">!</span>` : ''}</td><td>${r[1]}</td><td>${chip(r[2])}</td><td class="sm">${r[3]}</td></tr>`))}
        </div>
        <div class="card"><h2>Meta do mês · time interno</h2><p class="sub">dezembro de 2026</p>
          <div class="row"><b style="font-size:22px">R$ 587.212,84</b><span class="muted">de R$ 2.000.000,00 · 29,4%</span></div>
          <div class="bar"><i style="width:29.4%"></i></div>
          <p class="muted" style="margin:8px 0 14px">63 pedidos confirmados · faltam R$ 1.412.787,16 · abaixo do ritmo (52% do período)</p>
          <div class="sect-title">Key Accounts no mês</div>
          ${D.contas.map(c => `<div class="hbars" style="margin-bottom:6px"><span>${chip(c.id)}</span><div class="track"><i class="b" style="width:${c.fcMes / 60000}%"></i><i style="width:${c.fatMes / 60000}%"></i></div><span class="num muted">${mi(c.fatMes)} de ${mi(c.fcMes)}</span></div>`).join('')}
          <div class="legend" style="margin-top:8px"><span><i style="background:var(--primary)"></i>faturado</span><span><i style="background:#9cc6e4"></i>forecast</span></div>
        </div>
      </div>`;
  }

  function entrada() {
    const filt = S.inboxFiltro;
    const items = D.entrada.filter(e => filt === 'todos' || e.conta === filt);
    const sel = D.entrada.find(e => e.id === S.inboxSel) || items[0];
    const list = items.map(e => `<div class="inbox-item ${sel && e.id === sel.id ? 'sel' : ''}" data-inbox="${e.id}">
        <span class="from">${esc(e.de)}</span><span class="muted">${e.recebido}</span>
        <span class="subj">${esc(e.assunto)}</span>
        <span class="sug">${chip(e.conta)} <span class="badge gray">${e.tipo}</span> ${S.resolvidos[e.id] ? badge(S.resolvidos[e.id]) : (e.conf === 'baixa' ? '<span class="badge bad">precisa de você</span>' : `<span class="muted">sugestão: confiança ${e.conf}</span>`)}</span></div>`).join('');
    const det = sel ? `<div class="card"><div class="card-head"><div><h2>${esc(sel.assunto)}</h2><p class="sub mt0">${esc(sel.de)} · ${sel.recebido}</p></div></div>
        <div class="mail">${esc(sel.corpo)}</div>
        <div class="sect-title">O que o LogHub vai gravar</div>
        <div class="tbl-wrap"><table class="diff"><tbody>${sel.grava.map(([k, v]) => `<tr><td>${k}</td><td><span class="newv">${esc(v)}</span></td></tr>`).join('')}</tbody></table></div>
        ${S.resolvidos[sel.id] ? `<div class="alert good" style="margin-top:14px">${S.resolvidos[sel.id]} · registrado no histórico do grupo com o link desta mensagem.</div>` :
        `<div class="row" style="margin-top:14px"><button class="btn primary" data-act="inbox-ok" data-id="${sel.id}">Confirmar</button><button class="btn" data-act="inbox-link" data-id="${sel.id}">Vincular a outro</button><button class="btn ghost" data-act="inbox-ign" data-id="${sel.id}">Não é do LogHub</button></div>`}
      </div>` : '<div class="stub">Nada na caixa.</div>';
    return head('Caixa de entrada', 'E-mails que chegam do cliente: o LogHub sugere o vínculo e você confirma.', '<a class="btn" href="#/admin/integracoes">Configurar caixas</a>') +
      note('<b>Uma fila só para o que vem de fora:</b> chamado da Arco, liberação no Cotarys, pedido por e-mail, cotação nova da Moderna. Retorno do PCP, consulta de prazo e formalização interna não passam aqui: acontecem dentro do LogHub. Troca as rotinas de hora em hora e os sinos separados do Integrador.') +
      `<div class="toolbar"><div class="seg">${[['todos', 'Todas'], ['arco', 'Arco'], ['somos', 'Somos'], ['moderna', 'Moderna']].map(([k, t]) => `<button class="${filt === k ? 'on' : ''}" data-inboxf="${k}">${t}</button>`).join('')}</div><span class="muted">${items.length} mensagens · ${items.filter(e => !S.resolvidos[e.id]).length} para confirmar</span></div>
      <div class="split"><div class="card" style="padding:0;overflow:hidden">${list}</div>${det}</div>`;
  }

  function orcamentos(q) {
    const tab = q.get('aba') || 'orcamentos';
    const f = q.get('conta') || 'todas';
    const st = q.get('st') || 'abertos';
    const tabs = tabsLinks([['orcamentos', 'Orçamentos', '#/comercial/orcamentos'], ['grupos', 'Grupos', '#/comercial/orcamentos?aba=grupos']], tab);
    const contaSel = `<select class="input" data-qs="conta"><option value="todas">Todas as contas</option>${D.contas.map(c => `<option value="${c.id}" ${f === c.id ? 'selected' : ''}>${c.nome}</option>`).join('')}</select>`;
    if (tab === 'grupos') {
      const rows = Object.entries(D.grupos).filter(([, g]) => f === 'todas' || g.conta === f).map(([k, g]) => `<tr class="click" data-href="#/comercial/orcamentos/grupos/${k}"><td><a class="id">${k}</a></td><td>${esc(g.cliente)} ${chip(g.conta)}</td><td>${esc(g.titulo)}</td><td>${caminhoChip(g.caminho)}</td><td class="num">${g.itens}</td><td>${g.criado}</td></tr>`);
      return head('Orçamentos', 'Primeira etapa do fluxo comercial. Cada grupo reúne os orçamentos de um pedido do cliente.', '<a class="btn primary" href="#/comercial/orcamentos/novo">Novo orçamento</a>') + tabs +
        `<div class="card"><div class="toolbar"><input class="input grow" placeholder="GRUPO, número do cliente (chamado, cotação, Cotarys), descrição ou cliente">${contaSel}</div>
        ${table(['Grupo', 'Cliente', 'Título', 'Caminho', { t: 'Itens', num: 1 }, 'Criado'], rows)}</div>`;
    }
    const list = D.orcamentos.filter(o => (f === 'todas' || o.conta === f));
    const rows = list.map(o => `<tr class="click" data-href="#/comercial/orcamentos/${o.id}">
      <td style="white-space:nowrap"><a class="id">${o.id}</a><div class="sm"><a href="#/comercial/orcamentos/grupos/${o.grupo}">${o.grupo} · item ${o.item}</a></div></td>
      <td style="min-width:140px">${esc(o.cliente)}${o.conta ? '<br>' + chip(o.conta) : ''}</td>
      <td style="min-width:180px">${esc(o.desc)}${o.numCli ? `<div class="sm">${esc(o.numCli)}</div>` : ''}</td>
      <td class="num">${o.tiragem}</td>
      ${['calc', 'tab', 'sem'].includes(o.caminho) ? `<td colspan="2">${o.preco ? `<b>${o.preco}</b>` : '<span class="badge gray">sem preço</span>'}<div class="sm">${D.caminhos[o.caminho].nome} ${tagNew()}</div></td>` :
        `<td>${o.xl === 'falha' ? '<span class="badge bad">Falha no cálculo (Price Service)</span>' : o.xl ? `<b>${o.xl}</b><div class="sm">${o.tiragem} ex.</div>` : '<span class="muted">—</span>'}</td><td>${o.dig ? `<b>${o.dig}</b><div class="sm">${o.tiragem} ex.</div>` : '<span class="muted">—</span>'}</td>`}
      <td>${badge(o.status)}</td><td class="sm">${o.atual}</td></tr>`);
    return head('Orçamentos', 'Primeira etapa do fluxo comercial. Cada grupo reúne os orçamentos de um pedido do cliente.', '<a class="btn primary" href="#/comercial/orcamentos/novo">Novo orçamento</a>') + tabs +
      note('<b>O que muda nesta lista:</b> filtro por conta Key Account, busca pelo número do cliente (chamado, cotação 400871, Cotarys 2254.58, CSC) e, nas colunas de preço, o valor que vem da calculadora da Arco ou da tabela do Cotarys, com a origem embaixo.') +
      `<div class="card"><div class="toolbar"><input class="input grow" placeholder="Número, GRUPO, nº do cliente, descrição, código ou cliente">${contaSel}
        <div class="seg">${['Abertos', 'Ganhos', 'Perdidos', 'Todos'].map(t => `<button class="${t.toLowerCase() === st ? 'on' : ''}">${t}</button>`).join('')}</div></div>
      ${table(['Orçamento', 'Cliente', 'Descrição', { t: 'Tiragem', num: 1 }, 'XL106', 'Digital', 'Status', 'Atualizado'], rows)}</div>`;
  }

  function novoOrcamento() {
    const card = (k, ex, nv) => `<a class="choice" href="${k === 'esp' ? '#/comercial/orcamentos/55' : k === 'plan' ? '#/comercial/orcamentos/grupos/GRUPO-27' : k === 'calc' ? '#/comercial/orcamentos/grupos/GRUPO-29' : k === 'tab' ? '#/comercial/orcamentos/59' : '#/comercial/orcamentos/56'}">
      <div class="t">${D.caminhos[k].nome} ${nv ? tagNew() : ''}</div><div class="d">${D.caminhos[k].desc}</div><div class="ex">${ex}</div></a>`;
    return head('Novo orçamento', 'Escolha por onde o orçamento entra. Todos os caminhos chegam ao mesmo item, executivo e confirmado.', '', crumbs([['Orçamentos', '#/comercial/orcamentos'], ['Novo']])) +
      note('<b>Origem do preço no item.</b> Hoje o LogHub só tem o caminho <i>Especificar produto</i>. A proposta acrescenta caminhos para o preço que não nasce na nossa calculadora, sem criar um fluxo à parte para a Arco ou para o Cotarys.') +
      `<div class="grid g2">${card('esp', 'Ex.: Spot da Somos (CSC da Cogna), clientes da carteira geral.')}
      ${card('plan', 'Ex.: Moderna, Santillana e SM: sobe a planilha padrão, cada linha vira um item.', true)}
      ${card('calc', 'Ex.: Arco, ciclo V3: importa o Excel do ciclo e versão; o preço fica como prévia até validar.', true)}
      ${card('tab', 'Ex.: Cotarys: sobe a planilha do portal (aba Estrutura); o preço vem da tabela vigente.', true)}
      ${card('sem', 'Ex.: chamado da Arco que chegou pela caixa de entrada, ou ciclo previsto no BID.', true)}</div>`;
  }

  function grupo(id) {
    const g = D.grupos[id];
    if (!g) return head(id, 'Grupo de orçamentos') + '<div class="stub">Grupo do LogHub atual, sem mudanças nesta proposta.</div>';
    const itens = D.orcamentos.filter(o => o.grupo === id);
    let extra = '', actions = '<a class="btn primary" href="#/comercial/orcamentos/novo">Adicionar item</a>';
    if (g.caminho === 'plan') {
      actions = '<button class="btn" data-act="importar-plan">Subir planilha do cliente</button><button class="btn primary" data-act="lote">Fechamento em lote</button>';
      extra = note('<b>Fechamento em lote.</b> A Moderna devolve a planilha só com o que fechou. Você sobe a planilha devolvida: o que está nela vira executivo e o resto perde com motivo (inclusive <i>Não cotado</i>). O grupo fica <i>Confirmado parcial</i>.') +
        `<div class="alert warn">Retornar ao cliente até <b>${g.retornarAte}</b>. Sem retorno do cliente em 3 dias úteis após a proposta, o LogHub sugere cobrar ou declinar.</div>`;
    }
    if (g.caminho === 'calc') {
      actions = '<button class="btn" data-act="spg">Gerar colagem da SPG</button><button class="btn primary" data-act="importar-calc">Importar calculadora</button>';
      extra = note('<b>Grupo que nasce antes do preço.</b> O ciclo V3 abriu com os SKUs da SPG e sem preço. A previsão do BID (R$ 3,0 mi) foi lançada no forecast e vai saindo sozinha à medida que cada SKU ganha preço, sem contar duas vezes.') +
        `<div class="grid g4" style="margin-bottom:16px">${stat('SKUs no ciclo', g.itens, 'lidos da SPG/PPG')}${stat('Sem preço', g.semPreco, 'aguardando a calculadora')}${stat('Previsão do BID restante', 'R$ 0,42 mi', 'de R$ 3,0 mi lançados')}${stat('Calculadora vigente', 'V3 · v4', 'importada em 16/12 por Mateus')}</div>`;
    }
    if (g.caminho === 'sem') {
      actions = '<button class="btn" data-act="importar-calc">Importar calculadora</button><a class="btn primary" href="#/comercial/orcamentos/56">Abrir item</a>';
      extra = note('Grupo aberto pela <a href="#/comercial/entrada">Caixa de entrada</a> a partir do e-mail <i>Solicitação de prazo: Chamado 1287</i>. Prazo pedido, consulta ao PCP e formalização ficam no histórico do grupo.');
    }
    if (g.caminho === 'tab') extra = note('<b>Lote do Cotarys.</b> 9 SKUs com preço da tabela vigente (mantida no LogHub com histórico de reajustes). A consulta de prazo vai ao PCP dentro do LogHub; a liberação chega pela caixa de entrada.');
    const synth = g.caminho === 'plan' ? [['213', 'Araribá Mais Geografia 6º ano', '9.800', 'R$ 70.120,00'], ['214', 'Araribá Mais História 6º ano', '9.800', 'R$ 69.880,00'], ['215', 'Buriti Mais Português 3º ano', '14.200', 'R$ 81.020,00']] : g.caminho === 'calc' ? [['15', 'LP 6º ano Matemática V3 · caderno', '36.800', 'sem preço'], ['16', 'LP 6º ano Português V3 · vol. 1', '18.400', 'R$ 118.800,00']] : [];
    const rows = itens.map((o, i) => `<tr class="click" data-href="#/comercial/orcamentos/${o.id}"><td>${o.item}</td><td><a class="id">${o.id}</a></td><td>${esc(o.desc)}</td><td class="sm">${esc(o.numCli)}</td><td class="num">${o.tiragem}</td><td>${o.preco || o.xl || '<span class="muted">—</span>'}</td><td>${badge(o.status)}</td></tr>`)
      .concat(synth.map(s => `<tr><td>${s[0]}</td><td class="muted">—</td><td>${s[1]}</td><td class="sm">${g.caminho === 'plan' ? '400871' : 'V3'}</td><td class="num">${s[2]}</td><td>${s[3] === 'sem preço' ? '<span class="badge gray">sem preço</span>' : s[3]}</td><td>${badge(s[3] === 'sem preço' ? 'Aguardando preço' : 'Aberto')}</td></tr>`));
    return crumbs([['Orçamentos', '#/comercial/orcamentos?aba=grupos'], [id]]) + head(`${id}`, `Grupo de orçamentos · ${esc(g.cliente)} · ${esc(g.titulo)}`, actions) + extra +
      `<div class="card"><div class="kv"><div><div class="k">Cliente</div><div class="v">${esc(g.cliente)}<small>${chip(g.conta)}</small></div></div><div><div class="k">Caminho</div><div class="v">${D.caminhos[g.caminho].nome}</div></div><div><div class="k">Número do cliente ${tagNew()}</div><div class="v">${esc(g.titulo.split(' · ')[0])}</div></div><div><div class="k">Criado</div><div class="v">${g.criado}</div></div></div></div>
      <div class="card"><h2>Orçamentos <span class="count">(${g.itens})</span></h2><p class="sub">${g.itens > rows.length ? `Mostrando ${rows.length} de ${g.itens}.` : ''}</p>${table(['#', 'Orçamento', 'Descrição', 'Nº do cliente', { t: 'Tiragem', num: 1 }, 'Preço', 'Status'], rows)}</div>`;
  }

  // ---- detalhe do orçamento ----
  function stepper(steps, cur, base) {
    const idx = steps.findIndex(s => s[0] === cur);
    return `<div class="stepper">${steps.map((s, i) => `${i ? `<div class="step-line ${i <= idx ? 'done' : ''}"></div>` : ''}<a class="step ${i < idx ? 'done' : ''} ${i === idx ? 'cur' : ''}" href="${base}?etapa=${s[0]}"><span class="dot">${i < idx ? '✓' : i + 1}</span><span class="lbl">${s[1]}${s[2] ? ' ' + tagNew() : ''}</span></a>`).join('')}</div>`;
  }

  function orcamento(id, q) {
    const o = D.orcamentos.find(x => x.id === +id);
    if (!o) return '<div class="stub">Orçamento não encontrado.</div>';
    const base = `#/comercial/orcamentos/${o.id}`;
    const top = crumbs([['Orçamentos', '#/comercial/orcamentos'], [o.grupo, `#/comercial/orcamentos/grupos/${o.grupo}`], [String(o.id)]]);
    const hd = (actions) => top + head(`Orçamento ${o.id} ${badge(o.status)}`, `${esc(o.desc)} · ${esc(o.cliente)} ${o.numCli ? `· <b>${esc(o.numCli)}</b>` : ''}`, actions);
    if (o.caminho === 'calc') return orcCalc(o, q.get('etapa') || 'preco', base, hd);
    if (o.caminho === 'tab') return orcTab(o, q.get('etapa') || 'prazo', base, hd);
    if (o.caminho === 'sem') return hd('<button class="btn primary" data-act="importar-calc">Importar calculadora</button>') +
      note('<b>Item sem preço.</b> Nasceu do chamado 1287 pela caixa de entrada. Fica no forecast como previsão do chamado formalizado até a calculadora da Arco trazer o preço.') +
      stepper([['esp', 'Especificação'], ['preco', 'Preço do cliente', 1], ['val', 'Validação', 1], ['ped', 'Pedido', 1]], 'esp', base) +
      `<div class="card"><h2>Chamado 1287</h2><p class="sub">Dados lidos do e-mail e da PPG anexa</p><div class="kv"><div><div class="k">Marca</div><div class="v">Raízes</div></div><div><div class="k">Ciclo</div><div class="v">V3 2027</div></div><div><div class="k">Coleta desejada</div><div class="v">22/01/2027</div></div><div><div class="k">Prazo respondido</div><div class="v">20/01/2027<small>consulta ao PCP no LogHub</small></div></div></div></div>`;
    return orcPadrao(o, q.get('etapa') || (o.caminho === 'plan' ? 'ajuste' : 'esp'), base, hd);
  }

  function orcPadrao(o, step, base, hd) {
    const steps = [['esp', 'Especificação'], ['tec', 'Escolha da tecnologia'], ['log', 'Logística'], ['dem', 'Demonstrativo'], ['ajuste', 'Ajuste de proposta'], ['prop', 'Proposta']];
    let body = '';
    if (step === 'esp') {
      body = `<div class="card"><h2>Especificações</h2><p class="sub">Como hoje no LogHub, com os campos das Key Accounts</p>
        <div class="sect-title">Projeto</div><div class="kv"><div><div class="k">Cliente</div><div class="v">${esc(o.cliente)}</div></div><div><div class="k">Grupo</div><div class="v">${o.grupo} · item ${o.item}</div></div><div><div class="k">Caminho</div><div class="v">${D.caminhos[o.caminho].nome}</div></div><div><div class="k">Tiragens</div><div class="v">${o.tiragem}</div></div></div>
        <div class="sect-title">Key Account ${tagNew()}</div><div class="kv">
          <div><div class="k">Número do cliente</div><div class="v">${esc(o.numCli || '—')}</div></div>
          <div><div class="k">CNPJ e destino</div><div class="v">${o.conta === 'somos' ? 'CD Barueri<small>02.541.982/0012-07</small>' : 'CD Jundiaí<small>62.136.304/0003-87</small>'}</div></div>
          <div><div class="k">Doação</div><div class="v">${o.conta === 'somos' ? '1 por item' : '120 exemplares'}<small>produzido ${o.conta === 'somos' ? '4.001' : '12.120'} · vendido ${o.tiragem}</small></div></div>
          <div><div class="k">Diluir doação no preço</div><div class="v">${o.conta === 'somos' ? 'Não' : 'Sim'}<small>como a calculadora digital já permite</small></div></div></div>
        <div class="sect-title">Produto</div><div class="kv"><div><div class="k">Composição</div><div class="v">Livro</div></div><div><div class="k">Formato</div><div class="v">205 × 275 mm</div></div><div><div class="k">Miolo</div><div class="v">Offset 75 g · 4/4<small>256 páginas</small></div></div><div><div class="k">Capa</div><div class="v">Cartão 250 g · 4/0</div></div></div></div>`;
    } else if (step === 'ajuste') {
      body = note('<b>Rodadas de negociação.</b> O Integrador não guarda as rodadas. Aqui cada rodada fica registrada (preço inicial, desconto pedido, fechado), com a alçada de desconto e margem.') +
        `<div class="card"><div class="card-head"><div><h2>Ajuste de proposta</h2><p class="sub mt0">Tiragem ${o.tiragem} · Plana · XL106</p></div><div class="actions"><button class="btn" data-act="rodada">Nova rodada</button></div></div>
        ${table(['Rodada', 'Data', { t: 'Por exemplar', num: 1 }, { t: 'Total', num: 1 }, { t: 'Desconto', num: 1 }, { t: 'Margem', num: 1 }, 'Alçada', 'Quem'], [
          `<tr><td>1 · inicial</td><td>10/12/2026</td><td class="num">R$ 7,73</td><td class="num">R$ 92.760,00</td><td class="num">—</td><td class="num">26,1%</td><td>${badge('Aberto')}</td><td>Ricardo</td></tr>`,
          `<tr><td>2 · pedido do cliente</td><td>13/12/2026</td><td class="num">R$ 7,25</td><td class="num">R$ 87.000,00</td><td class="num">6,2%</td><td class="num">21,4%</td><td><span class="badge warn">acima da alçada</span></td><td>Vitor (Moderna)</td></tr>`,
          `<tr><td>3 · fechado</td><td>16/12/2026</td><td class="num">R$ 7,37</td><td class="num"><b>R$ 88.410,00</b></td><td class="num">4,7%</td><td class="num">22,9%</td><td>${badge('Validado')} <span class="sm">Marcos</span></td><td>Ricardo</td></tr>`])}
        <p class="muted" style="margin-top:10px">Várias tiragens no mesmo item: conta a menor; as outras ficam registradas como também orçadas.</p></div>`;
    } else if (step === 'prop') {
      body = `<div class="card"><div class="card-head"><div><h2>Proposta</h2><p class="sub mt0">Igual ao LogHub atual. Para a Moderna, a planilha volta preenchida no formato do cliente.</p></div><div class="actions"><button class="btn">Emitir PDF</button><button class="btn primary">Baixar planilha do cliente ${tagNew()}</button></div></div>
        ${table([{ t: 'Tiragem', num: 1 }, 'Processo', { t: 'Frete', num: 1 }, { t: 'Por exemplar', num: 1 }, { t: 'Total', num: 1 }, { t: 'Margem', num: 1 }], [`<tr><td class="num">${o.tiragem}</td><td>Plana · XL106</td><td class="num">R$ 1.240,00</td><td class="num">R$ 7,37</td><td class="num"><b>${o.xl || 'R$ 88.410,00'}</b></td><td class="num">22,9%</td></tr>`])}</div>`;
    } else body = '<div class="stub">Etapa igual à do LogHub atual.</div>';
    return hd('<button class="btn primary">Reespecificar e reenviar</button><button class="btn">Gerar executivo</button><button class="btn danger">Perdido</button>') + stepper(steps, step, base) + body;
  }

  function orcCalc(o, step, base, hd) {
    const steps = [['esp', 'Especificação'], ['preco', 'Preço do cliente', 1], ['val', 'Validação', 1], ['ped', 'Pedido e NF', 1]];
    let body = '';
    if (step === 'esp') body = note('Lido da SPG/PPG do ciclo: SKU, tiragem, árvore do kit e destinos. A aba de especificações da calculadora completa papel, gramatura, cores e volume.') +
      `<div class="card"><h2>Especificação do SKU 7718204</h2><div class="kv" style="margin-top:12px"><div><div class="k">Kit</div><div class="v"><a href="#/key-accounts/kits">KIT-6M-01</a><small>1 por kit</small></div></div><div><div class="k">Tiragem</div><div class="v">18.400</div></div><div><div class="k">Formato</div><div class="v">205 × 275 mm</div></div><div><div class="k">Miolo</div><div class="v">Offset 75 g · 4/4 · 224 p.</div></div></div>
      <div class="sect-title">Destinos</div>${table(['Destino', 'CNPJ', 'Código Datasul', { t: 'Quantidade', num: 1 }], [`<tr><td>CD Cajamar</td><td>22.415.009/0004-84</td><td>5190-04</td><td class="num">12.000</td></tr>`, `<tr><td>CD Fortaleza</td><td>22.415.009/0007-27</td><td>5190-07</td><td class="num">6.400</td></tr>`])}</div>`;
    if (step === 'preco') body = note('<b>Preço da calculadora do cliente.</b> A Arco valida o preço no Excel dela, que muda a cada ciclo. O LogHub importa o Excel por ciclo e versão, guarda a abertura e a aba de especificações, e nunca sobrescreve: cada importação é uma versão. Vigente = último validado; sem validado, a última prévia.') +
      `<div class="card"><div class="card-head"><div><h2>Origem do preço</h2><p class="sub mt0">Calculadora Arco · ciclo V3 2027 · versão 4 · <span class="muted">CALC_ARCO_V3_v4.xlsx</span></p></div><div class="actions"><button class="btn" data-act="spg">Gerar colagem da SPG</button><button class="btn primary" data-act="importar-calc">Importar nova versão</button></div></div>
        <div class="grid g2"><div>${table(['Abertura', { t: 'Unitário', num: 1 }], [['Serviço', '1,42'], ['Impressão', '2,61'], ['Acabamento', '0,88'], ['Manuseio', '0,34'], ['Custo adicional (acabadora)', '0,00'], ['Papel GRÁFICA', '0,00'], ['Papel ARCO', '1,79'], ['Papel ARCO TRIANG', '0,00']].map(r => `<tr><td>${r[0]}</td><td class="num">R$ ${r[1]}</td></tr>`).concat([`<tr><td><b>Total por exemplar</b></td><td class="num"><b>R$ 7,04</b></td></tr>`]))}</div>
        <div><div class="stat" style="margin-bottom:12px"><div class="k">Preço vigente</div><div class="v">R$ 129.464,00</div><div class="d">18.400 × R$ 7,04 · versão 4 em validação</div></div>
          <div class="alert info">Desconto de papel ARCO na NF: R$ 1,79 × quantidade faturada, pelo preço vigente na emissão. A NF vem do Datasul.</div>
          <div class="alert good">Conferência da importação: 86 SKUs lidos = 86 gravados · R$ 3.912.410,00 lido = gravado.</div></div></div></div>
      <div class="card"><h2>Versões do preço</h2><p class="sub">Versionado, nunca sobrescrito</p>${table(['Versão', 'Arquivo', 'Importado', { t: 'Unitário', num: 1 }, 'Estado'], [
        `<tr><td>v1</td><td class="sm">CALC_ARCO_V3_v1.xlsx</td><td>02/12/2026 · Mateus</td><td class="num">R$ 7,21</td><td>${badge('Prévia')}</td></tr>`,
        `<tr><td>v2</td><td class="sm">CALC_ARCO_V3_v2.xlsx</td><td>06/12/2026 · Mateus</td><td class="num">R$ 7,10</td><td>${badge('Prévia')}</td></tr>`,
        `<tr><td>v3</td><td class="sm">CALC_ARCO_V3_v3.xlsx</td><td>11/12/2026 · Mateus</td><td class="num">R$ 7,10</td><td>${badge('Em correção')} <span class="sm">manuseio</span></td></tr>`,
        `<tr><td><b>v4</b></td><td class="sm">CALC_ARCO_V3_v4.xlsx</td><td>16/12/2026 · Mateus</td><td class="num"><b>R$ 7,04</b></td><td>${badge('Em validação')}</td></tr>`])}</div>`;
    if (step === 'val') body = `<div class="card"><div class="card-head"><div><h2>Lote V3 · SAE · Matemática 6º ano</h2><p class="sub mt0">12 SKUs · coleta 08/01/2027 · 14 dias úteis</p></div><div class="actions"><a class="btn" href="#/key-accounts/validacao/V3-SAE-MAT6">Abrir lote</a></div></div>
      ${table(['Quando', 'Evento', 'Origem'], [`<tr><td>05/12 10:12</td><td>Lote enviado para validação</td><td>LogHub · Mateus</td></tr>`, `<tr><td>16/12 16:40</td><td>Validado, exceto SKU 7718204 (ajustar manuseio)</td><td>Caixa de entrada · confirmado por Mateus</td></tr>`, `<tr><td>17/12 08:12</td><td>Versão 4 importada e reenviada</td><td>LogHub · Mateus</td></tr>`])}</div>`;
    if (step === 'ped') body = `<div class="card"><h2>Pedido e NF</h2><p class="sub">Linha do pedido do cliente → item → NF do Datasul</p>${table(['Pedido', 'Linha', 'Destino', { t: 'Pedido', num: 1 }, { t: 'Faturado', num: 1 }, { t: 'Saldo', num: 1 }, 'NF (Datasul)'], [
      `<tr><td>—</td><td>—</td><td>CD Cajamar</td><td class="num">12.000</td><td class="num">0</td><td class="num">12.000</td><td class="muted">aguardando OC</td></tr>`,
      `<tr><td>—</td><td>—</td><td>CD Fortaleza</td><td class="num">6.400</td><td class="num">0</td><td class="num">6.400</td><td class="muted">aguardando OC</td></tr>`])}
      <p class="muted" style="margin-top:10px">A OC segue o SKU, não o lote: cada linha do pedido baixa o saldo deste item.</p></div>`;
    return hd('<button class="btn">Gerar executivo</button><button class="btn danger">Cancelar SKU</button>') + stepper(steps, step, base) + body;
  }

  function orcTab(o, step, base, hd) {
    const steps = [['esp', 'Especificação'], ['preco', 'Preço de tabela', 1], ['prazo', 'Prazo (PCP)'], ['lib', 'Liberação', 1]];
    let body = '';
    if (step === 'preco') body = `<div class="card"><h2>Preço de tabela</h2><p class="sub">Tabela Cotarys vigente · reajuste de 01/10/2026 · mantida por Denilson</p>${table(['SKU', 'Componentes', { t: 'Páginas', num: 1 }, { t: 'Tabela', num: 1 }, { t: 'Planilha', num: 1 }, 'Confere'], [
      `<tr><td>2254.58</td><td>Biologia vol. 1</td><td class="num">196</td><td class="num">R$ 9,40</td><td class="num">R$ 9,40</td><td>${badge('Validado')}</td></tr>`,
      `<tr><td>2254.59</td><td>Biologia vol. 2</td><td class="num">188</td><td class="num">R$ 9,12</td><td class="num">R$ 9,12</td><td>${badge('Validado')}</td></tr>`])}
      <div class="alert good" style="margin-top:12px">Soma dos SKUs = Valor do Pacote no Cotarys (R$ 58.900,00).</div></div>`;
    else if (step === 'prazo') body = note('A consulta de prazo vai ao PCP <b>dentro do LogHub</b>, como já acontece no fluxo padrão. Some a planilha montada no formato do time e o e-mail ao PCP.') +
      `<div class="card"><div class="kv"><div><div class="k">Data pedida</div><div class="v">15/01/2027</div></div><div><div class="k">Respondida pelo PCP</div><div class="v">12/01/2027<small>atende · 16/12 16:05</small></div></div><div><div class="k">Expira no Cotarys</div><div class="v">20/12/2026</div></div><div><div class="k">Capacidade</div><div class="v">XL106 82% na semana<small><a href="#/producao/programacao-de-impressao">ver programação</a></small></div></div></div></div>
      <div class="card"><h2>Duas quantidades e dois valores ${tagNew()}</h2><div class="kv" style="margin-top:10px"><div><div class="k">Vendido</div><div class="v">6.200</div></div><div><div class="k">Produzido</div><div class="v">6.209<small>+1 doação por item (9 itens)</small></div></div><div><div class="k">Valor orçado</div><div class="v">R$ 58.900,00<small>usado no forecast até o pedido chegar</small></div></div><div><div class="k">Valor do pedido</div><div class="v">—<small>risco sacado 365 dias · condição Datasul 719</small></div></div></div></div>`;
    else if (step === 'lib') body = `<div class="card"><h2>Liberação no Cotarys</h2><p class="sub">Chega pela caixa de entrada; liberar ou declinar fecha os itens</p><div class="row"><button class="btn primary" data-act="toast" data-msg="Itens liberados: 3 · registrados no grupo">Liberar no Cotarys</button><button class="btn">Liberar parcial</button><button class="btn danger">Declinar no Cotarys</button></div></div>`;
    else body = '<div class="stub">Lido da planilha do Cotarys (aba Estrutura): um item por SKU e nº do Cotarys; páginas = componentes + 4.</div>';
    return hd('<button class="btn">Gerar executivo</button>') + stepper(steps, step, base) + body;
  }

  function executivos() {
    return head('Executivos', 'Gerados a partir de orçamentos ganhos.') + `<div class="card">${table(['Executivo', 'Cliente', 'Itens', 'Status', 'Criado', 'Ações'], [
      `<tr><td><a class="id">8</a></td><td>Editora Moderna ${chip('moderna')}</td><td>248 de 312 · cotação 400871</td><td>${badge('Aberto')}</td><td>17/12/2026 09:02</td><td><button class="btn sm">Confirmar</button> <button class="btn sm danger">Perdido</button></td></tr>`,
      `<tr><td><a class="id">7</a></td><td>Somos Educação - Saraiva ${chip('somos')}</td><td>3 · Cotarys 2254</td><td>${badge('Aberto')}</td><td>16/12/2026 18:40</td><td><button class="btn sm">Confirmar</button> <button class="btn sm danger">Perdido</button></td></tr>`,
      `<tr><td><a class="id">4</a></td><td>Arco Editorial Eireli ${chip('arco')}</td><td>1</td><td>${badge('Aberto')}</td><td>09/12/2026 06:50</td><td><button class="btn sm">Confirmar</button> <button class="btn sm danger">Perdido</button></td></tr>`,
      `<tr><td><a class="id">1</a></td><td>TOYOTA DO BRASIL LTDA</td><td>1</td><td>${badge('Ganho')}</td><td>18/11/2026 06:09</td><td><a class="btn sm" href="#/comercial/confirmados">Abrir confirmado</a></td></tr>`])}</div>`;
  }

  function confirmados() {
    return head('Confirmados', 'Gerados a partir de executivos ganhos.') + note('<b>Confirmado parcial e item em vários pedidos.</b> Um item confirmado pode virar vários pedidos do cliente (estado, CNPJ). O saldo do item soma os pedidos e baixa pela NF do Datasul.') +
      `<div class="card">${table(['Confirmado', 'Cliente', 'Itens', { t: 'Valor', num: 1 }, 'Pedidos do cliente', 'Status'], [
        `<tr><td><a class="id">3</a></td><td>Editora Moderna ${chip('moderna')}</td><td>248 de 312 (64 perdidos com motivo)</td><td class="num">R$ 1.499.050,00</td><td><a href="#/comercial/pedidos/267431">267431</a>, <a href="#/comercial/pedidos/267432">267432</a></td><td>${badge('Confirmado parcial')}</td></tr>`,
        `<tr><td><a class="id">2</a></td><td>Somos Educação - Saraiva ${chip('somos')}</td><td>5</td><td class="num">R$ 98.210,00</td><td><a href="#/comercial/pedidos/4501877120">4501877120</a></td><td>${badge('Confirmado')}</td></tr>`,
        `<tr><td><a class="id">1</a></td><td>TOYOTA DO BRASIL LTDA</td><td>1</td><td class="num">R$ 41.200,00</td><td class="muted">—</td><td>${badge('Aberto')}</td></tr>`])}</div>`;
  }

  function pedidos(q) {
    const f = q.get('conta') || 'todas';
    const rows = D.pedidos.filter(p => f === 'todas' || p.conta === f).map(p => `<tr class="click ${p.status === 'Conferir' ? 'warn-row' : ''}" data-href="#/comercial/pedidos/${p.num}"><td><a class="id">${p.num}</a><div class="sm">${p.data}</div></td><td>${chip(p.conta)}<div class="sm">${esc(p.emissor)}</div></td><td>${esc(p.destino)}<div class="sm">${p.cnpj}</div></td><td class="sm">${esc(p.origem)}</td><td class="num">${p.linhas}</td><td class="num">${p.valor}</td><td class="num">${p.faturado}</td><td class="num"><b>${p.saldo}</b></td><td>${badge(p.status)}</td></tr>`);
    return head('Pedidos do cliente', 'Pedido de compra com as linhas do cliente, ligado aos itens e à NF do Datasul.', '<button class="btn primary" data-act="importar-pedido">Importar pedido</button>') +
      note('<b>Nova tela.</b> Prioriza o pedido que já vem estruturado (XML do SAP Business Network da Cogna) e aceita PDF só onde não há alternativa, sempre conferido antes de gravar. O faturado vem direto do Datasul, sem XML pelo Gmail.') +
      `<div class="card"><div class="toolbar"><input class="input grow" placeholder="Nº do pedido, SKU, item, NF ou destino"><select class="input" data-qs="conta"><option value="todas">Todas as contas</option>${D.contas.map(c => `<option value="${c.id}" ${f === c.id ? 'selected' : ''}>${c.nome}</option>`).join('')}</select></div>
      ${table(['Pedido', 'Conta / emissor', 'Destino', 'Origem', { t: 'Linhas', num: 1 }, { t: 'Valor', num: 1 }, { t: 'Faturado', num: 1 }, { t: 'Saldo', num: 1 }, 'Status'], rows)}</div>`;
  }

  function pedido(num) {
    const p = D.pedidos.find(x => x.num === num);
    if (!p) return '<div class="stub">Pedido não encontrado.</div>';
    const pend = p.status === 'Conferir';
    const linhas = pend ? [
      ['1', '7719001', 'Fundamental 1 · Matemática 1º ano', 'Orç. 70', '2.400', '0', '2.400', ''],
      ['2', '7719002', 'Fundamental 1 · Matemática 2º ano', 'Orç. 71', '2.400', '0', '2.400', ''],
      ['3', '7719003', 'Fundamental 1 · Português 1º ano', 'Orç. 72', '2.200', '0', '2.200', ''],
      ['4', '7719090', 'Fundamental 1 · Projeto de vida', '<button class="btn sm primary" data-act="vincular">Vincular item</button>', '1.100', '0', '1.100', 'bad'],
    ] : [
      ['10', '2254.58', 'Biologia vol. 1', '<a href="#/comercial/orcamentos/59">Orç. 59</a>', '3.100', p.num === '4501882391' ? '0' : '3.100', p.num === '4501882391' ? '3.100' : '0', ''],
      ['20', '2254.59', 'Biologia vol. 2', 'Orç. 59 · kit', '3.100', p.num === '4501882391' ? '0' : '1.700', p.num === '4501882391' ? '3.100' : '1.400', ''],
      ['30', 'KIT-EM-BIO', 'Kit Ensino Médio Biologia', '<a href="#/key-accounts/kits">KIT-EM-BIO</a>', '3.100', '0', '3.100', ''],
    ];
    return crumbs([['Pedidos do cliente', '#/comercial/pedidos'], [p.num]]) + head(`Pedido ${p.num} ${badge(p.status)}`, `${esc(p.emissor)} · ${esc(p.destino)} · ${p.cnpj}`, '<button class="btn">Ver arquivo original</button>') +
      (pend ? '<div class="alert warn">1 linha do PDF não achou item: o SKU 7719090 não está em nenhum orçamento da Arco. Vincule a um item ou marque como fora do pedido; o pedido só grava quando o total lido = total gravado.</div>' : '<div class="alert good">Conferência: 3 linhas lidas = 3 gravadas · valor lido = valor gravado.</div>') +
      `<div class="card"><div class="kv"><div><div class="k">Origem</div><div class="v">${esc(p.origem)}</div></div><div><div class="k">Valor do pedido</div><div class="v">${p.valor}</div></div><div><div class="k">Faturado (Datasul)</div><div class="v">${p.faturado}</div></div><div><div class="k">Saldo</div><div class="v">${p.saldo}</div></div></div></div>
      <div class="card"><h2>Linhas</h2><p class="sub">Cada linha baixa o saldo do item ligado</p>${table(['Linha', 'SKU', 'Descrição', 'Item do LogHub', { t: 'Pedido', num: 1 }, { t: 'Faturado', num: 1 }, { t: 'Saldo', num: 1 }], linhas.map(l => `<tr class="${l[7] ? 'bad-row' : ''}"><td>${l[0]}</td><td>${l[1]}</td><td>${l[2]}</td><td>${l[3]}</td><td class="num">${l[4]}</td><td class="num">${l[5]}</td><td class="num">${l[6]}</td></tr>`))}</div>
      <div class="card"><h2>Notas fiscais (Datasul)</h2><p class="sub">Item da NF com pedido do cliente (xPed/nItemPed) e OP, direto do Datasul</p>${table(['NF', 'Emissão', 'Linha', 'OP', { t: 'Quantidade', num: 1 }, { t: 'Valor', num: 1 }], p.faturado === 'R$ 0,00' ? ['<tr><td colspan="6" class="muted">Nenhuma nota ainda.</td></tr>'] : [
        `<tr><td>112.884</td><td>05/12/2026</td><td>10</td><td>OP 55120</td><td class="num">3.100</td><td class="num">R$ 29.140,00</td></tr>`, `<tr><td>112.990</td><td>11/12/2026</td><td>20</td><td>OP 55121</td><td class="num">1.700</td><td class="num">R$ 15.504,00</td></tr>`])}</div>`;
  }

  function kanban() {
    const col = (t, n, cards) => `<div class="kcol"><h3>${t} <span class="badge gray">${n}</span></h3>${cards.map(c => `<a class="kcard" href="${c[4] || '#/comercial/orcamentos'}"><div class="t">${c[0]}</div><div class="s">${c[1]}</div><div class="f"><span class="chip">${c[2]}</span><span class="muted">${c[3]}</span></div></a>`).join('')}</div>`;
    return head('Kanban', 'Acompanhe os negócios em aberto em cada etapa comercial.') + `<div class="toolbar"><select class="input"><option>Todas as contas</option><option>Arco</option><option>Somos</option><option>Moderna</option></select><span class="muted">${tagNew('novo: filtro por conta e caminho no cartão')}</span></div>
      <div class="kanban">${col('Orçamentos', 38, [['Arco Editorial Eireli', 'Chamado 1287 · sem preço', 'Sem preço ainda', 'há 0 d', '#/comercial/orcamentos/56'], ['Somos Educação - Saraiva', 'Cotarys 2254 · 9 SKUs', 'Tabela do cliente', 'há 1 d', '#/comercial/orcamentos/59'], ['Panini Brasil Ltda', 'Homem-Aranha', 'Especificar produto', 'há 3 d']])}
      ${col('Validação', 2, [['Arco Editorial Eireli', 'V3 · SAE · Matemática 6º', 'Calculadora do cliente', 'há 12 d', '#/key-accounts/validacao/V3-SAE-MAT6']])}
      ${col('Proposta enviada', 4, [['Editora Moderna', 'Cotação 400871 · 312 itens', 'Planilha do cliente', 'há 1 d', '#/comercial/orcamentos/grupos/GRUPO-27']])}
      ${col('Executivo', 3, [['Editora Moderna', 'Executivo 8 · 248 itens', 'Planilha do cliente', 'há 0 d', '#/comercial/executivos'], ['ADJI MENSWEAR', '5', 'Especificar produto', 'há 8 d', '#/comercial/executivos']])}
      ${col('Confirmados', 1, [['TOYOTA DO BRASIL LTDA', '1', 'Especificar produto', 'há 29 d', '#/comercial/confirmados']])}</div>`;
  }

  function clientes() {
    return head('Lista de clientes', 'Clientes cadastrados no Metrics, com busca por nome, código ou CNPJ/CPF.') + `<div class="card"><div class="toolbar"><input class="input grow" placeholder="Buscar"><select class="input"><option>Ativos</option></select></div>
      ${table(['Código', 'Nome', 'CNPJ/CPF', `Conta Key Account ${tagNew()}`, 'Situação', { t: 'Orçamentos', num: 1 }], [
        ['5184', 'Arco Editorial Eireli', '68.941.590/0001-90', 'arco', 12], ['5190', 'Arco Educação (SAP)', '22.415.009/0001-31', 'arco', 0], ['3302', 'Somos Educação - Saraiva', '02.541.982/0001-54', 'somos', 9], ['2410', 'Editora Moderna', '62.136.304/0001-15', 'moderna', 312], ['9829', 'VERBUM EDUCAÇÃO S.A.', '57.638.518/0002-53', '', 0], ['9828', 'EDITORA COSTA JURIDICA', '61.140.805/0001-25', '', 0]]
        .map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3] ? `<a href="#/key-accounts/contas/${r[3]}">${chip(r[3])}</a>` : '<span class="muted">—</span>'}</td><td>${badge('Aberto').replace('Aberto', 'Ativo')}</td><td class="num">${r[4]}</td></tr>`))}</div>`;
  }

  // ================= KEY ACCOUNTS =================
  function visao(q) {
    const id = q.get('c') || 'arco';
    const c = conta(id);
    const tabs = `<div class="tabs">${D.contas.map(x => `<a class="${x.id === id ? 'on' : ''}" href="#/key-accounts/visao?c=${x.id}">${x.nome}</a>`).join('')}</div>`;
    const meses = ['jul', 'ago', 'set', 'out', 'nov', 'dez'];
    const k = c.bpMes / 4200000;
    const serie = [[3.9, 4.1, 4.2], [4.4, 4.0, 4.1], [4.0, 4.6, 4.5], [3.8, 3.5, 3.6], [4.1, 4.4, 4.3], [4.2, 5.15, 2.48]];
    const bars = serie.map(s => `<div class="col"><i class="bp" style="height:${s[0] * k * 16}%"></i><i style="height:${s[1] * k * 16}%"></i><i class="fat" style="height:${s[2] * k * 16}%"></i></div>`).join('');
    const pend = {
      arco: [['Lote V3 · Escola da Inteligência não enviado', '#/key-accounts/validacao/V3-EI-FUND1', 'bad'], ['2 SKUs escorregaram na foto do PCP de 14/12', '#/key-accounts/pcp-cliente', 'warn'], ['Pedido 88231 com linha sem item', '#/comercial/pedidos/88231', 'warn'], ['Chamado 1291 na caixa de entrada', '#/comercial/entrada', '']],
      somos: [['Cotarys 2254: 3 itens a liberar, expira 20/12', '#/comercial/orcamentos/59', 'warn'], ['Pedido 4501882391 chegou: orçado R$ 205,9 mil × pedido R$ 211,4 mil', '#/comercial/pedidos/4501882391', ''], ['Liberação parcial na caixa de entrada', '#/comercial/entrada', '']],
      moderna: [['Cotação 400871: retorno até 19/12', '#/comercial/orcamentos/grupos/GRUPO-27', 'warn'], ['Cotação 1082 (Santillana) na caixa de entrada', '#/comercial/entrada', ''], ['Papel fornecido: falta 2,1 t na OP 55302', '#/key-accounts/papel', 'bad']],
    }[id];
    return head(`Visão da conta`, `${c.nome} · executivo responsável ${c.executivo} · ${c.modelo}`, `<a class="btn" href="#/key-accounts/contas/${id}">Cadastro da conta</a>`) + tabs +
      note('<b>Uma página por Key Account.</b> Junta BP, forecast, faturado (Datasul), carteira, entregas e pendências da conta. Substitui os relatórios espalhados pelo Integrador e serve de base para a conversa semanal com o executivo.') +
      `<div class="grid g4" style="margin-bottom:16px">${stat('BP do mês', mi(c.bpMes), 'dezembro de 2026')}${stat('Forecast do mês', mi(c.fcMes), `${Math.round(c.fcMes / c.bpMes * 100)}% do BP`)}${stat('Faturado no mês', mi(c.fatMes), `${Math.round(c.fatMes / c.fcMes * 100)}% do forecast · Datasul`)}${stat('Faturado no ano', mi(c.fatAno), `BP do ano ${mi(c.bpAno)}`)}</div>
      <div class="grid g2"><div class="card"><h2>BP, forecast e faturado por mês</h2><p class="sub">últimos 6 meses · R$ mi</p><div class="legend"><span><i style="background:#d5d5d5"></i>BP</span><span><i style="background:var(--primary)"></i>Forecast</span><span><i style="background:#2e9e5b"></i>Faturado</span></div><div class="vbars">${bars}</div><div class="vlabels">${meses.map(m => `<span>${m}</span>`).join('')}</div></div>
      <div class="card"><h2>Pendências da conta</h2><p class="sub">O que trava faturamento ou relacionamento</p>${table(['', 'Pendência'], pend.map(p => `<tr class="click" data-href="${p[1]}"><td style="width:30px">${p[2] ? `<span class="badge ${p[2]}">!</span>` : ''}</td><td>${p[0]}</td></tr>`))}</div></div>
      <div class="grid g2"><div class="card"><h2>Carteira aberta</h2><p class="sub">por etapa</p><div class="hbars">${[['Sem preço', 0.42], ['Em validação', 2.52], ['Proposta enviada', 1.1], ['Executivo', 1.5], ['Confirmado a faturar', 3.4]].map(r => `<span>${r[0]}</span><div class="track"><i style="width:${r[1] / 3.4 * 100}%"></i></div><span class="num muted">R$ ${r[1].toLocaleString('pt-BR')} mi</span>`).join('')}</div></div>
      <div class="card"><h2>Entregas da semana</h2><p class="sub">${id === 'arco' ? 'pelo PCP da Arco (foto de 14/12)' : 'pela entrega do item'}</p>${table(['SKU', 'Destino', 'Data', 'Status'], (id === 'arco' ? D.pcp.slice(0, 4) : [{ sku: id === 'somos' ? '2254.58' : 'Araribá 7º', cd: id === 'somos' ? 'CD Barueri' : 'CD Jundiaí', repl: '21/12', status: 'No prazo' }, { sku: id === 'somos' ? '2254.61' : 'Araribá 8º', cd: id === 'somos' ? 'CD Recife' : 'CD Jundiaí', repl: '23/12', status: 'No prazo' }]).map(r => `<tr><td>${r.sku}</td><td>${r.cd}</td><td>${r.repl}</td><td>${badge(r.status)}</td></tr>`))}</div></div>`;
  }

  function contas() {
    return head('Contas Key Account', 'Cadastro único de cada conta: empresas, CNPJs, código Datasul, destinos e ciclos.', '<button class="btn primary" data-act="toast" data-msg="Protótipo: cadastro de nova conta">Nova conta</button>') +
      note('<b>Substitui o agrupamento fixo no código</b> (Finance/CustomerGroups.cs) e as listas separadas de cada rotina do Integrador. Forecast, carteira, NF do Datasul e permissões leem este cadastro.') +
      `<div class="card">${table(['Conta', 'Executivo', 'Empresas', 'Destinos', 'Modelo de preço', { t: 'BP do ano', num: 1 }], D.contas.map(c => `<tr class="click" data-href="#/key-accounts/contas/${c.id}"><td>${chip(c.id)}</td><td>${c.executivo}</td><td>${c.empresas.length}</td><td>${c.destinos.length}</td><td class="sm">${c.modelo}</td><td class="num">${mi(c.bpAno)}</td></tr>`))}</div>`;
  }

  function contaDet(id) {
    const c = conta(id);
    return crumbs([['Contas Key Account', '#/key-accounts/contas'], [c.nome]]) + head(`${c.nome}`, `Executivo responsável ${c.executivo} · segmento ${c.segmento}`, '<button class="btn">Juntar duplicada</button><button class="btn primary">Adicionar empresa</button>') +
      `<div class="card"><h2>Empresas e CNPJs</h2><p class="sub">Vindas do cadastro de clientes (Metrics); o código Datasul liga a NF à conta</p>${table(['Empresa', 'CNPJ', 'Código Datasul', 'Papel'], c.empresas.map(e => `<tr><td>${e.nome}</td><td>${e.cnpj}</td><td>${e.cod}</td><td>${e.papel}</td></tr>`))}</div>
      <div class="grid g2"><div class="card"><h2>Destinos</h2><p class="sub">CDs, acabadoras e gráficas parceiras</p>${table(['Destino', 'Tipo', 'CNPJ', 'Código'], c.destinos.map(d => `<tr><td>${d.nome}</td><td>${d.tipo}</td><td class="sm">${d.cnpj}</td><td class="sm">${d.cod}</td></tr>`))}</div>
      <div class="card"><h2>${c.ciclos.length ? 'Ciclos' : 'Apelidos'}</h2><p class="sub">${c.ciclos.length ? 'Regra do congelado e previsão do BID' : 'Grafias que aparecem nos arquivos do cliente'}</p>${c.ciclos.length ? table(['Ciclo', 'Status', 'Congelado', { t: 'BID', num: 1 }], c.ciclos.map(x => `<tr><td>${x.nome}</td><td>${x.status}</td><td>${x.congelado}</td><td class="num">${x.bid}</td></tr>`)) : `<div class="row">${c.apelidos.map(a => `<span class="chip">${a}</span>`).join('')}</div>`}</div></div>`;
  }

  function validacao() {
    return head('Validação de preço', 'Lotes de preço enviados à Arco: enviado, em correção, validado.', '<button class="btn primary" data-act="toast" data-msg="Protótipo: lote montado a partir dos SKUs com preço em prévia">Montar lote</button>') +
      note('<b>Estado do preço visto por lote.</b> Lote = ciclo + marca + série na produção principal, ou o chamado inteiro. O aviso começa 7 dias úteis antes da coleta. A resposta do time de custos da Arco chega pela caixa de entrada.') +
      `<div class="card">${table(['Lote', 'Ciclo', 'Marca', 'Série', { t: 'SKUs', num: 1 }, { t: 'Valor', num: 1 }, 'Enviado', 'Coleta', 'Status'], D.lotes.map(l => `<tr class="click ${l.du <= 7 && l.status !== 'Validado' ? 'bad-row' : ''}" data-href="#/key-accounts/validacao/${l.id}"><td><a class="id">${l.id}</a></td><td>${l.ciclo}</td><td>${l.marca}</td><td>${l.serie}</td><td class="num">${l.skus}</td><td class="num">${l.valor}</td><td>${l.enviado}</td><td>${l.coleta}<div class="sm">${l.du} dias úteis</div></td><td>${badge(l.status)}</td></tr>`))}</div>`;
  }

  function lote(id) {
    const l = D.lotes.find(x => x.id === id) || D.lotes[0];
    return crumbs([['Validação de preço', '#/key-accounts/validacao'], [l.id]]) + head(`Lote ${l.id} ${badge(l.status)}`, `${l.ciclo} · ${l.marca} · ${l.serie} · coleta ${l.coleta}`, `<button class="btn">Baixar planilha do lote</button><button class="btn primary" data-act="toast" data-msg="Lote enviado: e-mail aberto no Gmail de quem clicou">${l.status === 'Não enviado' ? 'Enviar para validação' : 'Reenviar'}</button>`) +
      (l.du <= 7 && l.status !== 'Validado' ? `<div class="alert bad">Faltam ${l.du} dias úteis para a coleta e o lote ainda não foi validado.</div>` : '') +
      `<div class="card">${table(['SKU', 'Título', { t: 'Tiragem', num: 1 }, 'Versão', { t: 'Unitário', num: 1 }, 'Estado'], [
        `<tr><td>7718203</td><td>Matemática 6º · vol. 1</td><td class="num">18.400</td><td>v4</td><td class="num">R$ 7,13</td><td>${badge('Validado')}</td></tr>`,
        `<tr class="click" data-href="#/comercial/orcamentos/61"><td>7718204</td><td>Matemática 6º · vol. 2</td><td class="num">18.400</td><td>v4</td><td class="num">R$ 7,04</td><td>${badge('Em validação')}</td></tr>`,
        `<tr><td>7718209</td><td>Caderno de atividades 6º</td><td class="num">36.800</td><td>v4</td><td class="num">R$ 2,10</td><td>${badge('Validado')}</td></tr>`])}<p class="muted" style="margin-top:10px">Mostrando 3 de ${l.skus} SKUs.</p></div>`;
  }

  function pcpCliente(q) {
    const rows = D.pcp.map(r => `<tr class="${/Atrasou/.test(r.status) ? 'bad-row' : ''}"><td>${r.sku}<div class="sm">${r.titulo}</div></td><td>${r.kit}</td><td>${r.cd}</td><td>${r.base}</td><td>${r.repl}${r.repl !== r.ant ? `<div class="sm delta-down">era ${r.ant} na foto anterior</div>` : ''}</td><td>${r.real}</td><td>${badge(r.status)}</td><td class="num">${r.valor}</td></tr>`);
    return head('PCP da Arco', 'Compromisso de entrega com a Arco por SKU × kit × CD. A planilha é da Arco; o LogHub lê, guarda a foto e calcula a previsão.', '<button class="btn primary" data-act="importar-pcp">Subir planilha da semana</button>') +
      note('<b>Leitor primeiro, geração depois.</b> O LogHub acha as colunas pelo nome e para quando um nome casa com zero ou mais de uma coluna (a Arco já mandou a planilha com uma aba só). A baseline travada fica separada da replanejada e da real. Depois, o LogHub passa a gerar a planilha a partir do PCP interno.') +
      `<div class="toolbar"><select class="input"><option>Foto de 14/12/2026 (atual)</option><option>Foto de 07/12/2026</option><option>Foto de 30/11/2026</option></select><span class="muted">comparando com a foto de 07/12 · 2 SKUs escorregaram</span></div>
      <div class="grid g4" style="margin-bottom:16px">${stat('Previsão dez', 'R$ 2,67 mi', 'tiragem × preço vigente, abatido o faturado')}${stat('Previsão jan', 'R$ 3,84 mi', 'produção principal V3')}${stat('Escorregou na semana', 'R$ 247 mil', 'saiu de dez para jan')}${stat('Contra a baseline', '2 atrasados', 'SLA com a Arco')}</div>
      <div class="card"><h2>SKUs da foto</h2><p class="sub">Mostrando 6 de 214 linhas</p>${table(['SKU', 'Kit', 'CD', 'Baseline', 'Replanejada', 'Real', 'Status', { t: 'Valor', num: 1 }], rows)}</div>`;
  }

  function saida() {
    return head('Mapa de saída', 'Cargas do app de expedição da Arco, com as NFs do Datasul e a chegada no CD.', '<button class="btn primary" data-act="toast" data-msg="CSV lido: 18 cargas = 18 gravadas">Subir CSV de expedição</button>') +
      note('Dado do cliente que o LogHub precisa ler. Uma carga leva várias NFs; o mapa mostra o que saiu sem nota e o que chegou e foi conferido no CD. As travas de acabadora repartem o faturamento nos meses das parcelas.') +
      `<div class="card">${table(['Carga', 'Saída', 'Destino', 'NFs (Datasul)', { t: 'Volumes', num: 1 }, 'Chegada no CD', 'Status'], [
        `<tr><td>C-55821</td><td>12/12/2026</td><td>CD Cajamar</td><td>112.880, 112.881, 112.884</td><td class="num">1.240</td><td>14/12 · conferida</td><td>${badge('Entregue')}</td></tr>`,
        `<tr><td>C-55840</td><td>15/12/2026</td><td>CD Fortaleza</td><td>112.951</td><td class="num">610</td><td>em trânsito</td><td>${badge('Aberto')}</td></tr>`,
        `<tr class="bad-row"><td>C-55851</td><td>16/12/2026</td><td>Embalarte</td><td><span class="badge bad">saiu sem nota</span></td><td class="num">320</td><td>—</td><td>${badge('Conferir')}</td></tr>`])}</div>
      <div class="card"><h2>Travas de acabadora</h2>${table(['Acabadora', 'SKUs', 'Parcelas', 'Faturamento'], [`<tr><td>Embalarte</td><td>7717001, 7717002</td><td>3 × (dez, jan, fev)</td><td>R$ 63,9 mil por mês</td></tr>`, `<tr><td>Felk</td><td>7716510</td><td>2 × (jan, fev)</td><td>R$ 41,2 mil por mês</td></tr>`])}</div>`;
  }

  function kits() {
    return head('Kits', 'Kit → componente → quantidade. A NF no código do kit baixa o saldo dos componentes.', '<button class="btn primary" data-act="toast" data-msg="Árvore importada da SPG/PPG: 42 kits">Importar da SPG/PPG</button>') +
      note('<b>Regras:</b> kit sem preço próprio vale a soma dos componentes; NF de 100 kits K (2 A + 1 B) baixa 200 A e 100 B. Tecnologia e papel do kit vêm dos componentes. Na Somos, kit com preço simbólico e elementos sem físico.') +
      D.kits.map(k => `<div class="card"><div class="card-head"><div><h2>${k.cod} · ${k.nome} ${chip(k.conta)}</h2><p class="sub mt0">Preço: ${k.preco} · faturado ${k.faturado} · saldo ${k.saldo}</p></div></div>${table(['Componente', 'Título', { t: 'Qtd no kit', num: 1 }, { t: 'Unitário', num: 1 }], k.comps.map(c => `<tr><td>${c[0]}</td><td>${c[1]}</td><td class="num">${c[2]}</td><td class="num">${c[3]}</td></tr>`))}</div>`).join('');
  }

  function papel() {
    return head('Papel do cliente', 'Papel fornecido pelo cliente e papel em terceiros: recebido × consumido, com sobra e falta.', '<button class="btn primary" data-act="toast" data-msg="Protótipo: recebimento registrado">Registrar recebimento</button>') +
      `<div class="tabs"><a class="on">Fornecido · Moderna</a><a>Em terceiros · triangulação Arco</a></div>
      <div class="card">${table(['Cotação / OP', 'Papel', { t: 'Recebido (t)', num: 1 }, { t: 'Consumido (t)', num: 1 }, { t: 'Saldo (t)', num: 1 }, 'Situação'], [
        `<tr><td>400871 · OP 55300</td><td>Offset 75 g · 66 × 96</td><td class="num">18,0</td><td class="num">16,4</td><td class="num">1,6</td><td>${badge('Validado').replace('Validado', 'Sobra fica conosco')}</td></tr>`,
        `<tr class="bad-row"><td>400871 · OP 55302</td><td>Offset 75 g · 66 × 96</td><td class="num">9,0</td><td class="num">11,1</td><td class="num">−2,1</td><td><span class="badge bad">Falta: completamos</span></td></tr>`,
        `<tr><td>1076 · OP 55188</td><td>LWC 60 g · bobina</td><td class="num">24,0</td><td class="num">24,0</td><td class="num">0,0</td><td>${badge('Faturado').replace('Faturado', 'Fechado')}</td></tr>`])}
      <p class="muted" style="margin-top:10px">Papel fornecido não gera desconto na NF.</p></div>`;
  }

  function doacoes() {
    return head('Doações', 'Quanto foi produzido a mais do que o vendido, por cliente e por mês.') +
      note('<b>Rastreio das doações.</b> Com a quantidade doada separada da vendida no item, dá para ver o quanto estamos enviando a cada cliente e se a doação foi diluída no preço.') +
      `<div class="card">${table(['Cliente', 'Mês', { t: 'Itens', num: 1 }, { t: 'Doado (ex.)', num: 1 }, { t: 'Custo estimado', num: 1 }, 'Diluído no preço'], [
        `<tr><td>${chip('somos')} Somos Educação</td><td>dez/2026</td><td class="num">214</td><td class="num">214</td><td class="num">R$ 1.926,00</td><td>Não</td></tr>`,
        `<tr><td>${chip('moderna')} Editora Moderna</td><td>dez/2026</td><td class="num">248</td><td class="num">29.760</td><td class="num">R$ 98.208,00</td><td>Sim (122 itens)</td></tr>`,
        `<tr><td>${chip('somos')} Somos Educação</td><td>nov/2026</td><td class="num">188</td><td class="num">188</td><td class="num">R$ 1.692,00</td><td>Não</td></tr>`])}</div>`;
  }

  // ================= FINANCEIRO =================
  function forecast(q) {
    const tab = q.get('aba') || 'sop';
    const tabs = tabsLinks([['ano', 'Ano', '#/financeiro/forecast?aba=ano'], ['sop', 'S&OP', '#/financeiro/forecast?aba=sop'], ['linhas', 'Linhas', '#/financeiro/forecast?aba=linhas'], ['rodada', 'Rodada', '#/financeiro/forecast?aba=rodada'], ['mes', 'Mês', '#/financeiro/forecast?aba=mes'], ['fontes', 'Fontes', '#/financeiro/forecast?aba=fontes']], tab);
    let body = '';
    if (tab === 'fontes') body = `<div class="card"><h2>Fontes do forecast</h2><p class="sub">Todas lidas no LogHub; nenhuma depende mais do Integrador</p>${table(['Fonte', 'Contas', 'Regra', 'Última leitura', { t: 'Dezembro', num: 1 }], [
      `<tr><td>PCP da Arco ${tagNew()}</td><td>${chip('arco')}</td><td class="sm">tiragem × preço vigente; faturado abate da data mais antiga</td><td>14/12 · foto semanal</td><td class="num">R$ 2,67 mi</td></tr>`,
      `<tr><td>Chamados formalizados ${tagNew()}</td><td>${chip('arco')}</td><td class="sm">pela data de coleta</td><td>17/12 08:41</td><td class="num">R$ 0,31 mi</td></tr>`,
      `<tr><td>Previsão do BID (lançamento) ${tagNew()}</td><td>${chip('arco')}</td><td class="sm">sai sozinha quando o SKU ganha preço</td><td>02/12</td><td class="num">R$ 0,42 mi</td></tr>`,
      `<tr><td>Cotações confirmadas ${tagNew()}</td><td>${chip('somos')} ${chip('moderna')}</td><td class="sm">pela entrega do item; risco sacado: valor orçado até o pedido chegar, depois o do pedido</td><td>17/12 09:00</td><td class="num">R$ 2,81 mi</td></tr>`,
      `<tr><td>Planilha semanal do PCP</td><td class="muted">carteira geral</td><td class="sm">aba FATURAMENTO</td><td>17/12 07:00</td><td class="num">R$ 0,62 mi</td></tr>`,
      `<tr><td>Faturado (Datasul direto) ${tagNew('muda')}</td><td class="muted">todas</td><td class="sm">nota por item, com pedido do cliente e OP</td><td>17/12 09:10</td><td class="num">R$ 8,22 mi</td></tr>`])}</div>`;
    else if (tab === 'sop') body = `<div class="grid g4" style="margin-bottom:16px">${stat('BP do mês', 'R$ 10.817.013', 'plano do ano para o mês')}${stat('Forecast S51', 'R$ 17.061.467', 'S50: R$ 16.815.562 (+R$ 245.905)')}${stat('Faturado no mês', 'R$ 8.223.543', '48% do forecast · Datasul')}${stat('Previsão da semana (PCP)', 'R$ 622.814', 'não muda o forecast')}</div>
      <div class="card"><h2>Key Accounts ${tagNew()}</h2><p class="sub">Grupos vindos do cadastro de Contas Key Account, não mais fixos no código</p>${table(['Conta', { t: 'BP', num: 1 }, { t: 'Forecast', num: 1 }, { t: 'Faturado', num: 1 }, { t: '% fat × F', num: 1 }, { t: 'Pendente de faturar', num: 1 }], D.contas.map(c => `<tr class="click" data-href="#/key-accounts/visao?c=${c.id}"><td>${chip(c.id)}</td><td class="num">${mi(c.bpMes)}</td><td class="num">${mi(c.fcMes)}</td><td class="num">${mi(c.fatMes)}</td><td class="num">${Math.round(c.fatMes / c.fcMes * 100)}%</td><td class="num">${mi(c.fcMes - c.fatMes)}</td></tr>`))}</div>
      <div class="card"><h2>Por segmento</h2>${table(['Segmento', { t: 'Forecast S50', num: 1 }, { t: 'Forecast S51', num: 1 }, { t: 'BP', num: 1 }, { t: 'Faturado', num: 1 }], [['Editorial', '13.983.893', '14.229.798', '7.970.255', '6.963.234'], ['Transacional', '1.888.053', '1.888.053', '1.867.000', '1.075.924'], ['EZPAY', '943.616', '943.616', '979.759', '154.667']].map(r => `<tr><td>${r[0]}</td><td class="num">R$ ${r[1]}</td><td class="num">R$ ${r[2]}</td><td class="num">R$ ${r[3]}</td><td class="num">R$ ${r[4]}</td></tr>`))}<div class="row" style="margin-top:12px"><button class="btn">Slide da CG</button><button class="btn">E-mail semanal</button><button class="btn primary">Publicar semana</button></div></div>`;
    else body = '<div class="stub">Aba igual à do LogHub atual (/financeiro/forecast).</div>';
    return head('Forecast', 'BP, forecast e faturado do ano.') + note('<b>Volta ao menu.</b> O forecast já existe no LogHub (hoje fora do menu, como legado). A proposta é publicar a S&OP aqui e ler as fontes das Key Accounts no LogHub, desligando o forecast do Integrador.') + tabs + body;
  }

  function relatorio() {
    return head('Relatório de faturamento', 'Receita, margens e custos por cliente a partir do MG1 no data lake.') + `<div class="grid g4" style="margin-bottom:16px">${stat('Receita bruta geral', 'R$ 934,6 mi', '2022 a out/2026')}${stat('Ticket médio geral', 'R$ 2,97', '')}${stat('Margem Arco (2026)', '18,4%', 'sem ociosidade')}${stat('Margem Moderna (2026)', '21,2%', 'sem ociosidade')}</div><div class="stub">Tela do LogHub atual, sem mudança. A margem por conta Key Account aparece na Visão da conta.</div>`;
  }

  function programacao() {
    return head('Programação de impressão', 'Capacidade livre e ocupação por cliente de cada impressora nos próximos dias.') + `<div class="grid g4" style="margin-bottom:16px">${stat('XL_106', '17%', 'ocupada no período')}${stat('KOMORI 2', '1%', 'ocupada no período')}${stat('HP T470', '4%', 'ocupada no período')}${stat('Indigo 12000', '20%', 'ocupada no período')}</div><div class="stub">Tela do LogHub atual, sem mudança. Usada para responder prazo de chamado e do Cotarys.</div>`;
  }

  // ================= ADMIN =================
  function integracoes() {
    return head('Integrações', 'Contas e fontes externas que o LogHub lê.') +
      `<div class="card"><div class="card-head"><div><h2>Datasul ${tagNew('muda')}</h2><p class="sub mt0">Notas e itens direto do ERP, com pedido do cliente (xPed/nItemPed) e OP. Substitui a planilha "Vendas Diárias" no Drive e a leitura de XML pelo Gmail.</p></div><div class="actions"><button class="btn">Sincronizar agora</button></div></div>${badge('Aplicado').replace('Aplicado', 'Conectado')} <span class="muted">última leitura 17/12/2026 09:10 · 1.284 itens de NF no mês</span></div>
      <div class="card"><div class="card-head"><div><h2>Caixas de entrada do cliente ${tagNew()}</h2><p class="sub mt0">Caixas que alimentam a Caixa de entrada do Comercial. Só e-mails de fora.</p></div><div class="actions"><button class="btn primary">Adicionar caixa</button></div></div>
      ${table(['Caixa', 'O que chega', 'Contas', 'Situação'], [`<tr><td>keyaccounts@logprint.com.br</td><td>Chamados, validação de custos, cotações</td><td>${chip('arco')} ${chip('moderna')}</td><td>${badge('Aplicado').replace('Aplicado', 'Lendo')}</td></tr>`, `<tr><td>cotarys@logprint.com.br</td><td>Liberações do Cotarys</td><td>${chip('somos')}</td><td>${badge('Aplicado').replace('Aplicado', 'Lendo')}</td></tr>`, `<tr><td>pedidos@logprint.com.br</td><td>SAP Business Network, PDFs de pedido</td><td>${chip('arco')} ${chip('somos')}</td><td>${badge('Aplicado').replace('Aplicado', 'Lendo')}</td></tr>`])}</div>
      <div class="card"><h2>Clientes do Metrics</h2><p class="sub">Todo dia às 3h (Brasília), o LogHub copia os clientes do Metrics.</p><span class="muted">17/12/2026 06:04 · 7.983 clientes: 0 novos, 0 atualizados, 0 removidos.</span></div>`;
  }

  const stub = t => head(t, '') + '<div class="stub">Tela existente do LogHub, sem mudança nesta proposta.</div>';

  // ---------- modais ----------
  const MODAIS = {
    'importar-calc': () => `<h3>Importar calculadora da Arco</h3><p class="muted">O Excel do ciclo é lido como está; cada importação vira uma versão.</p>
      <div class="field"><label>Ciclo</label><select class="input"><option>V3 2027</option><option>V4 2027</option></select></div>
      <div class="drop"><b>CALC_ARCO_V3_v5.xlsx</b><br>arraste o arquivo ou clique para escolher</div>
      <div class="sect-title">Conferência antes de gravar</div>
      <div class="alert good">Colunas achadas pelo nome: SKU, Tecnologia, Páginas, Serviço, Impressão, Acabamento, Manuseio, Custo adicional, Papel GRÁFICA, Papel ARCO, Papel ARCO TRIANG.</div>
      ${table(['', { t: 'Lido', num: 1 }, { t: 'Gravado', num: 1 }], ['<tr><td>SKUs</td><td class="num">86</td><td class="num">86</td></tr>', '<tr><td>Valor</td><td class="num">R$ 3.904.120,00</td><td class="num">R$ 3.904.120,00</td></tr>', '<tr><td>SKUs com preço novo</td><td class="num">12</td><td class="num">12 (como prévia)</td></tr>'])}
      <div class="foot"><button class="btn" data-close="x">Cancelar</button><button class="btn primary" data-act="toast" data-msg="Versão 5 gravada como prévia · 12 SKUs saíram de 'sem preço'">Gravar versão 5</button></div>`,
    spg: () => `<h3>Gerar colagem da SPG</h3><p class="muted">Monta a colagem no layout da calculadora do ciclo escolhido, para colar no Excel da Arco.</p>
      <div class="field"><label>SPG</label><select class="input"><option>SPG V3 · SAE · 16/12/2026 (86 SKUs)</option></select></div><div class="field"><label>Layout</label><select class="input"><option>Calculadora V3 · v4 (colunas reconhecidas)</option></select></div>
      <div class="alert info">Se o layout da calculadora mudar no ciclo, o LogHub avisa quais colunas não reconheceu antes de gerar.</div>
      <div class="foot"><button class="btn" data-close="x">Cancelar</button><button class="btn primary" data-act="toast" data-msg="Colagem gerada: SPG_V3_colagem.xlsx">Gerar arquivo</button></div>`,
    lote: () => `<h3>Fechamento em lote · cotação 400871</h3><p class="muted">Suba a planilha que a Moderna devolveu com o que fechou.</p>
      <div class="drop"><b>Cotacao_400871_retorno.xlsx</b><br>planilha devolvida pelo cliente</div>
      <div class="sect-title">Resultado</div>
      ${table(['', { t: 'Itens', num: 1 }, { t: 'Valor', num: 1 }], ['<tr><td>Na planilha · viram executivo</td><td class="num">248</td><td class="num">R$ 1.499.050,00</td></tr>', '<tr><td>Fora da planilha · perdidos</td><td class="num">64</td><td class="num">R$ 402.300,00</td></tr>'])}
      <div class="field" style="margin-top:12px"><label>Motivo para os 64 perdidos</label><select class="input"><option>Não cotado pelo cliente</option><option>Perdido por preço</option><option>Perdido por prazo</option></select></div>
      <div class="foot"><button class="btn" data-close="x">Cancelar</button><button class="btn primary" data-act="toast" data-msg="Executivo 8 gerado com 248 itens · grupo em Confirmado parcial">Confirmar fechamento</button></div>`,
    'importar-plan': () => `<h3>Subir planilha do cliente</h3><p class="muted">Planilha padrão da Moderna (aba Especificações). Cada linha vira um item com título, ISBN, tiragem, páginas, formato, local e prazo.</p><div class="drop"><b>Cotacao_1082_Santillana.xlsx</b></div><div class="alert good" style="margin-top:12px">214 linhas lidas = 214 itens gravados.</div><div class="foot"><button class="btn" data-close="x">Cancelar</button><button class="btn primary" data-act="toast" data-msg="214 itens criados no grupo">Criar itens</button></div>`,
    'importar-pedido': () => `<h3>Importar pedido do cliente</h3><div class="field"><label>Emissor</label><select class="input"><option>SAP Cogna (XML do SAP Business Network)</option><option>SAP Arco (PDF)</option><option>Oracle/V360 (PDF)</option><option>Escola da Inteligência (PDF)</option><option>Raízes · Sankhya (PDF)</option><option>Posigraf (PDF)</option></select></div><div class="drop"><b>Arraste o XML ou o PDF</b><br>pedidos que chegam por e-mail entram sozinhos pela Caixa de entrada</div><div class="foot"><button class="btn" data-close="x">Cancelar</button><button class="btn primary" data-act="toast" data-msg="Pedido lido: 3 linhas = 3 gravadas">Ler pedido</button></div>`,
    'importar-pcp': () => `<h3>Subir planilha do PCP da Arco</h3><div class="drop"><b>PCP LOGPRINT 2027 - 21-12.xlsx</b></div><div class="alert warn" style="margin-top:12px">A coluna <b>"Final Replanejado"</b> apareceu duas vezes na aba PCP - PRINCIPAL. Escolha qual usar antes de gravar a foto.</div><div class="field"><label>Coluna</label><select class="input"><option>Final Replanejado (coluna AF)</option><option>Final Replanejado (coluna AH)</option></select></div><div class="foot"><button class="btn" data-close="x">Cancelar</button><button class="btn primary" data-act="toast" data-msg="Foto de 21/12 gravada · 214 linhas = 214 gravadas">Gravar foto</button></div>`,
    rodada: () => `<h3>Nova rodada de negociação</h3><div class="field"><label>Por exemplar</label><input class="input" value="R$ 7,30"></div><div class="field"><label>Quem pediu</label><input class="input" value="Vitor (Moderna)"></div><div class="alert warn">Desconto de 5,6% sobre a rodada inicial: acima da sua alçada (5%). Vai para aprovação de Marcos.</div><div class="foot"><button class="btn" data-close="x">Cancelar</button><button class="btn primary" data-act="toast" data-msg="Rodada 4 enviada para aprovação">Registrar rodada</button></div>`,
    vincular: () => `<h3>Vincular linha 4 do pedido 88231</h3><p class="muted">SKU 7719090 · Fundamental 1 · Projeto de vida · 1.100 ex.</p><div class="field"><label>Item do LogHub</label><select class="input"><option>Orç. 73 · Projeto de vida 1º ano (SKU 7719009)</option><option>Marcar como fora do pedido</option></select></div><div class="foot"><button class="btn" data-close="x">Cancelar</button><button class="btn primary" data-act="toast" data-msg="Linha vinculada · pedido conferido: 7 linhas = 7 gravadas">Vincular</button></div>`,
  };

  // ---------- roteador ----------
  function route() {
    S.modMenu = false;
    render();
  }
  function render() {
    const raw = location.hash.replace(/^#/, '') || '/';
    const [path, qs] = raw.split('?');
    const q = new URLSearchParams(qs || '');
    const seg = path.split('/').filter(Boolean);
    const app = $('#app');
    if (!seg.length) { app.innerHTML = home() + protoBar(); return; }
    const [mod, page, a, b] = seg;
    if (!MODS[mod]) { location.hash = '#/'; return; }
    let body;
    const R = {
      comercial: () => page === 'mesa' ? mesa() : page === 'entrada' ? entrada() : page === 'orcamentos' ? (a === 'novo' ? novoOrcamento() : a === 'grupos' ? grupo(b) : a ? orcamento(a, q) : orcamentos(q)) :
        page === 'executivos' ? executivos() : page === 'confirmados' ? confirmados() : page === 'pedidos' ? (a ? pedido(a) : pedidos(q)) : page === 'kanban' ? kanban() : page === 'clientes' ? clientes() : stub(page),
      'key-accounts': () => page === 'visao' ? visao(q) : page === 'contas' ? (a ? contaDet(a) : contas()) : page === 'validacao' ? (a ? lote(a) : validacao()) : page === 'pcp-cliente' ? pcpCliente(q) :
        page === 'saida' ? saida() : page === 'kits' ? kits() : page === 'papel' ? papel() : page === 'doacoes' ? doacoes() : stub(page),
      financeiro: () => page === 'forecast' ? forecast(q) : page === 'relatorio-de-faturamento' ? relatorio() : stub('Assistente financeiro'),
      producao: () => programacao(),
      admin: () => page === 'integracoes' ? integracoes() : stub((MODS.admin.nav.find(n => n[0] === page) || [, 'Administração'])[1]),
      debug: () => stub('Cotações Nora'),
    };
    body = R[mod]();
    app.innerHTML = layout(mod, page, body) + protoBar();
    window.scrollTo(0, 0);
  }
  const protoBar = () => `<div class="proto-bar"><span>Protótipo · dados de exemplo</span><button data-act="toggle-new">${document.body.classList.contains('hide-new') ? 'Mostrar' : 'Ocultar'} marcas de novo</button></div>`;

  // ---------- eventos ----------
  document.addEventListener('click', e => {
    const t = e.target;
    const close = t.closest('[data-close]');
    if (close && (close.dataset.close !== 'bg' || t === close)) { closeModal(); return; }
    const act = t.closest('[data-act]');
    if (act) {
      const a = act.dataset.act;
      if (a === 'modmenu') { if (t.closest('.mod-menu a')) return; S.modMenu = !S.modMenu; render(); return; }
      if (a === 'toggle-new') { document.body.classList.toggle('hide-new'); try { localStorage.setItem('hideNew', document.body.classList.contains('hide-new') ? '1' : '0'); } catch (err) {} render(); return; }
      if (a === 'toast') { closeModal(); toast(act.dataset.msg); return; }
      if (a === 'inbox-ok') { S.resolvidos[+act.dataset.id] = 'Aplicado'; toast('Confirmado e gravado no LogHub'); render(); return; }
      if (a === 'inbox-ign') { S.resolvidos[+act.dataset.id] = 'Ignorado'; render(); return; }
      if (a === 'inbox-link') { toast('Protótipo: escolha outro grupo, cotação ou pedido'); return; }
      if (MODAIS[a]) { modal(MODAIS[a]()); return; }
    }
    const ib = t.closest('[data-inbox]'); if (ib) { S.inboxSel = +ib.dataset.inbox; render(); return; }
    const ibf = t.closest('[data-inboxf]'); if (ibf) { S.inboxFiltro = ibf.dataset.inboxf; render(); return; }
    const row = t.closest('tr[data-href]'); if (row && !t.closest('a,button')) { location.hash = row.dataset.href; return; }
  });
  document.addEventListener('change', e => {
    const s = e.target.closest('[data-qs]');
    if (s) { const [path, qs] = location.hash.split('?'); const q = new URLSearchParams(qs || ''); q.set(s.dataset.qs, s.value); location.hash = path + '?' + q.toString(); }
  });
  window.addEventListener('hashchange', route);
  route();
})();
