/* Protótipo navegável: o Integrador dentro do LogHub.
   Telas do Integrador entram como estão; o que o LogHub já faz usa a tela dele;
   telas novas só para alimentar o que o LogHub não recebe sozinho.
   SPA sem dependências: rotas por hash (#/modulo/pagina). */
(function () {
  const D = window.D;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const nf = (n, d = 0) => n.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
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

  // ---------- grandes contas: chapéu configurável ----------
  // Módulos que se ligam por conta. 'tela' = página do menu que o módulo abre.
  const MODULOS = {
    ciclos: { nome: 'Ciclos de produção', tela: 'previsao' },
    chamados: { nome: 'Chamados', tela: 'emails' },
    preco: { nome: 'Preço do cliente', tela: 'validacoes' },
    portal: { nome: 'Portal de cotação', tela: null },
    lote: { nome: 'Cotação em lote', tela: null },
    pcp: { nome: 'PCP do cliente', tela: 'previsao' },
    expedicao: { nome: 'Expedição do cliente', tela: 'expedicao' },
    papel: { nome: 'Papel do cliente', tela: 'triangulacao' },
  };
  const CONTAS0 = [
    { id: 'arco', nome: 'Arco', grupo: 'ARCO (todas as empresas)', exec: 'Marcos Bolina', chapeu: true, mods: ['ciclos', 'chamados', 'preco', 'pcp', 'expedicao', 'papel'], empresas: 9 },
    { id: 'somos', nome: 'Somos', grupo: 'SOMOS / SARAIVA / ÁTICA', exec: 'Marcos Bolina', chapeu: true, mods: ['preco', 'portal'], empresas: 6 },
    { id: 'moderna', nome: 'Moderna', grupo: 'MODERNA / SANTILLANA / SM', exec: 'Valter', chapeu: true, mods: ['lote', 'papel'], empresas: 4 },
    { id: 'ftd', nome: 'FTD', grupo: 'FTD EDUCAÇÃO', exec: '—', chapeu: false, mods: [], empresas: 3 },
    { id: 'panini', nome: 'Panini', grupo: 'PANINI BRASIL', exec: '—', chapeu: false, mods: [], empresas: 1 },
    { id: 'toyota', nome: 'Toyota', grupo: 'TOYOTA DO BRASIL', exec: '—', chapeu: false, mods: [], empresas: 2 },
    { id: 'positivo', nome: 'Positivo', grupo: 'EDITORA POSITIVO', exec: '—', chapeu: false, mods: [], empresas: 2 },
  ];
  const S = { modMenu: false, emails: {}, contas: CONTAS0 };
  try { const c = JSON.parse(localStorage.getItem('gcContas') || 'null'); if (Array.isArray(c) && c.length) S.contas = c; } catch (e) {}
  const saveContas = () => { try { localStorage.setItem('gcContas', JSON.stringify(S.contas)); } catch (e) {} };
  const gc = () => S.contas.filter(c => c.chapeu);
  const contaCfg = id => S.contas.find(c => c.id === id);
  const comModulo = m => gc().filter(c => c.mods.includes(m));
  // números de uma conta: os de exemplo, ou gerados para uma conta que acabou de ganhar o chapéu
  function contaData(id) {
    if (D.contas[id]) return D.contas[id];
    const cfg = contaCfg(id) || { nome: id, exec: '—' };
    const k = { ftd: 0.32, panini: 0.08, toyota: 0.05, positivo: 0.21 }[id] || 0.1;
    const base = D.contas.arco;
    const r = a => a.map((v, i) => Math.round(v * k * (0.8 + ((i * 7) % 5) / 10)));
    const out = D.contas[id] = { nome: cfg.nome, exec: cfg.exec, integrador: cfg.grupo, metaPct: 5, pagamento: '30/60',
      real: r(base.real), bp: r(base.bp), fc: r(base.fc), tec: null,
      peso: +(26.4 * k).toFixed(1), empresa: 262.77, ppag: 0.0451, ppagMedia: 0.0462,
      ganhos: { pct: 41.2, valor: `R$ ${nf(20 * k, 2)} mi`, qtd: Math.round(90 * k) + 4, ticket: 'R$ 96 mil' }, perdas: { pct: 58.8, valor: `R$ ${nf(28 * k, 2)} mi`, qtd: Math.round(130 * k) + 6, ticket: 'R$ 88 mil' },
      motivos: [['Preço', 3, 61.0], ['Prazo de entrega', 1.2, 24.4], ['Projeto descontinuado', 0.72, 14.6]],
      confirmado: [['Dezembro 2026', `R$ ${nf(600 * k)} mil`, true], ['Janeiro 2027', `R$ ${nf(1700 * k)} mil`]],
      orcadoAno: `R$ ${nf(60 * k, 2)} mi`, orcadoQtd: Math.round(220 * k) + 10, orcadoMedio: 'R$ 92 mil', recebido: `R$ ${nf(55 * k, 2)} mi`, receber: `R$ ${nf(14 * k, 2)} mi`,
      receberMes: [['dez/26', `R$ ${nf(9 * k, 2)} mi`], ['jan/27', `R$ ${nf(4.7 * k, 2)} mi`]] };
    const t = sum(out.real) / 1000; out.tec = { Digital: +(t * 0.33).toFixed(2), Plana: +(t * 0.51).toFixed(2), Rotativa: +(t * 0.16).toFixed(2) };
    return out;
  }

  // ---------- módulos e menu ----------
  // tag: 'int' = tela trazida do Integrador; 'ent' = entrada nova; 'nov' = capacidade nova que o LogHub passa a ter
  const MODS = {
    'grandes-contas': { nome: 'Grandes contas', icon: 'target', tag: 'int', desc: 'Contas com o chapéu de grande conta: visão da conta, carteira, pedidos e os módulos ligados para cada uma.', nav: () => {
      const ops = [['validacoes', 'Validações', 'badge', 'preco'], ['previsao', 'Previsão', 'calendar', 'pcp'], ['expedicao', 'Expedição', 'truck', 'expedicao'], ['triangulacao', 'Triangulação', 'layers', 'papel'], ['emails', 'E-mails', 'inbox', 'chamados']]
        .filter(o => comModulo(o[3]).length || (o[3] === 'pcp' && comModulo('ciclos').length));
      return ['g:Visão', ['carteira', 'Carteira', 'chart', 'int'], ...gc().map(c => [`conta/${c.id}`, c.nome, 'brief']),
        'g:Comum a todas', ['pedidos', 'Pedidos', 'cart', 'int'], ['financeiro', 'Financeiro', 'file', 'int'],
        ...(ops.length ? ['g:Módulos ligados', ...ops.map(o => [o[0], o[1], o[2], 'int'])] : []),
        'g:Cadastro', ['cadastro', 'Contas e chapéu', 'building', 'ent'], ['entradas', 'Entradas', 'upload', 'ent']];
    } },
    sop: { nome: 'S&OP', icon: 'trend', tag: 'int', desc: 'Forecast da semana, ano, pendências de faturar, demanda × capacidade e contratos.', nav: [
      ['semana', 'Semana', 'trend', 'int'], ['ano', 'Ano', 'calendar', 'int'], ['pendencias', 'Pendências', 'alert', 'int'], ['capacidade', 'Demanda × capacidade', 'printer', 'nov'], ['motor', 'Motor e fontes', 'swap', 'int'], 'sep', ['contratos', 'Contratos', 'file', 'int']] },
    conselho: { nome: 'Conselho', icon: 'shield', tag: 'int', desc: 'Pacote do conselho: mês fechado e semana publicada, só leitura.', nav: [['pacote', 'Pacote do conselho', 'file', 'int'], ['fechamento', 'Fechamento do mês', 'check']] },
    comercial: { nome: 'Comercial', icon: 'brief', desc: 'Clientes, orçamentos e pedidos até a confirmação.', nav: [
      ['orcamentos', 'Orçamentos', 'file'], ['executivos', 'Executivos', 'clip'], ['confirmados', 'Confirmados', 'check'], ['kanban', 'Kanban', 'kanban'],
      ['indicadores', 'Indicadores', 'chart', 'int'], 'sep', ['clientes', 'Clientes', 'users']] },
    financeiro: { nome: 'Financeiro', icon: 'chart', desc: 'Faturamento, margens e assistente financeiro.', nav: [
      ['relatorio-de-faturamento', 'Relatório de faturamento', 'chart'], ['assistente', 'Assistente financeiro', 'chat']] },
    producao: { nome: 'Produção', icon: 'printer', desc: 'Programação e capacidade das impressoras.', nav: [['programacao-de-impressao', 'Programação de impressão', 'printer']] },
    admin: { nome: 'Administração', icon: 'shield', desc: 'Usuários, permissões, integrações, laminações, logística, papéis e calculadora digital.', nav: [
      ['usuarios', 'Usuários', 'users'], ['permissoes', 'Permissões', 'key'], ['integracoes', 'Integrações', 'plug'], ['laminacoes', 'Laminações', 'layers'],
      ['logistica', 'Logística', 'truck'], ['papeis', 'Papéis', 'file'], ['de-para', 'De/para da Nora', 'swap'], ['programacao-de-impressao', 'Importar programação de impressão', 'upload'],
      ['referencia-de-precos', 'Referência de preços', 'chart'], ['calculadora-digital', 'Calculadora digital', 'calc'], ['uso', 'Uso do sistema', 'trend', 'int']] },
    debug: { nome: 'Debug', icon: 'bug', desc: 'Ferramentas de diagnóstico para superadmin.', nav: [['cotacoes-nora', 'Cotações Nora', 'bug']] },
  };
  const navOf = k => typeof MODS[k].nav === 'function' ? MODS[k].nav() : MODS[k].nav;
  const TAGTXT = { int: 'Integrador', ent: 'entrada', nov: 'novo' };
  try { if (localStorage.getItem('hideNew') === '1') document.body.classList.add('hide-new'); } catch (e) {}

  // ---------- peças ----------
  const tag = t => t ? `<span class="tag-new tag-${t}">${TAGTXT[t]}</span>` : '';
  const origin = (txt, t = 'int') => `<div class="origin tag-${t}">${t === 'int' ? 'Do Integrador' : t === 'ent' ? 'Entrada nova no LogHub' : 'LogHub'} · ${txt}</div>`;
  const note = html => `<div class="new-note">${ic('alert')}<div>${html}</div></div>`;
  const badge = (s, cls) => {
    const m = { 'Conosco': '', 'Com o cliente': 'warn', 'Ganho': 'good', 'Perdido': 'bad', 'OC emitida': '', 'Faturado': 'good', 'Faturada': 'good', 'A faturar': '', 'Em parte': 'warn',
      'Aguardando coleta': 'gray', 'Em trânsito': '', 'Entregue': 'good', 'Aplicada': 'good', 'Esperando confirmação': 'warn', 'Aberto': '', 'Lida': 'gray', 'Conferida': 'good' };
    return `<span class="badge ${cls ?? m[s] ?? ''}">${esc(s)}</span>`;
  };
  const chip = id => `<span class="chip ${id}">${contaData(id).nome}</span>`;
  const head = (title, sub, actions = '', pre = '') => `${pre}<div class="page-head"><div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div>${actions ? `<div class="actions">${actions}</div>` : ''}</div>`;
  const crumbs = arr => `<div class="crumbs">${arr.map(([t, h]) => h ? `<a href="${h}">${esc(t)}</a>` : `<span>${esc(t)}</span>`).join('')}</div>`;
  const table = (cols, rows, cls = '') => `<div class="tbl-wrap ${cls}"><table><thead><tr>${cols.map(c => `<th class="${c.num ? 'num' : ''}">${c.t ?? c}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
  const kpi = (k, v, d = '', color = '') => `<div class="stat"><div class="k2">${k}</div><div class="v ${color}">${v}</div><div class="d">${d}</div></div>`;
  const kpis = (arr, n) => `<div class="grid" style="grid-template-columns:repeat(${n || arr.length},minmax(0,1fr));margin-bottom:16px">${arr.join('')}</div>`;
  const filt = arr => `<div class="toolbar">${arr.map(x => x.startsWith('?') ? `<div class="input grow search">${ic('search')}<span>${x.slice(1)}</span></div>` : `<button class="btn">${x} ▾</button>`).join('')}</div>`;
  const segm = (items, on) => `<div class="seg">${items.map(i => `<button class="${i === on ? 'on' : ''}">${i}</button>`).join('')}</div>`;
  function toast(msg) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2600); }
  function modal(html) { $('#modal-root').innerHTML = `<div class="modal-bg" data-close="bg"><div class="modal">${html}</div></div>`; }
  function closeModal() { $('#modal-root').innerHTML = ''; }

  // ---------- gráficos (SVG) ----------
  function donut(items, center, sub) {
    const cols = ['#1d6fb8', '#44505f', '#5aa6e6', '#e0a43a', '#2e9e5b', '#9b6bd3', '#c0392b'];
    const tot = sum(items.map(i => i[1])); let a = -Math.PI / 2; const r = 62, R = 90, cx = 95, cy = 95;
    const arcs = items.map((it, i) => { const a2 = a + it[1] / tot * Math.PI * 2; const big = a2 - a > Math.PI ? 1 : 0;
      const p = `M${cx + R * Math.cos(a)} ${cy + R * Math.sin(a)}A${R} ${R} 0 ${big} 1 ${cx + R * Math.cos(a2)} ${cy + R * Math.sin(a2)}L${cx + r * Math.cos(a2)} ${cy + r * Math.sin(a2)}A${r} ${r} 0 ${big} 0 ${cx + r * Math.cos(a)} ${cy + r * Math.sin(a)}Z`; a = a2; return `<path d="${p}" fill="${cols[i]}"/>`; }).join('');
    const leg = items.map((it, i) => `<tr><td><i class="dot" style="background:${cols[i]}"></i>${it[0]}</td><td class="num">R$ ${nf(it[1], 2)}</td><td class="num muted">${nf(it[2], 1)}%</td></tr>`).join('');
    return `<div class="donut"><svg viewBox="0 0 190 190" width="180" height="180">${arcs}<text x="95" y="96" text-anchor="middle" font-size="18" font-weight="700" fill="#111">${center}</text><text x="95" y="114" text-anchor="middle" font-size="9.5" fill="#777" letter-spacing=".05em">${sub}</text></svg><table class="leg">${leg}</table></div>`;
  }
  function barLine(c, curIdx = 11) {
    const W = 1000, H = 260, L = 46, B = 30, T = 16, n = 12, bw = (W - L) / n;
    const meta = c.bp.map(v => v * (1 + c.metaPct / 100));
    const max = Math.ceil(Math.max(...c.real, ...meta, ...c.fc) / 5000) * 5000 || 5000;
    const y = v => T + (H - T - B) * (1 - v / max);
    const ticks = Array.from({ length: max / 5000 + 1 }, (_, i) => i * 5000);
    const grid = ticks.map(v => `<line x1="${L}" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="#eee"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end" font-size="11" fill="#888">${nf(v)}</text>`).join('');
    const bars = c.real.map((v, i) => { const x = L + i * bw + bw * 0.15, w = bw * 0.7; const fcExtra = i === curIdx ? Math.max(0, c.fc[i] - v) : 0;
      return `${i === curIdx ? `<rect x="${L + i * bw}" y="${T}" width="${bw}" height="${H - T - B}" fill="#e8f1fa"/>` : ''}<rect x="${x}" y="${y(v)}" width="${w}" height="${y(0) - y(v)}" fill="#13304f" rx="2"/>${fcExtra ? `<rect x="${x}" y="${y(v + fcExtra)}" width="${w}" height="${y(v) - y(v + fcExtra)}" fill="#7fb3e0"/>` : ''}<text x="${x + w / 2}" y="${y(v + fcExtra) - 5}" text-anchor="middle" font-size="11" font-weight="600" fill="#13304f">${nf(v + fcExtra)}</text><text x="${x + w / 2}" y="${H - 10}" text-anchor="middle" font-size="11.5" fill="#666" font-weight="${i === curIdx ? 700 : 400}">${D.meses[i]}</text>`; }).join('');
    const line = (arr, dash) => `<polyline fill="none" stroke="#2f7fc8" stroke-width="2" ${dash ? 'stroke-dasharray="5 4" stroke="#8aa"' : ''} points="${arr.map((v, i) => `${L + i * bw + bw / 2},${y(v)}`).join(' ')}"/>`;
    return `<div class="legend"><span><i style="background:#13304f"></i>Realizado</span><span><i style="background:#7fb3e0"></i>Forecast a faturar</span><span><i style="background:#2f7fc8;height:3px"></i>BP</span><span><i style="background:#8aa;height:3px"></i>Meta</span><span class="muted">R$ mil</span></div>
      <svg viewBox="0 0 ${W} ${H}" class="chart">${grid}${bars}${line(c.bp)}${line(meta, 1)}</svg>`;
  }
  function bars(vals) {
    const W = 1000, H = 190, B = 24, T = 18, n = vals.length, bw = W / n, max = Math.max(...vals) || 1;
    return `<svg viewBox="0 0 ${W} ${H}" class="chart">${vals.map((v, i) => { const h = (H - T - B) * v / max, x = i * bw + bw * 0.18, w = bw * 0.64;
      return `<rect x="${x}" y="${H - B - h}" width="${w}" height="${h}" fill="#13304f" rx="2"/><text x="${x + w / 2}" y="${H - B - h - 5}" text-anchor="middle" font-size="11" font-weight="600" fill="#13304f">${nf(v)}</text><text x="${x + w / 2}" y="${H - 7}" text-anchor="middle" font-size="11.5" fill="#666">${D.meses[i]}</text>`; }).join('')}<line x1="0" x2="${W}" y1="${H - B}" y2="${H - B}" stroke="#ddd"/></svg>`;
  }

  // ---------- layout ----------
  function layout(modKey, pageKey, body) {
    const m = MODS[modKey];
    const nav = navOf(modKey).map(n => n === 'sep' ? '<div class="sep"></div>' : typeof n === 'string' ? `<div class="group">${n.slice(2)}</div>` :
      `<a href="#/${modKey}/${n[0]}" class="${n[0] === pageKey ? 'active' : ''}">${ic(n[2])}<span>${n[1]}</span>${tag(n[3])}</a>`).join('');
    const menu = S.modMenu ? `<div class="mod-menu">${Object.entries(MODS).map(([k, v]) => `<a href="#/${k}/${firstPage(k)}">${ic(v.icon)}<span>${v.nome}</span>${tag(v.tag)}</a>`).join('')}<div style="height:1px;background:var(--border);margin:6px 4px"></div><a href="#/">${ic('home')}<span>Todos os módulos</span></a></div>` : '';
    return `<div class="shell"><aside class="sidebar">
      <div class="mod-switch" data-act="modmenu"><div class="logo">LH</div><div><div class="t1">${m.nome}</div><div class="t2">LogHub · Log&amp;Print</div></div><svg viewBox="0 0 24 24" class="ico chev">${P.chev}</svg>${menu}</div>
      <nav class="nav">${nav}</nav><div class="user">${ic('user')}<span>${D.usuario}</span></div>
    </aside><main class="main">${body}</main></div>`;
  }
  const firstPage = k => navOf(k).find(n => Array.isArray(n))[0];

  // ================= HOME =================
  const MAPA = [
    ['Grandes contas', 'Key Accounts › Carteira e painel de Key Account', 'Grandes contas › Carteira e uma visão por conta', 'Qualquer conta ganha o chapéu pelo cadastro; margem, recebido e forecast vêm dos dados do LogHub.', '#/grandes-contas/carteira'],
    ['Grandes contas', 'Key Accounts › Pedidos e Financeiro', 'Grandes contas › Pedidos e Financeiro', 'Comum a toda grande conta; notas e títulos do Datasul.', '#/grandes-contas/pedidos'],
    ['Grandes contas', 'Validações, Previsão, Expedição, Triangulação, E-mails', 'Módulos ligados por conta', 'Aparecem só para as contas que têm o módulo (hoje a Arco).', '#/grandes-contas/cadastro'],
    ['S&OP', 'Comercial › Forecast', 'S&OP › Semana, Ano, Pendências, Motor e fontes', 'O motor já está no LogHub; troca as fontes por dados nativos e um dono por número.', '#/sop/semana'],
    ['S&OP', '(não existia)', 'S&OP › Demanda × capacidade', 'Cruza o forecast por tecnologia com a capacidade livre de cada impressora.', '#/sop/capacidade'],
    ['S&OP', 'Comercial › Contratos', 'S&OP › Contratos', 'O contrato é o dono do forecast de Transacional e EZPAY.', '#/sop/contratos'],
    ['Conselho', 'Comercial › Números para sócios e Slide da CG', 'Conselho › Pacote do conselho', 'Só mês fechado e semana publicada, com perfil de leitura.', '#/conselho/pacote'],
    ['LogHub já faz', 'Orçamentos › Cotações, Propostas, Nova proposta, Simular preço', 'Comercial › Orçamentos e Kanban', 'A proposta nasce no LogHub.', '#/comercial/kanban'],
    ['LogHub já faz', 'Orçamentos › Logística, Operação PCP, Administração; Rentabilidade', 'Administração, Produção e Relatório de faturamento', 'Telas que o LogHub já tem.', '#/financeiro/relatorio-de-faturamento'],
  ];
  const SAI = ['XMLs de NF-e, CC-e e cancelamentos pelo Gmail', 'Importar o Painel de Orçamentos', 'Ler o e-mail do grupo para abrir cotação', 'Sincronização da calculadora', 'Margem, forecast quente/morno e contrato × avulso lançados à mão', 'Lista de CNPJs fixa no código para Arco, Somos e Moderna'];
  function home() {
    const mods = Object.entries(MODS).map(([k, v]) => `<a class="mod" href="#/${k}/${firstPage(k)}"><div class="ic">${ic(v.icon)}</div><div><div class="t">${v.nome}</div><div class="d">${v.desc}</div></div>${tag(v.tag)}</a>`).join('');
    return `<div class="shell"><aside class="sidebar"><div class="mod-switch"><div class="logo">LH</div><div><div class="t1">LogHub</div><div class="t2">Log&amp;Print</div></div></div>
      <nav class="nav"><div class="group">Módulos</div>${Object.entries(MODS).map(([k, v]) => `<a href="#/${k}/${firstPage(k)}">${ic(v.icon)}<span>${v.nome}</span>${tag(v.tag)}</a>`).join('')}</nav>
      <div class="user">${ic('user')}<span>${D.usuario}</span></div></aside>
      <main class="main">${head('Módulos', 'Escolha a área do LogHub que você quer abrir.')}
      <div class="mods" style="margin-bottom:28px">${mods}</div>
      <div class="card"><h2>O Integrador dentro do LogHub</h2><p class="sub">Três produtos sobre a mesma base: Grandes contas (ao vivo), S&amp;OP (semana publicada) e Conselho (mês fechado). Clique para abrir.</p>
      ${table(['Produto', 'No Integrador', 'No LogHub', 'O que muda'], MAPA.map(r => `<tr class="click" data-href="${r[4]}"><td><span class="badge ${r[0] === 'LogHub já faz' ? 'good' : ''}">${r[0]}</span></td><td>${r[1]}</td><td><b>${r[2]}</b></td><td class="sm" style="color:#444">${r[3]}</td></tr>`))}
      <div class="sect-title">Deixa de existir</div><div class="row">${SAI.map(x => `<span class="chip">${x}</span>`).join('')}</div></div>
      <p class="muted">Protótipo com dados de exemplo. Grandes contas: Arco, Somos e Moderna têm o chapéu; dê o chapéu a outra conta em <a href="#/grandes-contas/cadastro">Grandes contas › Contas e chapéu</a>.</p></main></div>`;
  }

  // ================= GRANDES CONTAS =================
  const MG1 = { arco: [18.4, 9.6], somos: [22.1, 12.3], moderna: [21.2, 11.0] };
  const modChips = cfg => cfg.mods.length ? cfg.mods.map(m => `<span class="chip">${MODULOS[m].nome}</span>`).join(' ') : '<span class="muted">só a camada comum</span>';
  function bars2(a, b) {
    const W = 1000, H = 190, B = 24, T = 18, n = a.length, bw = W / n, max = Math.max(...a.map((v, i) => v + b[i])) || 1;
    return `<svg viewBox="0 0 ${W} ${H}" class="chart">${a.map((v, i) => { const h1 = (H - T - B) * v / max, h2 = (H - T - B) * b[i] / max, x = i * bw + bw * 0.18, w = bw * 0.64;
      return `<rect x="${x}" y="${H - B - h1}" width="${w}" height="${h1}" fill="#13304f"/><rect x="${x}" y="${H - B - h1 - h2}" width="${w}" height="${h2}" fill="#7fb3e0"/><text x="${x + w / 2}" y="${H - B - h1 - h2 - 5}" text-anchor="middle" font-size="11" font-weight="600" fill="#13304f">${nf(v + b[i])}</text><text x="${x + w / 2}" y="${H - 7}" text-anchor="middle" font-size="11.5" fill="#666">${D.meses[i]}</text>`; }).join('')}<line x1="0" x2="${W}" y1="${H - B}" y2="${H - B}" stroke="#ddd"/></svg>`;
  }
  function contaView(id, q) {
    const cfg = contaCfg(id); if (!cfg || !cfg.chapeu) return head('Conta sem chapéu', 'Esta conta não é grande conta.', '<a class="btn primary" href="#/grandes-contas/cadastro">Dar o chapéu</a>');
    const c = contaData(id); const ano = q.get('ano') || '2026';
    const realAno = sum(c.real) / 1000, bpAte = sum(c.bp) / 1000, metaAte = bpAte * (1 + c.metaPct / 100);
    const [mc, lb] = MG1[id] || [19.5, 10.1];
    const cur = 11, mesBp = c.bp[cur], fat = c.real[cur], conf = c.fc[cur] - c.real[cur], quente = Math.round(mesBp * 0.12), morno = Math.round(mesBp * 0.08);
    const tecMax = Math.max(...Object.values(c.tec)) || 1; const tecTot = sum(Object.values(c.tec));
    const anos = ['2025', '2026', '2027'].map(a => `<a class="${a === ano ? 'on' : ''}" href="#/grandes-contas/conta/${id}?ano=${a}">${a}</a>`).join('');
    const motivoCols = ['#c0392b', '#e07b67', '#e0a43a', '#9aa3ad', '#7fb3e0'];
    const contrato = cfg.mods.includes('ciclos') ? c.real.map(v => Math.round(v * 0.72)) : c.real.map(() => 0);
    const avulso = c.real.map((v, i) => v - contrato[i]);
    const src = t => `<span class="src">${t}</span>`;
    return head(c.nome, `Grande conta · executivo ${cfg.exec} · ${cfg.grupo} · ${ano}`, `<div class="tabs" style="margin:0">${anos}</div>`, origin('painel de Key Account (visão da conta)')) +
      `<div class="row" style="margin:-6px 0 14px"><span class="muted">Módulos ligados:</span> ${modChips(cfg)} <a class="right" href="#/grandes-contas/cadastro">editar</a></div>` +
      kpis([kpi('Realizado', `R$ ${nf(realAno, 2)} mi`, `${ano} ${src('Datasul')}`), kpi('% do BP', `${nf(realAno / bpAte * 100, 1)}% <span class="okdot"></span>`, `BP até agora R$ ${nf(bpAte, 2)} mi`), kpi('% da meta', `${nf(realAno / metaAte * 100, 1)}% <span class="okdot"></span>`, `meta = BP + ${c.metaPct}%`), kpi('MC', `${nf(mc, 1)}%`, `até out/2026 ${src('MG1')}`), kpi('LB', `${nf(lb, 1)}%`, `sem ociosidade ${src('MG1')}`)]) +
      `<div class="grid g3"><div class="card"><h2>Margem de contribuição por mês ${src('MG1')}</h2>${bars(c.real.slice(0, 10).map(v => Math.round(v * mc / 100)).concat([0, 0]))}<p class="sub">R$ mil · novembro e dezembro entram quando a MG1 fechar o mês.</p></div>
        <div class="card"><h2>Peso da conta no faturamento</h2><div class="pbar"><i style="width:${Math.max(c.peso, 4)}%">${nf(c.peso, 1)}%</i></div>
          <div class="row" style="justify-content:space-between"><span><i class="dot" style="background:#13304f"></i><b>${c.nome}</b></span><span>R$ ${nf(realAno, 2)} mi <b style="font-size:20px">${nf(c.peso, 1)}%</b></span></div>
          <div class="row muted" style="justify-content:space-between"><span><i class="dot" style="background:#d8dde3"></i>Demais clientes</span><span>${nf(100 - c.peso, 1)}%</span></div>
          <div class="row" style="justify-content:space-between;border-top:1px solid var(--border);margin-top:10px;padding-top:8px"><span>Faturamento da empresa no período</span><b>R$ ${nf(c.empresa, 2)} mi</b></div></div>
        <div class="card"><h2>Preço médio por página ${src('orçamentos ganhos')}</h2><div class="row" style="justify-content:space-between;margin-top:10px"><b>${c.nome}</b><b>R$ ${nf(c.ppag, 4)}</b></div><div class="bar"><i style="width:${c.ppag / 0.07 * 100}%;background:#13304f"></i></div>
          <div class="row muted" style="justify-content:space-between;margin-top:8px"><span>Média da empresa (sem Somos)</span><span>R$ ${nf(c.ppagMedia, 4)}</span></div><div class="bar"><i style="width:${c.ppagMedia / 0.07 * 100}%;background:#c9d1da"></i></div>
          <p style="margin:10px 0 0;font-size:13px"><b class="${c.ppag < c.ppagMedia ? 'delta-down' : 'delta-up'}">${c.ppag < c.ppagMedia ? '' : '+'}${nf((c.ppag / c.ppagMedia - 1) * 100, 1)}%</b> ${c.ppag < c.ppagMedia ? 'abaixo' : 'acima'} da média da empresa</p></div></div>
      <h3 class="sec">Participação no cliente</h3>
      <div class="grid g2"><div class="card"><h2>Mercado, cliente e Log&amp;Print</h2><div class="row" style="gap:20px;align-items:center;margin-top:8px"><svg viewBox="0 0 150 150" width="150"><circle cx="75" cy="75" r="72" fill="#e6eef7" stroke="#c9d8ea"/><circle cx="75" cy="128" r="13" fill="#1d6fb8"/></svg>
          <div><div><span class="sq" style="background:#e6eef7"></span><b class="blue">TAM</b> Mercado de impressão educacional<br><b style="font-size:17px">R$ 2,0 bi</b> <span class="muted">estimativa anual</span></div><div style="margin-top:8px"><span class="sq" style="background:#9cc0e6"></span><b class="blue">SAM</b> Compras de impressão do cliente<br><span class="muted">— <a href="#/grandes-contas/cadastro?aba=mercado">cadastre o mercado da conta</a></span></div><div style="margin-top:8px"><span class="sq" style="background:#1d6fb8"></span><b class="blue">SOM</b> Log&amp;Print dentro do cliente<br><b style="font-size:20px">R$ ${nf(realAno, 2)} mi</b> <span class="muted">${nf(realAno / 2000 * 100, 1)}% do mercado</span></div></div></div></div>
        <div class="card"><h2>Participação por tecnologia</h2>${Object.entries(c.tec).map(([t, v]) => `<div style="margin-top:10px"><div class="row" style="justify-content:space-between"><b>${t}</b><b>R$ ${nf(v, 2)} mi</b></div><div class="bar"><i style="width:${v / tecMax * 100}%"></i></div></div>`).join('')}
          <div class="total-box"><span>Total no cliente <b class="blue">SOM</b></span><b>R$ ${nf(tecTot, 2)} mi</b></div></div></div>
      <h3 class="sec">Ganhos e perdas</h3>
      <div class="grid g2"><div class="card"><h2>Orçamentos decididos no ano ${src('orçamentos do LogHub')}</h2><div class="grid g2" style="margin-top:10px">${[['Ganhos', c.ganhos, '#1d6fb8'], ['Perdidos', c.perdas, '#c0392b']].map(([t, g, col]) => `<div class="wl" style="border-top-color:${col}"><div><span class="sq" style="background:${col}"></span>${t}</div><div class="big">${nf(g.pct, 1)}%</div><div class="rowk"><span>Valor</span><b>${g.valor}</b></div><div class="rowk"><span>Orçamentos</span><b>${g.qtd}</b></div><div class="rowk"><span>Ticket médio</span><b>${g.ticket}</b></div></div>`).join('')}</div></div>
        <div class="card"><h2>Motivos de perda</h2><div class="stack">${c.motivos.map((m, i) => `<i style="width:${m[2]}%;background:${motivoCols[i]}">${m[2] > 12 ? nf(m[2], 1) + '%' : ''}</i>`).join('')}</div>${c.motivos.map((m, i) => `<div class="rowk"><span><span class="sq" style="background:${motivoCols[i]}"></span>${m[0]}</span><span class="muted">${m[1] >= 1 ? 'R$ ' + nf(m[1], 2) + ' mi' : 'R$ ' + nf(m[1] * 1000) + ' mil'} &nbsp; ${nf(m[2], 1)}%</span></div>`).join('')}<p class="sub" style="margin-top:10px">A partir da migração o motivo é obrigatório ao marcar perdido; "sem motivo registrado" some dos próximos.</p></div></div>
      <h3 class="sec">Contrato × pedido avulso</h3>
      <div class="grid" style="grid-template-columns:2fr 1fr"><div class="card"><h2>Receita por mês: contrato e pedido avulso</h2><div class="legend"><span><i style="background:#13304f"></i>Contrato${cfg.mods.includes('ciclos') ? ' (ciclos)' : ''}</span><span><i style="background:#7fb3e0"></i>Avulso</span><span class="muted">R$ mil</span></div>${bars2(contrato, avulso)}</div>
        <div class="card"><h2>Origem da receita</h2><p class="sub">${cfg.mods.includes('ciclos') ? 'Contrato = pedidos dos ciclos de produção; avulso = chamados e cotações. Vem do módulo Ciclos, sem rateio à mão.' : 'Sem contrato nem ciclos ligados: toda a receita é pedido avulso. Ligue Ciclos ou cadastre um contrato em S&amp;OP › Contratos.'}</p></div></div>
      <h3 class="sec">Realizado × BP × meta por mês</h3>
      <div class="card"><h2>Realizado, BP e meta</h2>${barLine(c)}
        <div class="month-box"><div class="sub mt0"><b>Dezembro 2026</b> · mês atual</div><div class="kv" style="grid-template-columns:repeat(5,1fr)">
          <div><div class="k">BP do mês</div><div class="v">R$ ${nf(mesBp)} mil<small>meta R$ ${nf(mesBp * 1.05)} mil</small></div></div><div><div class="k">Já faturado</div><div class="v">R$ ${nf(fat)} mil</div></div><div><div class="k">+ Confirmado a faturar</div><div class="v">R$ ${nf(conf)} mil</div></div><div><div class="k">+ Forecast quente</div><div class="v">R$ ${nf(quente)} mil<small>morno R$ ${nf(morno)} mil · dos orçamentos em aberto</small></div></div><div><div class="k">Fechamento provável</div><div class="v">${mesBp ? nf((fat + conf + quente) / mesBp * 100, 1) + '%' : '—'}<small>do BP · R$ ${nf(fat + conf + quente)} mil</small></div></div></div>
          <p class="sub" style="margin:10px 0 0"><b>Forecast do mês:</b> vem da temperatura e do mês previsto nos orçamentos em aberto da conta, no próprio LogHub.</p></div>
        <details><summary class="blue" style="cursor:pointer;margin:12px 0 6px">Tabela mês a mês (R$ mil)</summary>${table(['Mês', { t: 'BP', num: 1 }, { t: 'Meta', num: 1 }, { t: 'Forecast', num: 1 }, { t: 'Realizado', num: 1 }, { t: '% BP', num: 1 }, { t: '% Meta', num: 1 }], c.real.map((v, i) => `<tr class="${i === cur ? 'cur-row' : ''}"><td><b>${D.mesesLongos[i]}${i === cur ? ' · atual' : ''}</b></td><td class="num">${nf(c.bp[i])}</td><td class="num">${nf(c.bp[i] * 1.05)}</td><td class="num">${nf(c.fc[i])}</td><td class="num">${nf(v)}</td><td class="num">${c.bp[i] ? nf(v / c.bp[i] * 100, 1) + '%' : '—'}</td><td class="num">${c.bp[i] ? nf(v / c.bp[i] / 1.05 * 100, 1) + '%' : '—'}</td></tr>`))}</details></div>
      <h3 class="sec">Do orçado ao recebido</h3>
      <div class="grid g3 flow"><div class="fcol" style="border-top-color:#9aa3ad"><div class="fh">ORÇADO</div><div class="fcard"><div class="k">Em aberto (quente + morno)</div><div class="v">R$ ${nf(quente + morno)} mil</div><div class="sm">dos orçamentos da conta no LogHub</div></div><div class="fcard muted-bg"><div class="k">Orçado em ${ano}</div><div class="v">${c.orcadoAno}</div><div class="sm">${c.orcadoQtd} orçamentos · médio ${c.orcadoMedio}</div></div></div>
        <div class="fcol" style="border-top-color:#1d6fb8"><div class="fh">CONFIRMADO <span class="badge gray">${c.confirmado.length}</span></div>${c.confirmado.map(x => `<div class="fcard ${x[2] ? 'hl' : ''}"><div class="k">${x[0]} ${x[2] ? '<span class="badge right">mês atual</span>' : ''}</div><div class="v">${x[1]}</div></div>`).join('')}</div>
        <div class="fcol" style="border-top-color:#2e9e5b"><div class="fh">FATURADO E RECEBIDO</div><div class="fcard"><div class="k">Faturado em ${ano}</div><div class="v">R$ ${nf(realAno, 2)} mi</div><div class="sm">notas do Datasul</div></div><div class="fcard" style="border-left:3px solid #2e9e5b"><div class="k">Recebido ${src('títulos do Datasul')}</div><div class="v">${c.recebido}</div></div><div class="fcard"><div class="k">A receber</div><div class="v">${c.receber}</div>${c.receberMes.map(r => `<div class="rowk"><span>${r[0]}</span><b class="blue">${r[1]}</b></div>`).join('')}</div></div></div>
      <p class="muted" style="margin-top:14px">Fontes: notas e títulos do Datasul, orçamentos do LogHub, MG1 do data lake. Lançado à mão: chapéu, executivo, BP, meta e mercado.</p>`;
  }

  function carteira() {
    const C = D.carteira; const list = gc();
    if (!list.length) return head('Carteira', 'Nenhuma conta com chapéu.', '<a class="btn primary" href="#/grandes-contas/cadastro">Dar o chapéu</a>');
    const known = { arco: 1, somos: 2, moderna: 3 };
    const cards = list.map(cfg => { const d = contaData(cfg.id); const real = sum(d.real) / 1000, bp = sum(d.bp) / 1000; const r = C.resumo.find(x => x.id === cfg.id);
      return `<div class="card acc acc-${cfg.id}"><h2><a href="#/grandes-contas/conta/${cfg.id}" style="text-decoration:none">${d.nome}</a></h2><div class="rowk"><span>Faturado no ano até dez/2026</span><b>R$ ${nf(real, 2)} mi <span class="badge ${real >= bp ? 'good' : 'warn'}">${nf(real / bp * 100, 1)}% do BP</span></b></div><div class="rowk"><span>BP anual 2026</span><b>R$ ${nf(bp, 2)} mi</b></div><div class="rowk"><span>Margem de contribuição</span><b>${nf((MG1[cfg.id] || [19.5])[0], 1)}%</b></div><div class="rowk"><span>Demandas · conversão</span><b>${r ? r.dem : `${d.ganhos.qtd + d.perdas.qtd} · ${nf(d.ganhos.pct, 1)}%`}</b></div></div>`; }).join('');
    const tot = a => sum(a.map(x => x[1]));
    const sBp = list.map(cfg => [contaData(cfg.id).nome, sum(contaData(cfg.id).bp) * 1000]); const sFat = list.map(cfg => [contaData(cfg.id).nome, sum(contaData(cfg.id).real) * 1000]);
    const pct = a => a.map(x => [x[0], x[1], x[1] / tot(a) * 100]);
    const col = (cfg, row) => known[cfg.id] ? row[known[cfg.id]] : ({ 0: contaData(cfg.id).ganhos.qtd + contaData(cfg.id).perdas.qtd, 1: contaData(cfg.id).orcadoAno, 2: contaData(cfg.id).ganhos.valor, 3: nf(contaData(cfg.id).ganhos.pct, 1) + '%' }[C.quadro.indexOf(row)] ?? '—');
    const hasCiclos = comModulo('ciclos');
    return head('Carteira', 'As grandes contas lado a lado. Chamados, cotações, propostas e a produção principal contam como demanda: o cliente pede preço ou prazo e vira ganho ou perdido.', '<a class="btn" href="#/grandes-contas/cadastro">Contas e chapéu</a>', origin('Key Accounts › Carteira')) +
      `<div class="toolbar"><button class="btn">Chegada ▾</button><button class="btn">${ic('calendar')} Período</button><button class="btn">Todas as tecnologias ▾</button>${list.map(c => `<span class="chip">${c.nome}</span>`).join('')}<span class="right muted">Etapa comum: <b class="blue">Conosco</b> · <b style="color:var(--warn)">Com o cliente</b> · <b style="color:var(--good)">Ganho</b> · <b style="color:var(--bad)">Perdido</b></span></div>
      <div class="grid" style="grid-template-columns:repeat(${Math.min(list.length, 4)},minmax(0,1fr));gap:16px;margin-bottom:16px">${cards}</div>
      <div class="grid g2"><div class="card"><h2>Share do BP 2026 — por conta</h2>${donut(pct(sBp), `R$ ${nf(tot(sBp) / 1e6, 1)} mi`, 'BP 2026')}</div><div class="card"><h2>Share do faturado 2026 (YTD) — por conta</h2>${donut(pct(sFat), `R$ ${nf(tot(sFat) / 1e6, 1)} mi`, 'YTD 2026')}</div></div>
      <div class="card"><h2>Quadro comparativo</h2><p class="sub">Cada linha é uma pergunta. As colunas são as contas com chapéu.</p>${table(['Indicador', ...list.map(c => c.nome)], C.quadro.map(r => `<tr><td>${r[0]}</td>${list.map(c => `<td>${col(c, r)}</td>`).join('')}</tr>`))}</div>
      ${hasCiclos.length ? `<div class="card"><h2>Produção principal: cada ciclo é uma demanda</h2><p class="sub">Para as contas com o módulo Ciclos (${hasCiclos.map(c => c.nome).join(', ')}). Pedido = o que vale hoje + o que foi cancelado.</p>${table(['Ciclo', 'Como nasceu', { t: 'Pedido', num: 1 }, { t: 'Vale hoje', num: 1 }, { t: 'Faturado', num: 1 }, { t: 'Perdido', num: 1 }], C.ciclos.map(r => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td class="num">${r[2]}</td><td class="num">${r[3]}</td><td class="num">${r[4]}</td><td class="num">${r[5]}</td></tr>`))}</div>` : ''}
      <div class="card"><div class="card-head"><div><h2>Todas as demandas</h2><p class="sub mt0">das contas com chapéu</p></div><div class="actions"><button class="btn">Exportar lista</button></div></div>${table(['Conta', 'Origem', 'Número', 'Assunto', 'Etapa', 'Chegada', { t: 'Valor', num: 1 }], C.demandas.filter(r => contaCfg(r[0]) && contaCfg(r[0]).chapeu).map(r => `<tr><td>${chip(r[0])}</td><td>${r[1]}</td><td><a class="id" href="#/comercial/orcamentos">${r[2]}</a></td><td>${r[3]}</td><td>${badge(r[4])}</td><td>${r[5]}</td><td class="num">${r[6]}</td></tr>`))}</div>`;
  }
  const modBanner = m => { const l = comModulo(m); return `<div class="row" style="margin:-6px 0 14px"><span class="badge gray">Módulo ${MODULOS[m].nome}</span><span class="muted">ligado para ${l.length ? l.map(c => c.nome).join(', ') : 'nenhuma conta'}</span></div>`; };

  function validacoes(q) {
    const aba = q.get('aba') || 'principal';
    const tg = `<div class="seg"><a class="${aba === 'principal' ? 'on' : ''}" href="#/grandes-contas/validacoes">Produção principal</a><a class="${aba === 'chamados' ? 'on' : ''}" href="#/grandes-contas/validacoes?aba=chamados">Chamados</a></div>`;
    const rows = aba === 'principal' ? D.validacoes.map(r => `<tr><td><b>${r[0]}</b><div class="sm">${r[1]}</div></td><td>${r[2]}</td><td class="num">${r[3]}</td><td>${badge(r[4])}</td><td>${r[5]}</td><td class="num">${r[6]}</td><td class="num">${r[7]}</td><td class="sm">${r[8]}</td><td>${r[9]}</td></tr>`) :
      [['Chamado 3222', 'SAS · avaliação', 'Direto', 'R$ 0,00', 'Aguardando preço', 'Orçamentos', '1d', '1/5', 'falta a calculadora', '—'], ['Chamado 3221', 'SPE · reentrada', 'Direto', 'R$ 100.000,00', 'Aguardando a Arco', 'Key Account', '2d', '2/5', 'lote enviado em 15/12', '—'], ['Chamado 3194', 'SAE · reentrada', 'Direto', 'R$ 200.993,70', 'OC emitida', 'Produção', '1d', '3/5', '—', '4500056605, 4500056606']]
        .map(r => `<tr><td><b>${r[0]}</b><div class="sm">${r[1]}</div></td><td>${r[2]}</td><td class="num">${r[3]}</td><td>${badge(r[4], r[4] === 'OC emitida' ? '' : 'warn')}</td><td>${r[5]}</td><td class="num">${r[6]}</td><td class="num">${r[7]}</td><td class="sm">${r[8]}</td><td>${r[9]}</td></tr>`);
    return head('Validações', 'Todos os ciclos · 160 lotes · R$ 33.408.488,14. O lote é a validação: marca + série na produção principal, o chamado inteiro no chamado.', `${tg}<button class="btn primary" data-act="lote">+ Novo lote</button>`, origin('Key Accounts › Validações')) +
      kpis([kpi('Aguardando a Arco', 'R$ 0,00', '0 lotes', 'c-warn'), kpi('Aguardando OC', 'R$ 0,00', '0 lotes · preço fechado, nenhum SKU em OC', 'c-warn'), kpi('Pedido emitido', 'R$ 7.502.664,18', '43 lotes · sem nota há até 142 dias', 'c-blue'), kpi('Faturado', 'R$ 25.905.823,96', '117 lotes com nota cobrindo o valor', 'c-good')]) +
      `<div class="toolbar"><button class="btn">Todos os ciclos ▾</button><button class="btn">Todos os status ▾</button><button class="btn">Direto e triangulação ▾</button><div class="input grow search">${ic('search')}<span>Marca, série, OC ou ID da Arco</span></div><span class="muted">160 de 160 lotes</span>${segm(['Lista', 'Por e-mail'], 'Lista')}<button class="btn">Exportar</button><button class="btn">Colunas</button></div>
      <div class="card" style="padding:0">${table(['Lote', 'Fluxo', { t: 'Valor', num: 1 }, 'Etapa', 'Responsável', { t: 'Parado', num: 1 }, { t: 'Marcos', num: 1 }, 'Pendência', 'OCs'], rows)}</div>`;
  }

  function pedidos(q) {
    const aba = q.get('aba') || 'ocs';
    const tg = `<div class="seg"><a class="${aba === 'ocs' ? 'on' : ''}" href="#/grandes-contas/pedidos">OCs</a><a class="${aba === 'sol' ? 'on' : ''}" href="#/grandes-contas/pedidos?aba=sol">Solicitações</a></div>`;
    const rows = D.pedidos.map(r => `<tr><td>›</td><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td><td>${r[4]}</td><td class="num">${r[5]}</td><td>${badge(r[6])}</td><td class="num">${r[7]}</td><td style="min-width:120px"><div class="bar" style="margin-top:0"><i style="width:${r[8]}%;background:${r[8] === 100 ? '#1e6b3a' : '#9cb7cf'}"></i></div><div class="sm">${r[8]}% faturado</div></td></tr>`);
    return head('Pedidos', 'OCs do cliente, linha a linha. O faturado vem das notas do Datasul, ligadas pela linha do pedido.', tg, origin('Key Accounts › Pedidos')) +
      note('Única mudança: o faturado deixa de vir dos XMLs lidos no Gmail e passa a vir do Datasul, com o pedido do cliente e a linha em cada item da nota. O PDF ou a planilha do pedido continua entrando por <a href="#/grandes-contas/entradas">Entradas</a>.') +
      kpis([kpi('Valor em OC', 'R$ 37.080.321,75', '122 OCs', 'c-blue'), kpi('Faturado', 'R$ 37.601.023,02', 'notas do Datasul ligadas às OCs', 'c-good'), kpi('A faturar', 'R$ 0,00', 'valor em OC menos o faturado'), kpi('OCs em aberto', '24', '3 sem nota · 21 em parte')]) +
      `<div class="toolbar"><button class="btn">Todas as situações ▾</button><button class="btn">Todos os CDs ▾</button><div class="input grow search">${ic('search')}<span>Número da OC ou código do SKU</span></div><button class="btn">Exportar</button><button class="btn">Colunas</button></div>
      <div class="card" style="padding:0">${table(['', 'OC', 'Emissão', 'Demanda', 'Marca', 'CD', { t: 'Linhas', num: 1 }, 'Situação', { t: 'Valor', num: 1 }, 'Faturamento'], rows)}</div>`;
  }

  function previsao() {
    return head('Previsão de faturamento', 'PCP V1 2027 — foto de 17/12/2026. Valor de cada linha do PCP = tiragem × preço vigente do SKU, menos o que já tem nota.', `<button class="btn primary" data-act="pcp">${ic('upload')} Importar PCP (CSV ou XLSX)</button>`, origin('Key Accounts › Previsão')) +
      `<div class="row" style="justify-content:space-between;align-items:flex-end"><div><h3 class="sec" style="margin:0">Previsto para dezembro de 2026</h3><p class="sub mt0">PCP (produção principal) + chamados formalizados com coleta no mês; e o que ainda pode entrar.</p></div><button class="btn">${ic('calendar')} dezembro de 2026</button></div>` +
      kpis([kpi('Previsto no mês', 'R$ 369.269,70', 'PCP + chamados formalizados, a faturar', 'c-blue'), kpi('PCP', 'R$ 0,00', 'R$ 0,00 do mês + R$ 0,00 vencido'), kpi('Chamados formalizados', 'R$ 369.269,70', '3 chamados com saldo no mês'), kpi('Pode entrar', 'R$ 0,00', '0 chamados pendentes de formalizar', 'c-warn'), kpi('Já faturado', 'R$ 372.106,50', 'PCP R$ 0,00 · chamados R$ 372.106,50', 'c-good')]) +
      `<div class="grid g2"><div class="card"><div class="card-head"><div><h2>Chamados formalizados no mês <span class="muted" style="font-weight:400;font-size:12px">saldo a faturar; coleta prevista vigente</span></h2></div><b class="right">R$ 369.269,70</b></div>${table(['Chamado', 'Coleta', { t: 'Valor', num: 1 }], [['3206', 'SAS · Digital', '18/12/2026', 'R$ 34.215,00'], ['3194', 'SAE · Reentrada · Digital', '21/12/2026', 'R$ 200.993,70'], ['3169', 'SPE · Reentrada · Digital', '23/12/2026', 'R$ 134.061,00']].map(r => `<tr><td><a class="blue" href="#/grandes-contas/validacoes?aba=chamados">${r[0]}</a> <span class="sm">${r[1]}</span></td><td>${r[2]}</td><td class="num">${r[3]}</td></tr>`))}</div>
        <div class="card"><div class="card-head"><h2>Pendentes de formalizar <span class="muted" style="font-weight:400;font-size:12px">podem entrar no mês</span></h2><b class="right">R$ 0,00</b></div><p class="sub">Nenhum chamado pendente com data neste mês.</p></div></div>
      <h3 class="sec">Produção principal (PCP)</h3><div class="toolbar"><button class="btn">V1 2027 ▾</button><button class="btn">Foto de 17/12/2026 ▾</button>${segm(['Final Real / re-plan', 'Baseline (AT)'], 'Final Real / re-plan')}</div>` +
      kpis([kpi('A faturar até o fim de dez', 'R$ 0,00', 'R$ 0,00 do mês + R$ 0,00 vencido', 'c-blue'), kpi('Vencido', 'R$ 0,00', 'data já passou e ainda não tem nota', 'c-bad'), kpi('Faturado', 'R$ 26.838.395,73', 'de R$ 27.304.666,29 no PCP (98%)', 'c-good'), kpi('Saldo do PCP', 'R$ 0,00', 'todas as linhas com data · R$ 466.270,55 baixado com NF')]);
  }

  function financeiroKA() {
    return head('Financeiro', 'Notas fiscais emitidas, lidas do Datasul, com o desconto de papel ARCO e a baixa de pagamento. Vencimento já considera carta de correção.', '<button class="btn">Exportar</button>', origin('Key Accounts › Financeiro')) +
      note('Mesma tela; muda a fonte: as notas vêm do Datasul em vez do XML. O desconto de papel ARCO continua calculado aqui, nota a nota.') +
      kpis([kpi('Faturado', 'R$ 60.125.565,37', '2470 notas'), kpi('Desconto de papel ARCO', 'R$ 9.893.602,68', '235 notas com desconto', 'c-warn'), kpi('Valor líquido', 'R$ 50.231.962,69', 'valor da NF − papel ARCO'), kpi('Recebido (baixado)', 'R$ 0,00', '0 notas baixadas', 'c-good'), kpi('Em aberto', 'R$ 50.231.962,69', '2470 notas · líquido a receber'), kpi('Vencido sem baixa', 'R$ 43.620.268,76', 'a vencer R$ 11.439.252,84', 'c-bad')]) +
      `<div class="toolbar"><button class="btn">${ic('calendar')} Emissão</button><button class="btn">${ic('calendar')} Vencimento</button><button class="btn">Todos os destinatários ▾</button><div class="input grow search">${ic('search')}<span>NF, pedido, OP, SKU, CNPJ ou razão social</span></div></div>
      <div class="toolbar"><button class="btn">Com desconto de papel</button>${segm(['Todas', 'Em aberto', 'Baixadas'], 'Todas')}<label class="btn"><input type="checkbox"> Só canceladas</label><button class="btn">Colunas</button><button class="btn">Indicadores</button></div>
      <div class="card" style="padding:0">${table(['NF', 'Pedido de venda', 'Emissão', 'Vencimento', 'Destinatário', 'Marca', { t: 'Valor da NF', num: 1 }, { t: 'Papel ARCO', num: 1 }, { t: 'Valor líquido', num: 1 }], D.notas.map(r => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td><td>Cia. Brasileira de Educação<div class="sm">${r[4]}</div></td><td>${r[5]}</td><td class="num">${r[6]}</td><td class="num" style="color:var(--warn)">${r[7]}</td><td class="num">${r[8]}</td></tr>`))}</div>`;
  }

  function expedicao() {
    return head('Expedição', 'Mapas de saída do app de expedição da Arco. Última importação: 17/12/2026, 10:00.', `<button class="btn primary" data-act="mapa">${ic('upload')} Importar consolidado (CSV)</button>`, origin('Key Accounts › Expedição')) +
      kpis([kpi('Em mapa sem nota', 'R$ 377.753,65', '3 mapas · estimado pelo preço do SKU', 'c-bad'), kpi('Aguardando coleta', '26', 'mapas'), kpi('Em trânsito', '38', 'coletados, sem chegada confirmada', 'c-blue'), kpi('Entregues', '135', '12 NFs dos mapas ainda sem nota do Datasul', 'c-good')]) +
      `<div class="alert bad">⚠ <b>8</b> mapas têm NF cancelada. Todas já com a NF que substituiu ligada: o mapa aparece também nela, no Financeiro.</div>
      <div class="toolbar"><button class="btn">${ic('calendar')} Saída</button><button class="btn">Todas as situações ▾</button><button class="btn">Todos os destinos ▾</button><button class="btn">⚠ Só sem nota</button><div class="input grow search">${ic('search')}<span>Mapa, NF, OC ou SKU</span></div><button class="btn">Exportar</button></div>
      <div class="card" style="padding:0">${table(['', 'Mapa', 'Saída', 'Marca', 'Destino', 'Situação', 'Previsão · chegada', 'Recebido por', { t: 'Unidades', num: 1 }], D.mapas.map(r => `<tr><td>›</td><td><b>${r[0]}-LOGPRINT</b>${r[1] ? '<div><span class="badge warn">reentrada</span></div>' : ''}</td><td>${r[2]}</td><td>${r[3]}</td><td>${r[4]}</td><td>${badge(r[5])}</td><td class="sm">${r[6]}</td><td>${r[7]}</td><td class="num">${r[8]}<div class="sm">${r[9]}</div></td></tr>`))}</div>`;
  }

  function triangulacao() {
    return head('Triangulação de papel', 'SKUs das gráficas parceiras com papel ARCO TRIANG: a Arco paga a Log cheio; a Log paga a gráfica sem o papel que fornece.', '<button class="btn">Saldo de papel · 15/10/2026</button>', origin('Key Accounts › Triangulação')) +
      kpis([kpi('Aguardando OP', '0', '<span class="badge gray">aguarda OP</span>'), kpi('Aguardando pedido à gráfica', '0', '<span class="badge">aguarda pedido</span>'), kpi('Aguardando OC da Arco', '0', '<span class="badge warn">aguarda OC Arco</span>'), kpi('Aguardando faturamento', '0', '<span class="badge">aguarda NF</span>'), kpi('Faturado', '7', '<span class="badge good">faturado</span>')]) +
      `<p style="margin:0 0 14px;color:#555">Cheio (OC da Arco à Log): <b>R$ 2.181.025,00</b> &nbsp;&nbsp; Pedidos às gráficas: <b>R$ 2.167.242,00</b> &nbsp;&nbsp; Papel ARCO TRIANG (desconto na NF): <b>R$ 13.783,00</b></p>
      <div class="toolbar"><button class="btn">Todas as gráficas ▾</button><button class="btn">Todos os envios ▾</button><div class="input grow search">${ic('search')}<span>SKU, OP, pedido ou OC</span></div><button class="btn">Exportar</button><button class="btn">Colunas</button></div>
      <div class="card" style="padding:0">${table(['SKU', 'Gráfica', { t: 'Tiragem', num: 1 }, { t: 'Papel triang', num: 1 }, { t: 'Preço gráfica', num: 1 }, { t: 'Pedido à gráfica', num: 1 }, 'Papel triangulado', 'Item · OP'], D.triang.map(r => `<tr><td><b>${r[0]}</b><div class="sm">${r[1]}</div></td><td>${r[2]}<div class="sm">${r[3]}</div></td><td class="num">${r[4]}</td><td class="num muted">${r[5]}</td><td class="num">${r[6]}</td><td class="num">${r[7]}</td><td class="sm">${r[8]}</td><td>${r[9]}</td></tr>`))}</div>`;
  }

  function emails(q) {
    const aba = q.get('aba') || 'conf';
    const pend = D.emails.filter((e, i) => !S.emails[i]);
    const list = aba === 'conf' ? (pend.length ? D.emails.map((e, i) => S.emails[i] ? '' : `<div class="card mail-item"><div class="row"><b>${esc(e.assunto)}</b><span class="badge warn">${e.tipo}</span><span class="right muted">${e.de} · ${e.quando}</span></div><p style="margin:8px 0 12px">${esc(e.pede)}</p><div class="row"><button class="btn primary" data-act="mail-ok" data-i="${i}">Confirmar</button><button class="btn" data-act="mail-no" data-i="${i}">Recusar</button><button class="btn ghost">Ver e-mail</button></div></div>`).join('') : `<div class="card muted">${ic('inbox')} Nada esperando confirmação.</div>`) :
      `<div class="card" style="padding:0">${table(['Quando', 'E-mail', 'O que o sistema fez'], [['17/12, 08:12', 'Retorno do prazo · Chamado 3221', 'Gravou a data respondida (22/01/2027)'], ['16/12, 15:40', 'Formalização · Chamado 3194', 'Gravou as datas marco e o valor R$ 200.993,70'], ['16/12, 09:55', 'Abertura · Chamado 3222', 'Abriu o chamado com marca SAS e coleta 07/01/2027']].map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`))}</div>`;
    return head('E-mails', 'O sistema lê, de hora em hora junto com as NFs, os e-mails de chamados (abertura, consulta do PCP, retorno do prazo, formalização) e da validação de custos da Log&amp;Print. O que é inequívoco já entra sozinho; aqui ficam os que pedem sua confirmação — cancelamento, declínio, lote validado, marca não reconhecida — e o histórico do que foi feito.', '', origin('Key Accounts › E-mails')) +
      `<p class="muted" style="margin:-8px 0 14px">Lendo os e-mails recebidos desde 06/10, 11:11 · 788 e-mails lidos · 18 aplicados nos últimos 7 dias</p>
      <div class="ul-tabs"><a class="${aba === 'conf' ? 'on' : ''}" href="#/grandes-contas/emails">Para confirmar (${pend.length})</a><a class="${aba === 'hist' ? 'on' : ''}" href="#/grandes-contas/emails?aba=hist">Histórico (30 dias)</a></div>${list}`;
  }

  function entradas() {
    return head('Entradas', 'Solte a calculadora (.xlsx) de prévia ou validação, a SPG/PPG para gerar a colagem da calculadora, o PCP e o mapa de saída da Arco, e, da triangulação de papel: a calculadora da gráfica parceira, o controle de terceiros, a planilha de pedidos às gráficas (GERAL) e o retorno do ESCC0608 (.txt), e da OC: a solicitação de OC (aba "Resumo OC") e o pedido (PDF da Arco — SAP ou V360 —, da Escola da Inteligência, da Raízes ou da Posigraf, ou a planilha "Pedido de Compra"). O sistema mostra o que entendeu e só grava quando você confirmar.', '', origin('Dados › Entradas', 'ent')) +
      note('<b>Por que é uma tela nova no LogHub:</b> são arquivos do cliente ou de parceiros que não nascem no LogHub. Saem daqui os XMLs de NF-e, cartas de correção e cancelamentos: as notas vêm do Datasul.') +
      `<div class="drop" data-act="arquivo" style="cursor:pointer;padding:28px">${ic('upload')}<br><b>Arraste os arquivos ou clique para escolher</b><br>planilhas .xlsx (calculadora, SPG/PPG, triangulação, solicitação de OC), PDF do pedido, CSV do PCP e do mapa de saída e o retorno do ESCC0608 .txt</div>
      <div class="card" style="margin-top:16px"><h2>Todas as importações</h2><p class="sub">Cada arquivo que entrou no sistema: quem, quando, o que leu, o que gravou e se a conta fechou.</p>
      <div class="toolbar">${segm(['7 dias', '30 dias', '90 dias'], '7 dias')}<button class="btn">Todos os módulos ▾</button><label class="btn"><input type="checkbox"> Só com problema ou esperando</label></div>
      ${table(['Quando', 'Módulo', 'O que entrou', { t: 'Lidas', num: 1 }, { t: 'Gravadas', num: 1 }, 'Conta', 'Situação'], D.importacoes.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td><b>${r[2]}</b><div class="sm">${r[3]}</div></td><td class="num">${r[4]}</td><td class="num">${r[5]}</td><td>${r[6] === 'fechou' ? '<span class="badge good">fechou</span>' : '<span class="badge bad">não fechou</span>'}</td><td>${badge(r[7])}</td></tr>`))}</div>`;
  }

  function cadastro(q) {
    const aba = q.get('aba') || 'contas';
    const tb = `<div class="tabs">${[['contas', 'Contas e chapéu'], ['bp', 'BP e meta'], ['mercado', 'Mercado']].map(([k, t]) => `<a class="${k === aba ? 'on' : ''}" href="#/grandes-contas/cadastro?aba=${k}">${t}</a>`).join('')}</div>`;
    let body = '';
    if (aba === 'contas') body = note('<b>Grande conta é um chapéu.</b> Qualquer conta (grupo econômico com suas empresas e CNPJs) pode receber. Com o chapéu, ela entra na Carteira, ganha a própria visão e vira um grupo no S&amp;OP e no Conselho. Os módulos ligam as telas operacionais que o jeito de comprar do cliente pede.') +
      `<div class="card" style="padding:0">${table(['Conta', 'Grupo econômico', { t: 'Empresas', num: 1 }, 'Grande conta', 'Executivo', 'Módulos (clique para ligar ou desligar)'], S.contas.map(c => `<tr><td><b>${c.nome}</b></td><td class="sm">${c.grupo}</td><td class="num">${c.empresas}</td><td><button class="switch ${c.chapeu ? 'on' : ''}" data-act="chapeu" data-id="${c.id}"><i></i></button></td><td>${c.chapeu ? c.exec : '<span class="muted">—</span>'}</td><td>${c.chapeu ? Object.entries(MODULOS).map(([k, m]) => `<button class="mchip ${c.mods.includes(k) ? 'on' : ''}" data-act="mod" data-id="${c.id}" data-m="${k}">${m.nome}</button>`).join(' ') : '<span class="muted">dê o chapéu para ligar módulos</span>'}</td></tr>`))}</div>
      <div class="card"><h2>O que cada módulo liga</h2>${table(['Módulo', 'Tela', 'Para quem compra assim'], [['Ciclos de produção', 'Previsão (ciclos e PCP)', 'Programa anual com BID, congelado e cancelamento por SKU'], ['Chamados', 'E-mails e Previsão', 'Pedido avulso formal, com prazo e coleta'], ['Preço do cliente', 'Validações', 'Preço em calculadora ou tabela do cliente, validado por lote'], ['Portal de cotação', 'Orçamentos (origem portal)', 'Lotes que chegam por portal, com prazo e liberação'], ['Cotação em lote', 'Orçamentos (fechamento em lote)', 'Centenas de títulos numa planilha, fechamento parcial'], ['PCP do cliente', 'Previsão', 'Cliente que controla nossa produção com planilha própria'], ['Expedição do cliente', 'Expedição', 'Cliente com app de expedição ou CD próprio'], ['Papel do cliente', 'Triangulação', 'Papel fornecido, triangulação e desconto de papel na nota']].map(r => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td class="sm">${r[2]}</td></tr>`))}</div>`;
    if (aba === 'bp') body = `<div class="card"><div class="card-head"><div><h2>BP do ano</h2><p class="sub mt0">Importado uma vez por ano, por cliente × tecnologia × mês. As contas somam as empresas do grupo. Meta = BP + o percentual de cada conta.</p></div><div class="actions"><button class="btn primary" data-act="bp">${ic('upload')} Importar planilha do BP</button></div></div>
      ${table(['Conta', { t: 'BP 2026', num: 1 }, { t: 'Meta acima do BP', num: 1 }, 'Origem'], gc().map(c => `<tr><td><b>${c.nome}</b></td><td class="num">R$ ${nf(sum(contaData(c.id).bp) / 1000, 2)} mi</td><td class="num"><input class="input num" style="width:70px" value="5"> %</td><td class="sm">BP 2026.xlsx · importado em 05/01/2026</td></tr>`))}</div>`;
    if (aba === 'mercado') body = gc().map(c => `<div class="card"><h2>${c.nome} · mercado</h2><div class="fgrid"><div class="field"><label>Gasto anual do cliente com impressão — SAM (R$)</label><input class="input" placeholder="ex.: 60.000.000"></div><div class="field"><label>SAM Digital (R$)</label><input class="input"></div><div class="field"><label>SAM Plana (R$)</label><input class="input"></div></div><div class="field"><label>De onde vem o SAM</label><textarea class="input" rows="2">Sem dado público. Estimativa do executivo.</textarea></div><button class="btn primary" data-act="salvar">Salvar</button></div>`).join('');
    return head('Contas e chapéu', 'Quais contas são grandes contas, quem cuida de cada uma e que módulos usam. O resto (margem, recebido, forecast, contrato) vem dos dados do LogHub.', `<button class="btn primary" data-act="novaconta">+ Dar o chapéu a uma conta</button>`, origin('administração do painel de Key Account, enxugada', 'ent')) + tb + body;
  }

  // ================= S&OP =================
  const sopHead = (t, sub) => head(t, sub, '<button class="btn">dezembro de 2026</button><button class="btn">S51 · 14/12 a 20/12</button><button class="btn">Slide da CG</button><button class="btn primary" data-act="publicar">Publicar semana</button>', origin('Comercial › Forecast (o motor já está no LogHub)'));
  function sopSemana() {
    return sopHead('S&amp;OP da semana', 'Dezembro de 2026 · semana 51, de 14/12 a 20/12 · como a reunião vê o mês') +
      kpis([kpi('BP do mês', 'R$ 10.817.013', 'plano do ano para o mês'), kpi('Forecast S51', 'R$ 17.061.467', 'S50: R$ 16.815.562 (+R$ 245.905)', 'c-blue'), kpi('Faturado no mês', 'R$ 8.223.543', '48% do forecast · Datasul', 'c-good'), kpi('Previsão da semana (PCP)', 'R$ 622.814', 'não muda o forecast')]) +
      `<div class="card"><h2>Por segmento</h2>${table(['Segmento', { t: 'Forecast S50', num: 1 }, { t: 'Forecast S51', num: 1 }, { t: 'BP', num: 1 }, { t: '% F × BP', num: 1 }, { t: 'Faturado', num: 1 }, { t: '% Fat × F', num: 1 }], [
        ['<b>Editorial</b>', '13.983.893', '14.229.798', '7.970.255', '179%', '6.963.234', '49%'], ['<span class="sm" style="padding-left:12px">Impressão Digital</span>', '', '6.897.432', '', '', '4.583.504', '66%'], ['<span class="sm" style="padding-left:12px">Impressão Rotativa</span>', '', '5.036', '', '', '5.036', '100%'], ['<span class="sm" style="padding-left:12px">Impressão Plana</span>', '', '7.327.330', '', '', '2.374.694', '32%'],
        ['<b>Transacional</b>', '1.888.053', '1.888.053', '1.867.000', '101%', '1.075.924', '57%'], ['<b>EZPAY</b>', '943.616', '943.616', '979.759', '96%', '154.667', '16%'], ['<b>TOTAL</b>', '16.815.562', '17.061.467', '10.817.013', '158%', '8.223.543', '48%']]
        .map(r => `<tr><td>${r[0]}</td>${r.slice(1).map(v => `<td class="num">${v && !/[%—]/.test(v) ? 'R$ ' + v : v}</td>`).join('')}</tr>`))}</div>
      <div class="card"><h2>Grandes contas</h2><p class="sub">Os grupos vêm de Contas e chapéu, não de uma lista fixa no código. Clique para abrir a conta.</p>${table(['Conta', 'Dono do forecast', { t: 'BP do mês', num: 1 }, { t: 'Forecast', num: 1 }, { t: 'Faturado', num: 1 }, { t: 'Pendente de faturar', num: 1 }], gc().map(c => { const d = contaData(c.id); const bp = d.bp[11], fc = d.fc[11], ft = d.real[11];
        return `<tr class="click" data-href="#/grandes-contas/conta/${c.id}"><td><b>${c.nome}</b></td><td class="sm">${c.mods.includes('pcp') || c.mods.includes('ciclos') ? 'módulo da conta (PCP + chamados)' : 'pipeline do LogHub'}</td><td class="num">R$ ${nf(bp)} mil</td><td class="num">R$ ${nf(fc)} mil</td><td class="num">R$ ${nf(ft)} mil</td><td class="num">R$ ${nf(Math.max(0, fc - ft))} mil</td></tr>`; }))}</div>`;
  }
  function sopAno() {
    const bp = [21.4, 27.6, 15.0, 19.1, 17.8, 16.9, 12.7, 16.6, 24.3, 30.4, 26.2, 10.8], fc = [17.6, 21.2, 20.0, 26.7, 22.7, 20.8, 18.2, 15.2, 25.1, 31.0, 18.9, 17.1], ft = [21.1, 22.1, 20.7, 27.7, 21.7, 21.6, 19.0, 10.6, 24.6, 29.8, 17.2, 8.2];
    return sopHead('Ano', 'BP, forecast e faturado de cada mês, em R$ mi.') + `<div class="card">${table(['Mês', { t: 'BP', num: 1 }, { t: 'Forecast', num: 1 }, { t: 'Faturado (Datasul)', num: 1 }, 'Mês'], D.mesesLongos.map((m, i) => `<tr><td><b>${m}</b></td><td class="num">${nf(bp[i], 1)}</td><td class="num">${nf(fc[i], 1)}</td><td class="num">${nf(ft[i], 1)}</td><td>${i < 11 ? '<span class="badge good">fechado</span>' : '<span class="badge gray">aberto</span>'}</td></tr>`))}</div>`;
  }
  function sopPendencias() {
    return sopHead('Pendências de faturar', 'Cliente com forecast maior que o faturado no mês, somando todas as tecnologias. Grandes contas aparecem como grupo.') +
      `<div class="card" style="padding:0">${table(['Cliente ou conta', { t: 'Forecast', num: 1 }, { t: 'Faturado', num: 1 }, { t: 'Falta faturar', num: 1 }, 'Situação'], gc().map(c => { const d = contaData(c.id); return [`${c.nome} <span class="badge">grande conta</span>`, d.fc[11] * 1000, d.real[11] * 1000]; })
        .concat([['Panini Brasil', 412000, 188000], ['Toyota do Brasil', 298000, 241000]]).filter(r => r[1] > r[2]).map(r => `<tr><td>${r[0]}</td><td class="num">R$ ${nf(r[1])}</td><td class="num">R$ ${nf(r[2])}</td><td class="num"><b>R$ ${nf(r[1] - r[2])}</b></td><td><span class="badge warn">a faturar</span></td></tr>`))}</div>`;
  }
  function sopCapacidade() {
    const rows = [['Digital (Indigo, HP T470)', 'dez', '6,90', '1.240', '980', 'nao'], ['Digital (Indigo, HP T470)', 'jan', '3,20', '610', '1.420', 'ok'], ['Plana (XL106, Komori)', 'dez', '7,33', '1.980', '2.300', 'aperta'], ['Plana (XL106, Komori)', 'jan', '5,10', '1.380', '2.650', 'ok'], ['Rotativa', 'dez', '0,01', '6', '420', 'ok']];
    const st = { ok: '<span class="badge good">cabe</span>', aperta: '<span class="badge warn">aperta (86%)</span>', nao: '<span class="badge bad">não cabe (−260 h)</span>' };
    return head('Demanda × capacidade', 'O forecast de cada tecnologia convertido em horas de máquina, contra a capacidade livre da programação.', '', origin('capacidade nova: não existia no Integrador', 'nov')) +
      note('O Integrador só olhava a demanda. O LogHub já tem a programação e a ocupação de cada impressora, então o S&amp;OP passa a mostrar onde o mês não cabe na fábrica, antes de prometer prazo ao cliente.') +
      `<div class="card" style="padding:0">${table(['Tecnologia', 'Mês', { t: 'Forecast (R$ mi)', num: 1 }, { t: 'Carga estimada (h)', num: 1 }, { t: 'Capacidade livre (h)', num: 1 }, 'Situação'], rows.map(r => `<tr class="${r[5] === 'nao' ? 'bad-row' : r[5] === 'aperta' ? 'warn-row' : ''}"><td>${r[0]}</td><td>${r[1]}</td><td class="num">${r[2]}</td><td class="num">${r[3]}</td><td class="num">${r[4]}</td><td>${st[r[5]]}</td></tr>`))}</div>
      <p class="muted">Carga = forecast ÷ preço médio por hora de cada tecnologia (do histórico de OPs). Capacidade livre = programação de impressão (Produção).</p>`;
  }
  function sopMotor() {
    return sopHead('Motor e fontes', 'Um dono por cliente × tecnologia × mês, para nada contar duas vezes.') +
      `<div class="card"><h2>Quem é dono do forecast</h2>${table(['Ordem', 'Quando', 'Dono', 'Fonte no LogHub'], [['1', 'Grande conta com Ciclos ou PCP do cliente', 'Módulo da conta', 'PCP do cliente + chamados formalizados'], ['2', 'Cliente com contrato (Transacional, EZPAY)', 'Contrato', 'S&amp;OP › Contratos'], ['3', 'Todos os outros', 'Pipeline', 'Confirmados pela entrega prevista + em aberto pela temperatura'], ['—', 'Por cima de qualquer um', 'Ajuste com motivo', 'Redução confirmada pelo coordenador; piso do faturado']].map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td><b>${r[2]}</b></td><td class="sm">${r[3]}</td></tr>`))}</div>
      <div class="card"><h2>Fontes</h2>${table(['Fonte', 'Antes (Integrador)', 'No LogHub'], [['Arco', 'Lida do Integrador de hora em hora', 'Módulos Ciclos e PCP da conta'], ['Calculadora', 'Sincronizada', 'Orçamentos do LogHub'], ['Painel de Orçamentos', 'Planilha importada a cada 2 horas', '<span class="badge gray">deixa de existir</span>'], ['Planilha semanal do PCP e Toyota', 'Lidas no Drive', 'Igual, até o PCP interno substituir'], ['Faturado', 'Planilha diária do Datasul + XML', 'Datasul']].map(r => `<tr><td><b>${r[0]}</b></td><td class="sm">${r[1]}</td><td>${r[2]}</td></tr>`))}</div>`;
  }

  // ================= CONSELHO =================
  function conselho() {
    return head('Pacote do conselho', 'Retrato para a reunião: nada aqui muda durante ela.', '<button class="btn">Baixar PDF</button><button class="btn primary">Slide da CG</button>', origin('Comercial › Números para sócios e Slide da CG')) +
      `<div class="alert info">Mês fechado: <b>novembro de 2026</b> (fechado pela controladoria em 05/12) · S&amp;OP: <b>semana 51 publicada em 16/12</b> · perfil Conselho, só leitura.</div>` +
      kpis([kpi('BP até novembro', 'R$ 178,6 mi', 'plano do ano até o mês fechado'), kpi('Realizado até novembro', 'R$ 183,0 mi', '102% do BP', 'c-good'), kpi('Forecast do ano', 'R$ 214,7 mi', 'S51 publicada · 113% do BP', 'c-blue'), kpi('Margem sem ociosidade', '19,7%', 'até outubro (MG1) · −0,6 p.p. contra 2025', 'c-warn')]) +
      `<div class="card"><h2>Por segmento</h2>${table(['Segmento', { t: 'BP do ano', num: 1 }, { t: 'Forecast do ano', num: 1 }, { t: 'Realizado até novembro', num: 1 }], [['Editorial', '142,1', '168,3', '144,4'], ['Transacional', '22,4', '22,6', '19,6'], ['EZPAY', '11,8', '11,3', '9,2'], ['Simulados', '13,1', '12,5', '9,8']].map(r => `<tr><td>${r[0]}</td><td class="num">R$ ${r[1]} mi</td><td class="num">R$ ${r[2]} mi</td><td class="num">R$ ${r[3]} mi</td></tr>`))}</div>
      <div class="card"><h2>Grandes contas</h2><p class="sub">Uma linha por conta com chapéu: onde estamos e o maior desvio, com a causa.</p>${table(['Conta', { t: 'Realizado × BP', num: 1 }, { t: 'Forecast do trimestre', num: 1 }, 'Maior desvio e causa'], gc().map(c => { const d = contaData(c.id); const real = sum(d.real.slice(0, 11)), bp = sum(d.bp.slice(0, 11));
        const causa = { arco: 'V1 2027: R$ 5,5 mi de SKUs cancelados (70 sem resposta da Arco)', somos: 'Projeto descontinuado: R$ 1,5 mi em 30 cotações', moderna: 'Preço: R$ 31,4 mi perdidos em 35 cotações' }[c.id] || 'Primeiro trimestre como grande conta';
        return `<tr><td><b>${c.nome}</b></td><td class="num">${nf(real / bp * 100, 0)}%</td><td class="num">R$ ${nf((d.fc[11] + d.fc[0] + d.fc[1]) / 1000, 2)} mi</td><td class="sm">${causa}</td></tr>`; }))}</div>
      <div class="card"><h2>Margem</h2><p class="sub">Ponte de margem entre 2025 e 2026 e ofensores, da Visão executiva do LogHub (hoje fora do menu), que já lê a MG1.</p><a class="btn" href="#/financeiro/relatorio-de-faturamento">Abrir visão executiva</a></div>`;
  }
  function fechamento() {
    return head('Fechamento do mês', 'O conselho lê só meses fechados. Fechar trava troca de mês das notas, lançamentos, ajustes e rodadas.', '', origin('já existe no forecast do LogHub', 'loghub')) +
      `<div class="card" style="padding:0">${table(['Mês', 'Situação', 'Quem fechou', 'Quando', ''], [['Dezembro 2026', 'aberto', '—', '—', '<button class="btn sm primary">Fechar</button>'], ['Novembro 2026', 'fechado', 'Controladoria', '05/12/2026', '<button class="btn sm">Reabrir com motivo</button>'], ['Outubro 2026', 'fechado', 'Controladoria', '06/11/2026', '']].map(r => `<tr><td><b>${r[0]}</b></td><td>${r[1] === 'fechado' ? '<span class="badge good">fechado</span>' : '<span class="badge gray">aberto</span>'}</td><td>${r[2]}</td><td>${r[3]}</td><td>${r[4]}</td></tr>`))}</div>`;
  }

  // ================= COMERCIAL =================
  function orcamentos() {
    const rows = [
      [2311, 'GRUPO-31 · item 1', 'Arco Editorial Eireli', 'Chamado 3222 · Avaliações SAS ENEM', 'Henrique Aragão', 'Marcos Bolina', '—', '—', 'Em orçamento', '17/12/2026 09:55'],
      [2310, 'GRUPO-30 · item 1', 'Somos Educação - Saraiva', 'Cotarys DIGITAL · 17DEZ26 · 8 itens', 'Jorge Sakovic', 'Marcos Bolina', '—', 'R$ 77.081,00', 'Executivo', '17/12/2026 09:20'],
      [2299, 'GRUPO-29 · item 1', 'Editora Littere', 'Orçamento Littere · 13 itens', 'Denilson Silva', '—', 'R$ 1.100.085,00', '—', 'Proposta enviada', '16/12/2026 18:02'],
      [2294, 'GRUPO-28 · item 1', 'Editora Moderna', 'Cotação 1091 · PLANA_DIGITAL', 'Henrique Aragão', 'Valter', 'R$ 66.343,00', '—', 'Proposta enviada', '16/12/2026 11:40'],
      [42, 'GRUPO-18 · item 1', 'Panini Brasil Ltda', 'Homem-Aranha', 'Ricardo Mattos', '—', 'R$ 16.475,40', 'R$ 15.435,00', 'Aberto', '14/12/2026 14:03'],
    ];
    return head('Orçamentos', 'Primeira etapa do fluxo comercial. Cada grupo reúne os orçamentos de um pedido do cliente.', '<button class="btn primary">Novo orçamento</button>', origin('substitui Orçamentos › Cotações e Propostas do Integrador', 'loghub')) +
      note('O LogHub já centraliza as propostas: a cotação nasce aqui, com orçamentista e vendedor. Por isso somem a importação do Painel de Orçamentos e a leitura do e-mail do grupo para abrir cotação. Chamados da Arco e cotações do Cotarys ligam-se à Key Account pelo número do cliente.') +
      `<div class="tabs"><a class="on">Orçamentos</a><a>Grupos</a></div><div class="card"><div class="toolbar"><div class="input grow search">${ic('search')}<span>Número, GRUPO, chamado, cotação do cliente, descrição ou cliente</span></div><button class="btn">Todos os orçamentistas ▾</button><button class="btn">Todos os vendedores ▾</button>${segm(['Abertos', 'Ganhos', 'Perdidos', 'Todos'], 'Abertos')}</div>
      ${table(['Orçamento', 'Cliente', 'Descrição', 'Orçamentista', 'Vendedor', 'XL106', 'Digital', 'Status', 'Atualizado'], rows.map(r => `<tr><td><a class="id">${r[0]}</a><div class="sm">${r[1]}</div></td><td>${r[2]}</td><td>${r[3]}</td><td>${r[4]}</td><td>${r[5]}</td><td><b>${r[6]}</b></td><td><b>${r[7]}</b></td><td>${badge(r[8], r[8] === 'Proposta enviada' ? 'warn' : r[8] === 'Executivo' ? '' : '')}</td><td class="sm">${r[9]}</td></tr>`))}</div>`;
  }

  function kanban() {
    const col = (t, dot, n, sub, cards) => `<div class="kcol"><h3><i class="dot" style="background:${dot}"></i>${t} <span class="right muted">${n}</span></h3><div class="ksub">${sub}</div>${cards.map(c => `<div class="kcard"><div class="row"><b class="blue">${c[0]}</b><span class="right sm ${c[4] ? 'delta-down' : ''}">${c[1]}</span></div><div class="t">${c[2]}</div><div class="s">${c[3]}</div></div>`).join('')}</div>`;
    return head('Kanban', 'Acompanhe os negócios em aberto em cada etapa comercial.', '', origin('substitui o Painel e o quadro de Cotações do Integrador', 'loghub')) +
      kpis([kpi('Na fila', '6', 'a mais antiga chegou há 8 dias'), kpi('Em orçamento e no PCP', '72', 'com um orçamentista ou no executivo', 'c-blue'), kpi('Com o cliente', 'R$ 9.277.124,55', '64 propostas enviadas, valor de partida', 'c-warn'), kpi('Confirmado', 'R$ 5.257.593,91', '73 cotações, valor fechado', 'c-good')]) +
      `<div class="toolbar"><div class="input grow search">${ic('search')}<span>Número, assunto, cliente, vendedor, CT ou proposta</span></div><button class="btn">Todos os orçamentistas ▾</button><button class="btn">Todos os vendedores ▾</button><button class="btn">${ic('calendar')} Chegada: 01/12/26 – 31/12/26</button></div>
      <div class="kanban">${col('Na fila', '#9aa3ad', 6, 'Chegou e ninguém pegou', [['2297', 'há 8 dias', 'Cotação livreto família + manuseio', 'Cliente a escolher', 1], ['2173', 'há 7 dias', 'Imprimir – cotação Haikai Editora', 'Cliente a escolher', 1]])}
        ${col('Em orçamento', '#1d6fb8', 61, 'Um orçamentista está montando', [['2311', 'hoje', 'Executivo – Arco – Chamado 3222', 'ARCO · Marcos Bolina · Ref. chamado'], ['2308', 'hoje', 'RFP – Kits físicos – Campanha de matrícula', 'Cliente a escolher']])}
        ${col('Proposta enviada', '#e0a43a', 64, 'R$ 9.277.124,55', [['2225', 'hoje', 'Editora LVM', 'R$ 9.430,00 · 1 item'], ['2299', 'hoje', 'Orçamento Littere', 'R$ 1.100.085,00 · 13 itens']])}
        ${col('Executivo', '#1d6fb8', 11, 'R$ 1.184.619,48', [['2310', 'hoje', 'Somos Cotarys DIGITAL – 17DEZ26', 'R$ 77.081,00 · 8 itens'], ['2309', 'hoje', 'Somos Cotarys DIGITAL – 17DEZ26', 'R$ 178.101,00 · 28 itens']])}
        ${col('Confirmado', '#2e9e5b', 80, 'R$ 5.257.593,91', [['2149', 'hoje', 'Caderno Novo Arte Anos Iniciais', 'R$ 4.316,60 · 5 itens'], ['2123', 'hoje', 'Abecedário de cordel', 'R$ 10.550,00 · 1 item']])}
        ${col('Perdido', '#c0392b', 18, 'R$ 11.783.083,12', [['Moderna 800593', 'hoje', 'Cotação 800593_SM_MK_LN', 'MODERNA / SANTILLANA']])}</div>`;
  }

  function indicadores(q) {
    const aba = q.get('aba') || 'comerciais';
    return head('Indicadores', 'Números do comercial: conversão, margem, renegociações, PCP e quem mais fecha; formatos, papéis e cidades mais cotados.', '', origin('Indicadores › Indicadores comerciais e Análise de cotações')) +
      `<div class="tabs"><a class="${aba === 'comerciais' ? 'on' : ''}" href="#/comercial/indicadores">Indicadores comerciais</a><a class="${aba === 'analise' ? 'on' : ''}" href="#/comercial/indicadores?aba=analise">Análise de cotações</a></div>` +
      (aba === 'comerciais' ? kpis([kpi('Conversão', '16%', '65 de 99 decididos'), kpi('Total orçado', 'R$ 1.739.491,81', '193 orçamentos'), kpi('Total fechado', 'R$ 228.742,16', '65 pedidos confirmados', 'c-good'), kpi('Ticket médio', 'R$ 3.519,11', 'fechado ÷ pedidos')]) + `<div class="stub">Mesmos quadros do Integrador (por orçamentista, vendedor, renegociação e retorno do PCP), lidos dos orçamentos do LogHub.</div>`
        : `<div class="grid g3"><div class="card"><h2>Formatos mais cotados</h2>${table(['Formato', { t: 'Cotações', num: 1 }], [['205 × 275', 412], ['148 × 210', 288], ['210 × 280', 141]].map(r => `<tr><td>${r[0]}</td><td class="num">${r[1]}</td></tr>`))}</div><div class="card"><h2>Papéis mais cotados</h2>${table(['Papel', { t: 'Cotações', num: 1 }], [['Offset 75 g', 530], ['Offset 90 g', 219], ['Cartão 250 g', 198]].map(r => `<tr><td>${r[0]}</td><td class="num">${r[1]}</td></tr>`))}</div><div class="card"><h2>Quanto virou pedido</h2>${table(['Encadernação', { t: 'Conversão', num: 1 }], [['PUR', '31%'], ['Grampo', '22%'], ['Costura', '18%']].map(r => `<tr><td>${r[0]}</td><td class="num">${r[1]}</td></tr>`))}</div></div>`);
  }

  function contratos() {
    return head('Contratos', 'Transacional e EZPAY: vigência, renovação e encerramento — o forecast segue o contrato.', '<button class="btn primary">+ Novo contrato</button>', origin('Comercial › Contratos')) +
      kpis([kpi('Contratos vigentes', '14', 'Transacional e EZPAY'), kpi('Vencem em 90 dias', '3', 'renovar ou encerrar', 'c-warn'), kpi('Forecast mensal dos contratos', 'R$ 2.831.669', 'Transacional + EZPAY', 'c-blue')]) +
      `<div class="card" style="padding:0">${table(['Cliente', 'Segmento', 'Vigência', { t: 'Valor mensal', num: 1 }, 'Situação'], [['Cliente transacional A', 'Transacional', '01/2026 – 12/2026', 'R$ 410.000', 'Renovar'], ['Cliente EZPAY B', 'EZPAY', '03/2025 – 02/2027', 'R$ 215.300', 'Vigente'], ['Cliente transacional C', 'Transacional', '07/2026 – 06/2027', 'R$ 188.900', 'Vigente']].map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td class="num">${r[3]}</td><td>${badge(r[4], r[4] === 'Renovar' ? 'warn' : 'good')}</td></tr>`))}</div>`;
  }

  const lhPage = (t, sub, txt) => head(t, sub, '', origin('já existe no LogHub', 'loghub')) + `<div class="stub">${txt}</div>`;
  function integracoes() {
    return head('Integrações', 'Contas e fontes externas que o LogHub lê.', '', origin('substitui Dados › Integrações do Integrador', 'loghub')) +
      `<div class="card"><h2>Datasul</h2><p class="sub">Notas e itens direto do ERP, com o pedido do cliente e a OP. Substitui a planilha diária no Drive e a leitura de XML.</p>${badge('Conferida').replace('Conferida', 'Conectado')} <span class="muted">última leitura 17/12/2026 09:10</span></div>
      <div class="card"><h2>Conta Google</h2><p class="sub">Drive (planilha do PCP, Toyota) e a caixa de e-mail lida pela tela Key Accounts › E-mails.</p><span class="badge warn">Configurar</span></div>
      <div class="card"><h2>Clientes do Metrics</h2><p class="sub">Todo dia às 3h (Brasília), o LogHub copia os clientes do Metrics.</p><span class="muted">17/12/2026 06:04 · 7.983 clientes.</span></div>`;
  }

  // ---------- modais ----------
  const MODAIS = {
    lote: () => `<h3>Novo lote</h3><p class="muted">Marca + série na produção principal, ou o chamado inteiro.</p><div class="field"><label>Conta</label><select class="input">${comModulo('preco').map(c => `<option>${c.nome}</option>`).join('')}</select></div><div class="field"><label>Ciclo</label><select class="input"><option>V2 2027</option><option>Chamado</option></select></div><div class="field"><label>Marca e série</label><input class="input" value="SAE · 6º ano"></div><div class="foot"><button class="btn" data-close="x">Cancelar</button><button class="btn primary" data-act="toast" data-msg="Lote criado">Criar lote</button></div>`,
    pcp: () => `<h3>Importar PCP do cliente</h3><div class="field"><label>Conta</label><select class="input">${comModulo('pcp').map(c => `<option>${c.nome}</option>`).join('')}</select></div><div class="drop"><b>PCP LOGPRINT - 2027 - PRINCIPAL - 17-12-2026.csv</b></div><div class="alert good" style="margin-top:12px">214 linhas lidas = 214 gravadas. Foto de 17/12/2026 guardada.</div><div class="foot"><button class="btn" data-close="x">Cancelar</button><button class="btn primary" data-act="toast" data-msg="Foto do PCP aplicada">Aplicar</button></div>`,
    mapa: () => `<h3>Importar consolidado</h3><div class="drop"><b>MAPA - Consolidado - LOGPRINT - 17-12-2026.csv</b></div><div class="alert good" style="margin-top:12px">88 mapas lidos = 88 gravados.</div><div class="foot"><button class="btn" data-close="x">Cancelar</button><button class="btn primary" data-act="toast" data-msg="Mapas aplicados">Aplicar</button></div>`,
    arquivo: () => `<h3>O sistema entendeu</h3><p class="muted">Confira antes de gravar.</p>${table(['Arquivo', 'Entendeu como', 'Lidas', 'Conta'], ['<tr><td>CALC_V3_SAE_previa.xlsx</td><td>Calculadora do cliente · Arco · prévia V3</td><td>86 SKUs</td><td><span class="badge good">fechou</span></td></tr>', '<tr><td>4500056711.pdf</td><td>Pedido da Arco (SAP) · 6 linhas</td><td>6</td><td><span class="badge good">fechou</span></td></tr>'])}<div class="foot"><button class="btn" data-close="x">Cancelar</button><button class="btn primary" data-act="toast" data-msg="2 arquivos gravados">Gravar</button></div>`,
    bp: () => `<h3>Importar planilha do BP</h3><div class="drop"><b>BP 2027.xlsx</b><br>abas por segmento: cliente, tecnologia e os 12 meses</div><div class="alert good" style="margin-top:12px">412 linhas lidas = 412 gravadas · soma das linhas = aba Resumo, ao centavo.</div><div class="foot"><button class="btn" data-close="x">Cancelar</button><button class="btn primary" data-act="toast" data-msg="BP 2027 gravado">Gravar BP</button></div>`,
    publicar: () => `<h3>Publicar a semana 51</h3><p class="muted">O retrato vira a "semana anterior" das próximas e é o que o conselho lê.</p><div class="alert good">A conta fecha: faturado por segmento + fora do forecast = faturado do mês.</div><div class="foot"><button class="btn" data-close="x">Cancelar</button><button class="btn primary" data-act="toast" data-msg="Semana 51 publicada">Publicar</button></div>`,
    novaconta: () => { const op = S.contas.filter(c => !c.chapeu); return `<h3>Dar o chapéu de grande conta</h3><p class="muted">A conta entra na Carteira, ganha a própria visão e vira um grupo no S&amp;OP e no Conselho.</p>
      <div class="field"><label>Conta (grupo econômico)</label><select class="input" id="nc-conta">${op.map(c => `<option value="${c.id}">${c.nome} · ${c.grupo} · ${c.empresas} empresas</option>`).join('')}</select></div>
      <div class="field"><label>Executivo responsável</label><select class="input" id="nc-exec"><option>Marcos Bolina</option><option>Valter</option><option>Ricardo Mattos</option></select></div>
      <div class="field"><label>Módulos</label><div class="row">${Object.entries(MODULOS).map(([k, m]) => `<label class="chip"><input type="checkbox" value="${k}" class="nc-mod"> ${m.nome}</label>`).join('')}</div></div>
      <div class="foot"><button class="btn" data-close="x">Cancelar</button><button class="btn primary" data-act="nc-ok" ${op.length ? '' : 'disabled'}>Dar o chapéu</button></div>`; },
  };

  // ---------- roteador ----------
  function render() {
    const raw = location.hash.replace(/^#/, '') || '/';
    const [path, qs] = raw.split('?');
    const q = new URLSearchParams(qs || '');
    const seg = path.split('/').filter(Boolean);
    const app = $('#app');
    if (!seg.length) { app.innerHTML = home() + protoBar(); return; }
    let [mod, page, a] = seg;
    if (mod === 'key-accounts') mod = 'grandes-contas';
    if (!MODS[mod]) { location.hash = '#/'; return; }
    const R = {
      'grandes-contas': { conta: () => contaView(a || (gc()[0] || {}).id, q), carteira, pedidos, financeiro: financeiroKA, validacoes: q2 => modBanner('preco') + validacoes(q2), previsao: () => modBanner('pcp') + previsao(), expedicao: () => modBanner('expedicao') + expedicao(), triangulacao: () => modBanner('papel') + triangulacao(), emails: q2 => modBanner('chamados') + emails(q2), entradas, cadastro },
      sop: { semana: sopSemana, ano: sopAno, pendencias: sopPendencias, capacidade: sopCapacidade, motor: sopMotor, contratos },
      conselho: { pacote: conselho, fechamento },
      comercial: { orcamentos, kanban, indicadores, executivos: () => lhPage('Executivos', 'Gerados a partir de orçamentos ganhos.', 'Tela do LogHub de hoje.'), confirmados: () => lhPage('Confirmados', 'Gerados a partir de executivos ganhos.', 'Tela do LogHub de hoje.'), clientes: () => lhPage('Clientes', 'Clientes do Metrics, com busca por nome, código ou CNPJ.', 'Tela do LogHub de hoje. Cada cliente pertence a uma conta (grupo econômico), que pode receber o chapéu de grande conta.') },
      financeiro: { 'relatorio-de-faturamento': () => lhPage('Relatório de faturamento', 'Receita, margens e custos por cliente a partir do MG1.', 'Tela do LogHub de hoje. Cobre a Rentabilidade do Integrador e alimenta a margem de cada grande conta.'), assistente: () => lhPage('Assistente financeiro', '', 'Tela do LogHub de hoje.') },
      producao: { 'programacao-de-impressao': () => lhPage('Programação de impressão', 'Capacidade livre e ocupação por cliente de cada impressora.', 'Tela do LogHub de hoje. Alimenta S&amp;OP › Demanda × capacidade.') },
      admin: { integracoes, uso: () => head('Uso do sistema', 'Quem usou, quanto tempo, em que tela e o que gravou.', '', origin('Dados › Uso do sistema')) + '<div class="stub">Igual ao Integrador.</div>' },
      debug: {},
    };
    const fn = (R[mod] || {})[page];
    const item = navOf(mod).find(n => Array.isArray(n) && n[0] === page);
    const body = fn ? fn(q) : lhPage(item ? item[1] : 'LogHub', '', 'Tela do LogHub de hoje, sem mudança.');
    const pageKey = page === 'conta' ? `conta/${a || (gc()[0] || {}).id}` : page;
    app.innerHTML = layout(mod, pageKey, body) + protoBar();
    window.scrollTo(0, 0);
  }
  const protoBar = () => `<div class="proto-bar"><span>Protótipo · dados de exemplo</span><button data-act="toggle-new">${document.body.classList.contains('hide-new') ? 'Mostrar' : 'Ocultar'} origem das telas</button></div>`;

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
      if (a === 'salvar') { toast('Salvo'); return; }
      if (a === 'mail-ok' || a === 'mail-no') { S.emails[+act.dataset.i] = a; toast(a === 'mail-ok' ? 'Confirmado e aplicado' : 'Recusado'); render(); return; }
      if (a === 'chapeu') { const c = contaCfg(act.dataset.id); c.chapeu = !c.chapeu; if (c.chapeu && c.exec === '—') c.exec = 'a definir'; saveContas(); toast(c.chapeu ? `${c.nome} agora é grande conta` : `${c.nome} saiu das grandes contas`); render(); return; }
      if (a === 'mod') { const c = contaCfg(act.dataset.id), m = act.dataset.m; c.mods = c.mods.includes(m) ? c.mods.filter(x => x !== m) : c.mods.concat(m); saveContas(); render(); return; }
      if (a === 'nc-ok') { const c = contaCfg($('#nc-conta').value); c.chapeu = true; c.exec = $('#nc-exec').value; c.mods = [...document.querySelectorAll('.nc-mod:checked')].map(x => x.value); saveContas(); closeModal(); location.hash = `#/grandes-contas/conta/${c.id}`; toast(`${c.nome} agora é grande conta`); render(); return; }
      if (MODAIS[a]) { modal(MODAIS[a]()); return; }
    }
    const row = t.closest('tr[data-href]'); if (row && !t.closest('a,button')) { location.hash = row.dataset.href; return; }
  });
  window.addEventListener('hashchange', () => { S.modMenu = false; render(); });
  render();
})();
