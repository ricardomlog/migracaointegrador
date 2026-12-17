/* Protótipo do LogHub como ele é hoje, com micro mudanças em etapas.
   Etapa 1: Contratos (entrada manual por setor), Kanban Orçado | Executivo | Confirmado | Faturado (Pago | A receber),
   Previsão dos confirmados por mês com a coluna "A performar", e condição de pagamento no cliente.
   SPA sem dependências: rotas por hash (#/modulo/pagina). */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const nf = (n, d = 2) => n.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
  const brl = n => 'R$ ' + nf(n);
  const sum = a => a.reduce((x, y) => x + y, 0);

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

  // ---------- datas ----------
  const HOJE = new Date(2026, 11, 17);
  const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const MESL = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const d = s => { const [dd, mm, yy] = s.split('/').map(Number); return new Date(yy, mm - 1, dd); };
  const fd = dt => `${String(dt.getDate()).padStart(2, '0')}/${String(dt.getMonth() + 1).padStart(2, '0')}/${dt.getFullYear()}`;
  const mkey = dt => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
  const mlabel = k => { const [y, m] = k.split('-').map(Number); return `${MESL[m - 1]} de ${y}`; };
  const addDays = (dt, n) => { const x = new Date(dt); x.setDate(x.getDate() + n); return x; };
  const fimMes = dt => new Date(dt.getFullYear(), dt.getMonth() + 1, 0);

  // ---------- condição de pagamento (cadastrada no cliente) ----------
  // base 'emissao' = dias contados da nota; base 'fim' = dias contados do fim do mês da nota
  const CONDS = {
    avista: { nome: 'À vista', base: 'emissao', dias: [0] },
    d28: { nome: '28 dias', base: 'emissao', dias: [28] },
    d30: { nome: '30 dias', base: 'emissao', dias: [30] },
    d45: { nome: '45 dias', base: 'emissao', dias: [45] },
    d60: { nome: '60 dias', base: 'emissao', dias: [60] },
    d3060: { nome: '30/60 dias', base: 'emissao', dias: [30, 60] },
    fm306090: { nome: '30/60/90 dias após o fim do mês', base: 'fim', dias: [30, 60, 90] },
  };
  const parcelas = (valor, data, condKey) => { const c = CONDS[condKey]; const b = c.base === 'fim' ? fimMes(data) : data; return c.dias.map(n => ({ data: addDays(b, n), valor: valor / c.dias.length })); };

  // ---------- dados de exemplo ----------
  const CLIENTES = [
    { cod: '5184', nome: 'Arco Editorial Eireli', cnpj: '68.941.590/0001-90', cond: 'fm306090' },
    { cod: '3302', nome: 'Somos Educação - Saraiva', cnpj: '02.541.982/0001-54', cond: 'd60' },
    { cod: '2410', nome: 'Editora Moderna', cnpj: '62.136.304/0001-15', cond: 'd3060' },
    { cod: '7713', nome: 'TOYOTA DO BRASIL LTDA', cnpj: '59.104.760/0001-91', cond: 'd28' },
    { cod: '6021', nome: 'Panini Brasil Ltda', cnpj: '02.926.374/0001-41', cond: 'd30' },
    { cod: '8810', nome: 'J. A. BALBINO SERVICOS GRAFICOS', cnpj: '11.552.903/0001-70', cond: 'd30' },
    { cod: '9120', nome: 'ABRO', cnpj: '33.410.208/0001-18', cond: 'avista' },
    { cod: '9302', nome: 'ADJI MENSWEAR', cnpj: '28.774.511/0001-02', cond: 'd3060' },
    { cod: '9411', nome: 'Editora Littere', cnpj: '40.118.226/0001-33', cond: 'd45' },
    { cod: '4402', nome: 'Claro S.A.', cnpj: '40.432.544/0001-47', cond: 'd30' },
    { cod: '4415', nome: 'Banco Exemplo S.A.', cnpj: '17.155.730/0001-64', cond: 'd30' },
    { cod: '4471', nome: 'Rede de Ensino Exemplo', cnpj: '07.633.902/0001-50', cond: 'd45' },
  ];
  const cli = nome => CLIENTES.find(c => c.nome === nome);

  // Negócios do fluxo comercial: orçado → executivo → confirmado → faturado
  const NEG = [
    { orc: 42, grupo: 'GRUPO-18', cliente: 'Panini Brasil Ltda', desc: 'Homem-Aranha', valor: 16475.40, etapa: 'orcado', desde: '14/12/2026' },
    { orc: 41, grupo: 'GRUPO-17', cliente: 'J. A. BALBINO SERVICOS GRAFICOS', desc: 'Catálogo', valor: 15706.20, etapa: 'orcado', desde: '14/12/2026' },
    { orc: 39, grupo: 'GRUPO-15', cliente: 'Somos Educação - Saraiva', desc: 'Caderno de atividades 5º ano', valor: 14108.76, etapa: 'orcado', desde: '11/12/2026' },
    { orc: 37, grupo: 'GRUPO-13', cliente: 'ABRO', desc: 'Revista institucional', valor: 3122.00, etapa: 'orcado', desde: '10/12/2026' },
    { orc: 38, grupo: 'GRUPO-14', exec: 4, cliente: 'Arco Editorial Eireli', desc: 'Ciclope', valor: 14108.76, etapa: 'executivo', desde: '09/12/2026' },
    { orc: 33, grupo: 'GRUPO-10', exec: 5, cliente: 'ADJI MENSWEAR', desc: 'Capitão América', valor: 8240.00, etapa: 'executivo', desde: '09/12/2026' },
    { orc: 30, grupo: 'GRUPO-08', exec: 6, conf: 2, cliente: 'Editora Moderna', desc: 'Araribá Mais Ciências 8º ano', valor: 88410.00, etapa: 'confirmado', desde: '15/12/2026', previsto: '22/12/2026' },
    { orc: 29, grupo: 'GRUPO-07', exec: 7, conf: 3, cliente: 'Arco Editorial Eireli', desc: 'LP 6º ano Matemática · vol. 1', valor: 131120.00, etapa: 'confirmado', desde: '12/12/2026', previsto: '08/01/2027' },
    { orc: 28, grupo: 'GRUPO-06', exec: 8, conf: 4, cliente: 'Somos Educação - Saraiva', desc: 'Kit Ensino Médio Biologia', valor: 58900.00, etapa: 'confirmado', desde: '11/12/2026', previsto: '15/01/2027' },
    { orc: 26, grupo: 'GRUPO-05', exec: 9, conf: 5, cliente: 'Editora Littere', desc: 'Orçamento Littere · 13 itens', valor: 110085.00, etapa: 'confirmado', desde: '10/12/2026', previsto: '05/02/2027' },
    { orc: 1, grupo: 'GRUPO-01', exec: 1, conf: 1, cliente: 'TOYOTA DO BRASIL LTDA', desc: 'Manual do proprietário', valor: 41200.00, etapa: 'confirmado', desde: '18/11/2026', previsto: '28/12/2026' },
    { orc: 22, grupo: 'GRUPO-04', exec: 10, conf: 6, cliente: 'Editora Moderna', desc: 'Araribá Mais Ciências 7º ano', valor: 85760.00, etapa: 'faturado', desde: '02/12/2026', nf: '421388', emissao: '02/12/2026', pago: [] },
    { orc: 18, grupo: 'GRUPO-03', exec: 11, conf: 7, cliente: 'TOYOTA DO BRASIL LTDA', desc: 'Guia de garantia', valor: 12940.00, etapa: 'faturado', desde: '10/11/2026', nf: '420912', emissao: '10/11/2026', pago: ['08/12/2026'] },
    { orc: 15, grupo: 'GRUPO-02', exec: 12, conf: 8, cliente: 'Arco Editorial Eireli', desc: 'Avaliação diagnóstica 9º ano', valor: 48300.00, etapa: 'faturado', desde: '20/10/2026', nf: '420455', emissao: '20/10/2026', pago: ['30/11/2026'] },
    { orc: 12, grupo: 'GRUPO-02', exec: 13, conf: 9, cliente: 'Panini Brasil Ltda', desc: 'Álbum de figurinhas', valor: 22880.00, etapa: 'faturado', desde: '05/11/2026', nf: '420700', emissao: '05/11/2026', pago: ['05/12/2026'] },
  ];

  // Contratos: entrada manual por setor → cliente → mês e valor (R$)
  const CONTRATOS = {
    'EZPAY': [{ cliente: 'Claro S.A.', meses: { '2027-01': 1000, '2027-02': 1000, '2027-03': 1100 } }],
    'Transacional': [{ cliente: 'Banco Exemplo S.A.', meses: { '2026-12': 410000, '2027-01': 410000, '2027-02': 430000 } }],
    'Simulados': [{ cliente: 'Rede de Ensino Exemplo', meses: { '2027-02': 96000, '2027-03': 96000 } }],
  };
  const S = { modMenu: false, setor: 'EZPAY', ano: 2027 };

  // ---------- peças ----------
  const tag = t => t ? `<span class="tag-new tag-${t === 'novo' ? 'nov' : 'int'}">${t}</span>` : '';
  const note = html => `<div class="new-note">${ic('alert')}<div>${html}</div></div>`;
  const head = (title, sub, actions = '', pre = '') => `${pre}<div class="page-head"><div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div>${actions ? `<div class="actions">${actions}</div>` : ''}</div>`;
  const table = (cols, rows) => `<div class="tbl-wrap"><table><thead><tr>${cols.map(c => `<th class="${c.num ? 'num' : ''}">${c.t ?? c}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
  const kpi = (k, v, dsc = '', color = '') => `<div class="stat"><div class="k2">${k}</div><div class="v ${color}">${v}</div><div class="d">${dsc}</div></div>`;
  const kpis = arr => `<div class="grid" style="grid-template-columns:repeat(${arr.length},minmax(0,1fr));margin-bottom:16px">${arr.join('')}</div>`;
  const badge = (s, cls = '') => `<span class="badge ${cls}">${esc(s)}</span>`;
  function toast(msg) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2400); }
  function modal(html) { $('#modal-root').innerHTML = `<div class="modal-bg" data-close="bg"><div class="modal">${html}</div></div>`; }
  function closeModal() { $('#modal-root').innerHTML = ''; }

  // ---------- módulos (LogHub de hoje) ----------
  const MODS = {
    financeiro: { nome: 'Financeiro', icon: 'chart', desc: 'Faturamento, margens e assistente financeiro.', nav: [['relatorio-de-faturamento', 'Relatório de faturamento', 'chart'], ['assistente', 'Assistente financeiro', 'chat']] },
    producao: { nome: 'Produção', icon: 'printer', desc: 'Programação e capacidade das impressoras.', nav: [['programacao-de-impressao', 'Programação de impressão', 'printer']] },
    comercial: { nome: 'Comercial', icon: 'brief', desc: 'Clientes, orçamentos e pedidos até a confirmação.', nav: [
      ['orcamentos', 'Orçamentos', 'file'], ['executivos', 'Executivos', 'clip'], ['confirmados', 'Confirmados', 'check', 'muda'],
      'g:Acompanhamento', ['kanban', 'Kanban', 'kanban', 'muda'], ['previsao', 'Previsão', 'calendar', 'novo', 'sub'],
      'g:Entradas sem orçamento', ['contratos', 'Contratos', 'file', 'novo'],
      'sep', ['clientes', 'Clientes', 'users', 'muda']] },
    admin: { nome: 'Administração', icon: 'shield', desc: 'Usuários, permissões, integrações, laminações, logística, papéis e calculadora digital.', nav: [
      ['usuarios', 'Usuários', 'users'], ['permissoes', 'Permissões', 'key'], ['integracoes', 'Integrações', 'plug'], ['laminacoes', 'Laminações', 'layers'], ['logistica', 'Logística', 'truck'],
      ['papeis', 'Papéis', 'file'], ['de-para', 'De/para da Nora', 'swap'], ['programacao-de-impressao', 'Importar programação de impressão', 'upload'], ['referencia-de-precos', 'Referência de preços', 'chart'], ['calculadora-digital', 'Calculadora digital', 'calc']] },
    debug: { nome: 'Debug', icon: 'bug', desc: 'Ferramentas de diagnóstico para superadmin.', nav: [['cotacoes-nora', 'Cotações Nora', 'bug']] },
  };
  const firstPage = k => MODS[k].nav.find(n => Array.isArray(n))[0];
  function layout(modKey, pageKey, body) {
    const m = MODS[modKey];
    const nav = m.nav.map(n => n === 'sep' ? '<div class="sep"></div>' : typeof n === 'string' ? `<div class="group">${n.slice(2)}</div>` :
      `<a href="#/${modKey}/${n[0]}" class="${n[0] === pageKey ? 'active' : ''} ${n[4] || ''}">${n[4] ? '<span class="tree">└</span>' : ''}${ic(n[2])}<span>${n[1]}</span>${tag(n[3])}</a>`).join('');
    const menu = S.modMenu ? `<div class="mod-menu">${Object.entries(MODS).map(([k, v]) => `<a href="#/${k}/${firstPage(k)}">${ic(v.icon)}<span>${v.nome}</span></a>`).join('')}<div style="height:1px;background:var(--border);margin:6px 4px"></div><a href="#/">${ic('home')}<span>Todos os módulos</span></a></div>` : '';
    return `<div class="shell"><aside class="sidebar"><div class="mod-switch" data-act="modmenu"><div class="logo">LH</div><div><div class="t1">${m.nome}</div><div class="t2">LogHub · Log&amp;Print</div></div><svg viewBox="0 0 24 24" class="ico chev">${P.chev}</svg>${menu}</div>
      <nav class="nav">${nav}</nav><div class="user">${ic('user')}<span>ricardo.mattos@logprint.com.br</span></div></aside><main class="main">${body}</main></div>`;
  }
  function home() {
    return `<div class="shell"><aside class="sidebar"><div class="mod-switch"><div class="logo">LH</div><div><div class="t1">LogHub</div><div class="t2">Log&amp;Print</div></div></div>
      <nav class="nav"><div class="group">Módulos</div>${Object.entries(MODS).map(([k, v]) => `<a href="#/${k}/${firstPage(k)}">${ic(v.icon)}<span>${v.nome}</span></a>`).join('')}</nav><div class="user">${ic('user')}<span>ricardo.mattos@logprint.com.br</span></div></aside>
      <main class="main">${head('Módulos', 'Escolha a área do LogHub que você quer abrir.')}<div class="mods">${Object.entries(MODS).map(([k, v]) => `<a class="mod" href="#/${k}/${firstPage(k)}"><div class="ic">${ic(v.icon)}</div><div><div class="t">${v.nome}</div><div class="d">${v.desc}</div></div></a>`).join('')}</div>
      <div class="card" style="margin-top:24px;max-width:980px"><h2>Etapa 1 da proposta</h2><p class="sub">O LogHub como é hoje, com quatro mudanças no Comercial (marcadas no menu):</p>
      ${table(['Tela', 'O que muda'], [['<a href="#/comercial/kanban">Kanban</a>', 'Colunas Orçado | Executivo | Confirmado | Faturado, e Faturado dividido em Pago | A receber.'], ['<a href="#/comercial/previsao">Previsão</a>', 'Os confirmados no mês em que estão previstos, com a condição de pagamento do cliente aplicada e a coluna A performar.'], ['<a href="#/comercial/contratos">Contratos</a>', 'Entrada manual de receita sem orçamento: setor → cliente → mês e valor.'], ['<a href="#/comercial/clientes">Clientes</a> e <a href="#/comercial/confirmados">Confirmados</a>', 'Condição de pagamento no cadastro do cliente; data prevista no confirmado.']].map(r => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td></tr>`))}</div>
      <p class="muted">Protótipo com dados de exemplo.</p></main></div>`;
  }

  // ================= COMERCIAL =================
  const valorCell = n => `<b>${brl(n.valor)}</b>`;
  function orcamentos() {
    return head('Orçamentos', 'Primeira etapa do fluxo comercial. Cada grupo reúne os orçamentos de um pedido do cliente.', '<button class="btn primary">Novo orçamento</button>') +
      `<div class="tabs"><a class="on">Orçamentos</a><a>Grupos</a></div><div class="card"><div class="toolbar"><div class="input grow search">${ic('search')}<span>Número, GRUPO, descrição, código ou cliente</span></div><div class="seg"><button class="on">Abertos</button><button>Ganhos</button><button>Perdidos</button><button>Todos</button></div></div>
      ${table(['Orçamento', 'Cliente', 'Descrição', 'Valor', 'Status', 'Atualizado'], NEG.map(n => `<tr><td><a class="id">${n.orc}</a><div class="sm">${n.grupo} · item 1</div></td><td>${esc(n.cliente)}</td><td>${esc(n.desc)}</td><td>${valorCell(n)}</td><td>${n.etapa === 'orcado' ? badge('Aberto') : badge('Ganho', 'good')}</td><td class="sm">${n.desde}</td></tr>`))}</div>`;
  }
  function executivos() {
    return head('Executivos', 'Gerados a partir de orçamentos ganhos.') + `<div class="card">${table(['Executivo', 'Cliente', 'Status', 'Criado', 'Ações'], NEG.filter(n => n.exec).map(n => `<tr><td><a class="id">${n.exec}</a></td><td>${esc(n.cliente)}</td><td>${n.etapa === 'executivo' ? badge('Aberto') : badge('Ganho', 'good')}</td><td>${n.desde}</td><td>${n.etapa === 'executivo' ? '<button class="btn sm">Confirmar</button> <button class="btn sm danger">Perdido</button>' : '<a class="btn sm" href="#/comercial/confirmados">Abrir confirmado</a>'}</td></tr>`))}</div>`;
  }
  function confirmados() {
    return head('Confirmados', 'Gerados a partir de executivos ganhos.') +
      note('<b>Muda:</b> o confirmado ganha a <b>data prevista</b> de faturamento. É ela que coloca o negócio no mês certo da <a href="#/comercial/previsao">Previsão</a>.') +
      `<div class="card">${table(['Confirmado', 'Cliente', { t: 'Valor', num: 1 }, `Previsto ${tag('novo')}`, 'Status', 'Ações'], NEG.filter(n => n.conf).map(n => `<tr><td><a class="id">${n.conf}</a></td><td>${esc(n.cliente)}<div class="sm">${esc(n.desc)}</div></td><td class="num">${brl(n.valor)}</td><td>${n.etapa === 'faturado' ? `<span class="muted">faturado em ${n.emissao}</span>` : `<input class="input" style="width:130px" value="${n.previsto}" data-prev="${n.conf}">`}</td><td>${n.etapa === 'faturado' ? badge('Faturado', 'good') : badge('Aberto')}</td><td>${n.etapa === 'faturado' ? '' : `<a class="btn sm" href="#/comercial/previsao">Ver na previsão</a>`}</td></tr>`))}</div>`;
  }

  // Faturado: pago ou a receber, pelas parcelas da condição do cliente e pelas baixas
  const situFat = n => { const ps = parcelas(n.valor, d(n.emissao), cli(n.cliente).cond); const pagas = n.pago.length; return { ps, pagas, pago: pagas >= ps.length, aberto: sum(ps.slice(pagas).map(p => p.valor)), prox: ps[pagas] }; };
  function kanban() {
    const by = e => NEG.filter(n => n.etapa === e);
    const tot = a => brl(sum(a.map(n => n.valor)));
    const fat = by('faturado').map(n => ({ n, s: situFat(n) }));
    const pagos = fat.filter(x => x.s.pago), receber = fat.filter(x => !x.s.pago);
    const card = (n, extra = '') => `<div class="kcard"><div class="row"><b class="blue">${n.etapa === 'orcado' ? n.orc : n.etapa === 'executivo' ? 'Exec. ' + n.exec : 'Conf. ' + n.conf}</b><span class="right sm">${brl(n.valor)}</span></div><div class="t">${esc(n.cliente)}</div><div class="s">${esc(n.desc)}</div>${extra}</div>`;
    const col = (t, dot, arr, sub, body) => `<div class="kcol"><h3><i class="dot" style="background:${dot}"></i>${t} <span class="right muted">${arr.length}</span></h3><div class="ksub">${sub}</div>${body}</div>`;
    return head('Kanban', 'Acompanhe os negócios em cada etapa comercial, do orçado ao faturado.', `<a class="btn" href="#/comercial/previsao">${ic('calendar')} Previsão dos confirmados</a>`) +
      note('<b>Muda:</b> as colunas passam a ser <b>Orçado | Executivo | Confirmado | Faturado</b>. Faturado se divide em <b>Pago</b> e <b>A receber</b>, pela condição de pagamento cadastrada no cliente e pelas baixas do Datasul. O confirmado mostra o mês previsto e leva à <a href="#/comercial/previsao">Previsão</a>.') +
      kpis([kpi('Orçado', tot(by('orcado')), `${by('orcado').length} orçamentos abertos`), kpi('Executivo', tot(by('executivo')), `${by('executivo').length} executivos`, 'c-blue'), kpi('Confirmado', tot(by('confirmado')), `${by('confirmado').length} a faturar`, 'c-warn'), kpi('Faturado', tot(by('faturado')), `pago ${brl(sum(pagos.map(x => x.n.valor)))} · a receber ${brl(sum(receber.map(x => x.s.aberto)))}`, 'c-good')]) +
      `<div class="kanban k4">
        ${col('Orçado', '#9aa3ad', by('orcado'), tot(by('orcado')), by('orcado').map(n => card(n, `<div class="f"><span class="chip">Especificar produto</span><span class="muted">${n.desde}</span></div>`)).join(''))}
        ${col('Executivo', '#1d6fb8', by('executivo'), tot(by('executivo')), by('executivo').map(n => card(n, `<div class="f"><span class="muted">desde ${n.desde}</span></div>`)).join(''))}
        ${col('Confirmado', '#e0a43a', by('confirmado'), tot(by('confirmado')), by('confirmado').map(n => card(n, `<a class="prev-link" href="#/comercial/previsao?m=${mkey(d(n.previsto))}">${ic('calendar')} previsto ${MES[d(n.previsto).getMonth()]}/${String(d(n.previsto).getFullYear()).slice(2)} · ${n.previsto}</a>`)).join(''))}
        <div class="kcol kfat"><h3><i class="dot" style="background:#2e9e5b"></i>Faturado <span class="right muted">${fat.length}</span></h3><div class="ksub">${tot(by('faturado'))}</div>
          <div class="kfat-in"><div><div class="ksubh">Pago <span class="muted">${pagos.length}</span></div>${pagos.map(x => card(x.n, `<div class="f"><span>NF ${x.n.nf}</span><span class="badge good">pago ${x.n.pago.at(-1)}</span></div>`)).join('') || '<div class="muted sm">—</div>'}</div>
          <div><div class="ksubh">A receber <span class="muted">${receber.length}</span></div>${receber.map(x => card(x.n, `<div class="f"><span>NF ${x.n.nf} · ${CONDS[cli(x.n.cliente).cond].nome}</span></div><div class="f"><span class="muted">${x.s.pagas}/${x.s.ps.length} parcelas pagas</span><span class="badge warn">vence ${fd(x.s.prox.data)}</span></div>`)).join('') || '<div class="muted sm">—</div>'}</div></div></div>
      </div>`;
  }

  // Previsão: confirmados (e contratos) no mês previsto; a performar = data efetiva de pagamento pela condição do cliente
  function previstos() {
    const conf = NEG.filter(n => n.etapa === 'confirmado').map(n => ({ tipo: 'Confirmado', id: n.conf, cliente: n.cliente, desc: n.desc, valor: n.valor, previsto: d(n.previsto), cond: cli(n.cliente).cond }));
    const ctr = Object.entries(CONTRATOS).flatMap(([setor, lst]) => lst.flatMap(c => Object.entries(c.meses).map(([k, v]) => { const [y, m] = k.split('-').map(Number); return { tipo: 'Contrato', id: setor, cliente: c.cliente, desc: `Contrato ${setor}`, valor: v, previsto: new Date(y, m - 1, 1), cond: cli(c.cliente).cond, mesInteiro: true }; })));
    return conf.concat(ctr).map(p => ({ ...p, ps: parcelas(p.valor, p.mesInteiro ? fimMes(p.previsto) : p.previsto, p.cond) }));
  }
  function previsao(q) {
    const all = previstos().filter(p => p.previsto >= new Date(2026, 11, 1));
    const meses = [...new Set(all.map(p => mkey(p.previsto)))].sort().slice(0, 4);
    const foco = q.get('m');
    const recebe = {}; all.forEach(p => p.ps.forEach(x => { const k = mkey(x.data); recebe[k] = (recebe[k] || 0) + x.valor; }));
    const mesAtual = mkey(HOJE);
    const card = p => `<div class="kcard ${p.tipo === 'Contrato' ? 'kctr' : ''}"><div class="row"><b class="blue">${p.tipo === 'Contrato' ? p.id : 'Conf. ' + p.id}</b><span class="right sm">${brl(p.valor)}</span></div><div class="t">${esc(p.cliente)}</div><div class="s">${esc(p.desc)}</div>
      <div class="f"><span class="muted">previsto ${p.mesInteiro ? 'no mês' : fd(p.previsto)}</span><span class="chip">${CONDS[p.cond].nome}</span></div>
      <div class="aperf">${ic('calendar')} a performar: ${p.ps.map(x => `<b>${fd(x.data)}</b>${p.ps.length > 1 ? ` <span class="muted">${brl(x.valor)}</span>` : ''}`).join(' · ')}</div></div>`;
    const cols = meses.map(k => { const its = all.filter(p => mkey(p.previsto) === k); return `<div class="kcol ${foco === k ? 'kfoco' : ''}"><h3>${mlabel(k)} <span class="right muted">${its.length}</span></h3><div class="ksub">previsto ${brl(sum(its.map(p => p.valor)))} · recebe no mês ${brl(recebe[k] || 0)}</div>${its.map(card).join('')}</div>`; }).join('');
    const rows = all.sort((a, b) => a.previsto - b.previsto).map(p => `<tr><td>${p.tipo === 'Contrato' ? badge('Contrato', 'gray') : badge('Confirmado')} <b>${p.tipo === 'Contrato' ? p.id : p.id}</b></td><td>${esc(p.cliente)}<div class="sm">${esc(p.desc)}</div></td><td class="num">${brl(p.valor)}</td><td>${p.mesInteiro ? MESL[p.previsto.getMonth()] + '/' + p.previsto.getFullYear() : fd(p.previsto)}</td><td>${CONDS[p.cond].nome}</td><td>${p.ps.map(x => `<div><b>${fd(x.data)}</b> <span class="muted">${brl(x.valor)}</span></div>`).join('')}</td></tr>`);
    return head('Previsão', 'Os confirmados no mês em que estão previstos para faturar, e quando cada um vira dinheiro pela condição de pagamento do cliente.', `<a class="btn" href="#/comercial/kanban">${ic('kanban')} Voltar ao Kanban</a>`) +
      note('<b>Novo:</b> cada confirmado entra na coluna do mês da data prevista (cadastrada no Confirmado). A condição de pagamento do cliente é aplicada sobre essa data e dá a coluna <b>A performar</b>: a data efetiva em que o dinheiro entra. Os contratos (EZPAY, Transacional, Simulados…) entram no mês do contrato, contado a partir do fim do mês.') +
      kpis([kpi('Previsto em dezembro', brl(sum(all.filter(p => mkey(p.previsto) === mesAtual).map(p => p.valor))), 'confirmados + contratos'), kpi('Previsto nos próximos meses', brl(sum(all.filter(p => mkey(p.previsto) > mesAtual).map(p => p.valor))), `${all.length} lançamentos`, 'c-blue'), kpi('A performar em janeiro', brl(recebe['2027-01'] || 0), 'pagamentos que caem em janeiro', 'c-good'), kpi('A performar em fevereiro', brl(recebe['2027-02'] || 0), 'pagamentos que caem em fevereiro', 'c-good')]) +
      `<div class="kanban">${cols}</div>
      <div class="card" style="margin-top:16px"><h2>Lista da previsão</h2><p class="sub">Mesmos lançamentos do quadro, com a coluna A performar.</p>${table(['Origem', 'Cliente', { t: 'Valor', num: 1 }, 'Previsto', 'Condição de pagamento', `A performar ${tag('novo')}`], rows)}</div>`;
  }

  function contratos() {
    const setores = Object.keys(CONTRATOS); const s = S.setor; const lst = CONTRATOS[s] || [];
    const meses = Array.from({ length: 12 }, (_, i) => `${S.ano}-${String(i + 1).padStart(2, '0')}`);
    const fmt = v => v ? nf(v, 0) : '';
    return head('Contratos', 'Receita que não nasce de orçamento: cadastrada à mão por setor, cliente, mês e valor. Entra na Previsão no mês de cada valor.', '<button class="btn primary" data-act="novo-cli">+ Cliente no setor</button>') +
      note('<b>Novo:</b> as entradas de digital e plana vêm dos orçamentos (calculadoras do LogHub). O que é contrato entra aqui: primeiro o setor, depois o cliente e os valores de cada mês.') +
      `<div class="toolbar"><div class="tabs" style="margin:0">${setores.map(x => `<a class="${x === s ? 'on' : ''}" data-act="setor" data-s="${x}">${x}</a>`).join('')}<a data-act="novo-setor">+ Setor</a></div><div class="seg right"><button data-act="ano" data-a="2026" class="${S.ano === 2026 ? 'on' : ''}">2026</button><button data-act="ano" data-a="2027" class="${S.ano === 2027 ? 'on' : ''}">2027</button></div></div>
      <div class="card" style="padding:0"><div class="tbl-wrap" style="border:0"><table class="ctr"><thead><tr><th>Cliente</th><th>Condição</th>${meses.map(k => `<th class="num">${MES[+k.slice(5) - 1]}</th>`).join('')}<th class="num">Total</th></tr></thead><tbody>
        ${lst.map((c, i) => `<tr><td><b>${esc(c.cliente)}</b></td><td class="sm">${CONDS[cli(c.cliente).cond].nome}</td>${meses.map(k => `<td><input class="input num cell" data-ci="${i}" data-k="${k}" value="${fmt(c.meses[k])}" placeholder="—"></td>`).join('')}<td class="num"><b>${nf(sum(meses.map(k => c.meses[k] || 0)), 0)}</b></td></tr>`).join('')}
        <tr class="tot"><td><b>Total ${s}</b></td><td></td>${meses.map(k => `<td class="num">${fmt(sum(lst.map(c => c.meses[k] || 0)))}</td>`).join('')}<td class="num"><b>${nf(sum(lst.flatMap(c => meses.map(k => c.meses[k] || 0))), 0)}</b></td></tr></tbody></table></div></div>
      <p class="muted">Valores em R$. Digite no mês e saia do campo para gravar. A condição de pagamento vem do cadastro do cliente.</p>`;
  }

  function clientes() {
    return head('Lista de clientes', 'Clientes cadastrados no Metrics, com busca por nome, código ou CNPJ/CPF.') +
      note('<b>Muda:</b> cada cliente ganha a <b>condição de pagamento</b>. Ela define quando o faturado vira Pago ou A receber no Kanban, e a data A performar na Previsão.') +
      `<div class="card"><div class="toolbar"><div class="input grow search">${ic('search')}<span>Buscar</span></div></div>${table(['Código', 'Nome', 'CNPJ/CPF', `Condição de pagamento ${tag('novo')}`, 'Situação'], CLIENTES.map((c, i) => `<tr><td>${c.cod}</td><td>${esc(c.nome)}</td><td>${c.cnpj}</td><td><select class="input" data-cond="${i}">${Object.entries(CONDS).map(([k, v]) => `<option value="${k}" ${k === c.cond ? 'selected' : ''}>${v.nome}</option>`).join('')}</select></td><td>${badge('Ativo', 'good')}</td></tr>`))}</div>`;
  }

  const stub = t => head(t, '') + '<div class="stub">Tela do LogHub de hoje, sem mudança nesta etapa.</div>';

  // ---------- roteador ----------
  function render() {
    const raw = location.hash.replace(/^#/, '') || '/';
    const [path, qs] = raw.split('?'); const q = new URLSearchParams(qs || '');
    const [mod, page] = path.split('/').filter(Boolean);
    const app = $('#app');
    if (!mod) { app.innerHTML = home() + protoBar(); return; }
    if (!MODS[mod]) { location.hash = '#/'; return; }
    const R = { comercial: { orcamentos, executivos, confirmados, kanban, previsao, contratos, clientes } };
    const fn = (R[mod] || {})[page];
    const item = MODS[mod].nav.find(n => Array.isArray(n) && n[0] === page);
    app.innerHTML = layout(mod, page, fn ? fn(q) : stub(item ? item[1] : 'LogHub')) + protoBar();
    window.scrollTo(0, 0);
  }
  const protoBar = () => `<div class="proto-bar"><span>Protótipo · LogHub de hoje + etapa 1 · dados de exemplo</span><button data-act="toggle-new">${document.body.classList.contains('hide-new') ? 'Mostrar' : 'Ocultar'} marcas</button></div>`;
  try { if (localStorage.getItem('hideNew') === '1') document.body.classList.add('hide-new'); } catch (e) {}

  // ---------- eventos ----------
  document.addEventListener('click', e => {
    const t = e.target;
    const close = t.closest('[data-close]'); if (close && (close.dataset.close !== 'bg' || t === close)) { closeModal(); return; }
    const act = t.closest('[data-act]');
    if (act) {
      const a = act.dataset.act;
      if (a === 'modmenu') { if (t.closest('.mod-menu a')) return; S.modMenu = !S.modMenu; render(); return; }
      if (a === 'toggle-new') { document.body.classList.toggle('hide-new'); try { localStorage.setItem('hideNew', document.body.classList.contains('hide-new') ? '1' : '0'); } catch (err) {} render(); return; }
      if (a === 'setor') { S.setor = act.dataset.s; render(); return; }
      if (a === 'ano') { S.ano = +act.dataset.a; render(); return; }
      if (a === 'novo-setor') { modal(`<h3>Novo setor</h3><div class="field"><label>Nome do setor</label><input class="input" id="ns" placeholder="ex.: Embalagens"></div><div class="foot"><button class="btn" data-close="x">Cancelar</button><button class="btn primary" data-act="ns-ok">Criar</button></div>`); return; }
      if (a === 'ns-ok') { const v = $('#ns').value.trim(); if (v && !CONTRATOS[v]) { CONTRATOS[v] = []; S.setor = v; } closeModal(); render(); return; }
      if (a === 'novo-cli') { const usados = (CONTRATOS[S.setor] || []).map(c => c.cliente); modal(`<h3>Cliente no setor ${esc(S.setor)}</h3><div class="field"><label>Cliente</label><select class="input" id="nc">${CLIENTES.filter(c => !usados.includes(c.nome)).map(c => `<option>${esc(c.nome)}</option>`).join('')}</select></div><p class="muted">A condição de pagamento vem do cadastro do cliente.</p><div class="foot"><button class="btn" data-close="x">Cancelar</button><button class="btn primary" data-act="nc-ok">Adicionar</button></div>`); return; }
      if (a === 'nc-ok') { CONTRATOS[S.setor].push({ cliente: $('#nc').value, meses: {} }); closeModal(); render(); return; }
    }
    const row = t.closest('tr[data-href]'); if (row && !t.closest('a,button,input,select')) { location.hash = row.dataset.href; }
  });
  document.addEventListener('change', e => {
    const t = e.target;
    if (t.matches('input.cell')) { const c = CONTRATOS[S.setor][+t.dataset.ci]; const v = Number(t.value.replace(/\./g, '').replace(',', '.')); if (v) c.meses[t.dataset.k] = v; else delete c.meses[t.dataset.k]; toast('Gravado'); render(); }
    if (t.matches('[data-cond]')) { CLIENTES[+t.dataset.cond].cond = t.value; toast('Condição de pagamento gravada'); }
    if (t.matches('[data-prev]')) { const n = NEG.find(x => x.conf === +t.dataset.prev); if (/^\d{2}\/\d{2}\/\d{4}$/.test(t.value)) { n.previsto = t.value; toast('Data prevista gravada'); } }
  });
  window.addEventListener('hashchange', () => { S.modMenu = false; render(); });
  render();
})();
