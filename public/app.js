/* Protótipo do LogHub como ele é hoje, com micro mudanças em etapas.
   Etapa 1: Contratos, Kanban até Faturado (Pago | A receber), Previsão com A performar, condição de pagamento no cliente.
   Etapa 2: hierarquia do pedido — Pedido de venda (número mãe) › Kit › SKU, cada SKU com seu orçamento no Metrics,
   pré-OP e OP; o Datasul cruza a NF com a OP. SPA sem dependências: rotas por hash (#/modulo/pagina/id). */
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
  const HOJE = new Date(2026, 11, 18);
  const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const MESL = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const d = s => { const [dd, mm, yy] = s.split('/').map(Number); return new Date(yy, mm - 1, dd); };
  const fd = dt => `${String(dt.getDate()).padStart(2, '0')}/${String(dt.getMonth() + 1).padStart(2, '0')}/${dt.getFullYear()}`;
  const mkey = dt => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
  const mlabel = k => { const [y, m] = k.split('-').map(Number); return `${MESL[m - 1]} de ${y}`; };
  const mshort = dt => `${MES[dt.getMonth()]}/${String(dt.getFullYear()).slice(2)}`;
  const addDays = (dt, n) => { const x = new Date(dt); x.setDate(x.getDate() + n); return x; };
  const fimMes = dt => new Date(dt.getFullYear(), dt.getMonth() + 1, 0);
  const isDate = s => /^\d{2}\/\d{2}\/\d{4}$/.test(s || '');

  // ---------- condição de pagamento (cadastrada no cliente) ----------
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

  // ---------- clientes ----------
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
  const MAQS = ['XL106', 'XL75', 'HP Indigo 100K', 'Jet Press 750S'];

  // ---------- pedidos: número mãe › kit › SKU ----------
  // Cada SKU = 1 orçamento no Metrics. etapa: orcado | executivo | confirmado | faturado | perdido
  const sk = (orc, desc, valor, etapa, extra = {}) => ({ orc, desc, valor, etapa, kit: null, pcp: null, preop: null, op: null, previsto: null, nf: null, emissao: null, pago: [], ...extra });
  const PEDIDOS = [
    { num: '2026-0145', cliente: 'Panini Brasil Ltda', pc: '', evid: [{ nome: 'email-solicitacao-12-12.pdf' }], criado: '14/12/2026', skus: [sk(390, 'Homem-Aranha · edição especial', 16475.40, 'orcado')] },
    { num: '2026-0144', cliente: 'J. A. BALBINO SERVICOS GRAFICOS', pc: 'PC 3021', evid: [], criado: '14/12/2026', skus: [sk(389, 'Catálogo de produtos', 15706.20, 'orcado')] },
    { num: '2026-0143', cliente: 'Somos Educação - Saraiva', pc: 'PC 77104', evid: [{ nome: 'PC_77104_Somos.pdf' }], criado: '11/12/2026', skus: [
      sk(388, 'Caderno de atividades 5º ano', 14108.76, 'orcado'),
      sk(377, 'Kit Ensino Médio Biologia', 58900, 'confirmado', { pcp: { maq: 'XL106', data: '15/01/2027', papel: 'ok' }, preop: 9088, op: 55110, previsto: '15/01/2027' }),
      sk(378, 'Atlas geográfico', 21300, 'perdido')] },
    { num: '2026-0142', cliente: 'Arco Editorial Eireli', pc: 'PC 88731', evid: [{ nome: 'PC_88731_Arco.pdf' }], criado: '08/12/2026', skus: [
      sk(381, 'Livro de Biologia', 62400, 'confirmado', { kit: 'Kit Ensino Médio 1º ano', pcp: { maq: 'XL106', data: '12/01/2027', papel: 'ok' }, preop: 9101, op: 55120, previsto: '12/01/2027' }),
      sk(382, 'Caderno de atividades', 41800, 'confirmado', { kit: 'Kit Ensino Médio 1º ano', pcp: { maq: 'XL75', data: '14/01/2027', papel: 'ok' }, preop: 9102, op: 55121, previsto: '14/01/2027' }),
      sk(383, 'Encarte', 9600, 'executivo', { kit: 'Kit Ensino Médio 1º ano', pcp: { maq: 'HP Indigo 100K', data: '', papel: 'falta' }, preop: 9103 }),
      sk(384, 'Marcador de página', 3200, 'faturado', { pcp: { maq: 'HP Indigo 100K', data: '10/12/2026', papel: 'ok' }, preop: 9104, op: 55123, previsto: '10/12/2026', nf: '421900', emissao: '10/12/2026' })] },
    { num: '2026-0140', cliente: 'ADJI MENSWEAR', pc: '', evid: [{ nome: 'pedido-whatsapp.png' }], criado: '09/12/2026', skus: [sk(375, 'Capitão América · tag e etiqueta', 8240, 'executivo', { pcp: { maq: '', data: '', papel: '' } })] },
    { num: '2026-0139', cliente: 'Editora Moderna', pc: 'PC 4410-22', evid: [{ nome: 'PC_4410-22_Moderna.pdf' }], criado: '01/12/2026', skus: [
      sk(370, 'Araribá Mais Ciências 8º ano', 88410, 'confirmado', { pcp: { maq: 'XL106', data: '22/12/2026', papel: 'ok' }, preop: 9071, op: 55101, previsto: '22/12/2026' }),
      sk(369, 'Araribá Mais Ciências 7º ano', 85760, 'faturado', { pcp: { maq: 'XL106', data: '02/12/2026', papel: 'ok' }, preop: 9070, op: 55100, previsto: '02/12/2026', nf: '421388', emissao: '02/12/2026' })] },
    { num: '2026-0138', cliente: 'Editora Littere', pc: 'PC 1190', evid: [{ nome: 'PC_1190_Littere.pdf' }, { nome: 'planilha-13-itens.xlsx' }], criado: '28/11/2026', skus: [
      sk(361, 'Coleção Ler e Contar · vol. 1 a 5', 40000, 'confirmado', { kit: 'Coleção Ler e Contar', pcp: { maq: 'XL75', data: '05/02/2027', papel: 'ok' }, preop: 9060, op: 55095, previsto: '05/02/2027' }),
      sk(362, 'Coleção Ler e Contar · vol. 6 a 10', 35085, 'confirmado', { kit: 'Coleção Ler e Contar', pcp: { maq: 'XL75', data: '05/02/2027', papel: 'ok' }, preop: 9061, op: 55096, previsto: '05/02/2027' }),
      sk(363, 'Manual do professor', 35000, 'confirmado', { pcp: { maq: 'Jet Press 750S', data: '20/01/2027', papel: 'ok' }, preop: 9062, op: 55097, previsto: '20/01/2027' })] },
    { num: '2026-0131', cliente: 'TOYOTA DO BRASIL LTDA', pc: 'PO 7700123', evid: [{ nome: 'PO_7700123_Toyota.pdf' }], criado: '04/11/2026', skus: [
      sk(331, 'Manual do proprietário', 41200, 'confirmado', { pcp: { maq: 'Jet Press 750S', data: '28/12/2026', papel: 'ok' }, preop: 9020, op: 55060, previsto: '28/12/2026' }),
      sk(332, 'Guia de garantia', 12940, 'faturado', { pcp: { maq: 'HP Indigo 100K', data: '10/11/2026', papel: 'ok' }, preop: 9021, op: 55061, previsto: '10/11/2026', nf: '420912', emissao: '10/11/2026', pago: ['08/12/2026'] })] },
    { num: '2026-0125', cliente: 'Panini Brasil Ltda', pc: 'PC 5518', evid: [{ nome: 'PC_5518_Panini.pdf' }], criado: '20/10/2026', skus: [sk(310, 'Álbum de figurinhas', 22880, 'faturado', { pcp: { maq: 'XL106', data: '05/11/2026', papel: 'ok' }, preop: 8990, op: 55020, previsto: '05/11/2026', nf: '420700', emissao: '05/11/2026', pago: ['05/12/2026'] })] },
    { num: '2026-0122', cliente: 'Arco Editorial Eireli', pc: 'PC 87990', evid: [{ nome: 'PC_87990_Arco.pdf' }], criado: '06/10/2026', skus: [sk(301, 'Avaliação diagnóstica 9º ano', 48300, 'faturado', { pcp: { maq: 'XL106', data: '20/10/2026', papel: 'ok' }, preop: 8970, op: 55001, previsto: '20/10/2026', nf: '420455', emissao: '20/10/2026', pago: ['30/11/2026'] })] },
  ];
  const SEQ = { ped: 146, orc: 391, preop: 9105, op: 55124, nf: 421950 };

  const ET = ['orcado', 'executivo', 'confirmado', 'faturado'];
  const ETN = { orcado: 'Orçado', executivo: 'Executivo', confirmado: 'Confirmado', faturado: 'Faturado', perdido: 'Perdido' };
  const ativos = p => p.skus.filter(s => s.etapa !== 'perdido');
  const etapaPed = p => { const a = ativos(p); return a.length ? ET[Math.min(...a.map(s => ET.indexOf(s.etapa)))] : 'perdido'; };
  const valorPed = p => sum(ativos(p).map(s => s.valor));
  const kitsDe = p => [...new Set(p.skus.map(s => s.kit).filter(Boolean))];
  const ped = num => PEDIDOS.find(p => p.num === num);
  const allSkus = () => PEDIDOS.flatMap(p => p.skus.map(s => ({ p, s })));
  const situFat = (s, p) => { const ps = parcelas(s.valor, d(s.emissao), cli(p.cliente).cond); const pagas = s.pago.length; return { ps, pagas, pago: pagas >= ps.length, aberto: sum(ps.slice(pagas).map(x => x.valor)), prox: ps[pagas] }; };
  const progresso = p => { const a = ativos(p); return { n: a.length, op: a.filter(s => s.op).length, fat: a.filter(s => s.etapa === 'faturado').length, perd: p.skus.length - a.length }; };
  // quem segura o pedido: os SKUs na etapa mais atrasada
  const travando = p => ativos(p).filter(s => s.etapa === etapaPed(p));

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
  const table = (cols, rows, cls = '') => `<div class="tbl-wrap"><table class="${cls}"><thead><tr>${cols.map(c => `<th class="${c.num ? 'num' : ''}">${c.t ?? c}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
  const kpi = (k, v, dsc = '', color = '') => `<div class="stat"><div class="k2">${k}</div><div class="v ${color}">${v}</div><div class="d">${dsc}</div></div>`;
  const kpis = arr => `<div class="grid" style="grid-template-columns:repeat(${arr.length},minmax(0,1fr));margin-bottom:16px">${arr.join('')}</div>`;
  const badge = (s, cls = '') => `<span class="badge ${cls}">${esc(s)}</span>`;
  const etBadge = e => badge(ETN[e], { orcado: 'gray', executivo: '', confirmado: 'warn', faturado: 'good', perdido: 'bad' }[e]);
  const pedLink = p => `<a class="id" href="#/comercial/pedido-de-venda/${p.num}">${p.num}</a>`;
  const kitTag = k => k ? `<span class="kit-tag">${ic('box')}${esc(k)}</span>` : '';
  const dots = p => `<span class="sdots">${p.skus.map(s => `<i class="sd sd-${s.etapa}" title="${esc(s.desc)}: ${ETN[s.etapa]}"></i>`).join('')}</span>`;
  function toast(msg) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2400); }
  function modal(html) { $('#modal-root').innerHTML = `<div class="modal-bg" data-close="bg"><div class="modal">${html}</div></div>`; }
  function closeModal() { $('#modal-root').innerHTML = ''; }

  // ---------- módulos (LogHub de hoje) ----------
  const MODS = {
    financeiro: { nome: 'Financeiro', icon: 'chart', desc: 'Faturamento, margens e assistente financeiro.', nav: [['relatorio-de-faturamento', 'Relatório de faturamento', 'chart'], ['assistente', 'Assistente financeiro', 'chat']] },
    producao: { nome: 'Produção', icon: 'printer', desc: 'Programação e capacidade das impressoras.', nav: [['programacao-de-impressao', 'Programação de impressão', 'printer']] },
    comercial: { nome: 'Comercial', icon: 'brief', desc: 'Clientes, pedidos, orçamentos e o caminho até o faturamento.', nav: [
      ['orcamentos', 'Orçamentos', 'file', 'muda'], ['executivos', 'Executivos', 'clip', 'muda'], ['confirmados', 'Confirmados', 'check', 'muda'], ['pedido-de-venda', 'Pedido de venda', 'cart', 'novo'], ['faturados', 'Faturados', 'badge', 'novo'],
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
      <div class="card" style="margin-top:24px;max-width:980px"><h2>O que muda no Comercial</h2><p class="sub">O LogHub como é hoje, com as mudanças marcadas no menu:</p>
      ${table(['Etapa', 'Tela', 'O que muda'], [
        ['2', '<a href="#/comercial/pedido-de-venda">Pedido de venda</a>', 'Número mãe criado na solicitação. Guarda a evidência (PDF do pedido de compra), os kits e os SKUs.'],
        ['2', '<a href="#/comercial/orcamentos">Orçamentos</a>, <a href="#/comercial/executivos">Executivos</a>, <a href="#/comercial/confirmados">Confirmados</a>', 'Cada SKU é um orçamento no Metrics, dentro do pedido. No executivo o PCP informa máquina, data e papel (pré-OP); no confirmado abre a OP.'],
        ['2', '<a href="#/comercial/faturados">Faturados</a>', 'NFs do Datasul cruzadas com a OP de cada SKU, com Pago ou A receber.'],
        ['1–2', '<a href="#/comercial/kanban">Kanban</a> e <a href="#/comercial/previsao">Previsão</a>', 'O cartão é o pedido, na etapa do SKU mais atrasado. A Previsão mostra o mês previsto e a data A performar.'],
        ['1', '<a href="#/comercial/contratos">Contratos</a> e <a href="#/comercial/clientes">Clientes</a>', 'Receita sem orçamento por setor e mês; condição de pagamento no cliente.']].map(r => `<tr><td>${r[0]}</td><td><b>${r[1]}</b></td><td>${r[2]}</td></tr>`))}</div>
      <p class="muted">Protótipo com dados de exemplo.</p></main></div>`;
  }

  // ================= COMERCIAL =================
  const pedCell = (p, s) => `${pedLink(p)}${s.kit ? `<div class="sm">${kitTag(s.kit)}</div>` : ''}`;

  function orcamentos(q) {
    const f = q.get('f') || 'abertos';
    const lst = allSkus().filter(({ s }) => f === 'todos' || (f === 'abertos' ? s.etapa === 'orcado' : f === 'ganhos' ? ['executivo', 'confirmado', 'faturado'].includes(s.etapa) : s.etapa === 'perdido'));
    return head('Orçamentos', 'Primeira etapa do fluxo comercial. Cada SKU é um orçamento no Metrics e pertence a um pedido de venda.', '<button class="btn primary" data-act="nova-sol">Nova solicitação</button>') +
      note('<b>Muda:</b> todo orçamento nasce dentro de um <b>pedido de venda</b> (o número mãe da solicitação). O Metrics continua com um orçamento por SKU; quem junta os SKUs, e os kits, é o pedido.') +
      `<div class="card"><div class="toolbar"><div class="input grow search">${ic('search')}<span>Número, pedido, descrição ou cliente</span></div><div class="seg">${[['abertos', 'Abertos'], ['ganhos', 'Ganhos'], ['perdidos', 'Perdidos'], ['todos', 'Todos']].map(([k, t]) => `<a class="${f === k ? 'on' : ''}" href="#/comercial/orcamentos?f=${k}">${t}</a>`).join('')}</div></div>
      ${table(['Orçamento Metrics', `Pedido ${tag('novo')}`, 'Cliente', 'Descrição', { t: 'Valor', num: 1 }, 'Etapa', 'Ações'], lst.map(({ p, s }) => `<tr><td><a class="id">${s.orc}</a></td><td>${pedCell(p, s)}</td><td>${esc(p.cliente)}</td><td>${esc(s.desc)}</td><td class="num">${brl(s.valor)}</td><td>${etBadge(s.etapa)}</td><td>${s.etapa === 'orcado' ? `<button class="btn sm" data-act="to-exec" data-orc="${s.orc}">Enviar para executivo</button> <button class="btn sm danger" data-act="perder" data-orc="${s.orc}">Perdido</button>` : ''}</td></tr>`))}</div>`;
  }

  function executivos() {
    const lst = allSkus().filter(({ s }) => s.etapa === 'executivo');
    const ok = s => s.pcp && s.pcp.maq && isDate(s.pcp.data) && s.pcp.papel === 'ok';
    return head('Executivos', 'Orçamentos ganhos aguardando a resposta do PCP para virar OP.') +
      note('<b>Muda:</b> no executivo o <b>PCP</b> informa, por SKU, a máquina, a data prevista e se tem o papel na data. Com isso ele abre a <b>pré-OP</b> no Metrics. Só com as três respostas o SKU pode ser confirmado e virar OP.') +
      `<div class="card">${table(['Orçamento', 'Pedido', 'Cliente · descrição', { t: 'Valor', num: 1 }, `Máquina ${tag('novo')}`, `Data prevista ${tag('novo')}`, `Papel na data ${tag('novo')}`, 'Pré-OP', 'Ações'], lst.map(({ p, s }) => `<tr><td><a class="id">${s.orc}</a></td><td>${pedCell(p, s)}</td><td>${esc(p.cliente)}<div class="sm">${esc(s.desc)}</div></td><td class="num">${brl(s.valor)}</td>
        <td><select class="input" data-pcp="maq" data-orc="${s.orc}"><option value="">—</option>${MAQS.map(m => `<option ${s.pcp.maq === m ? 'selected' : ''}>${m}</option>`).join('')}</select></td>
        <td><input class="input" style="width:118px" placeholder="dd/mm/aaaa" data-pcp="data" data-orc="${s.orc}" value="${s.pcp.data}"></td>
        <td><select class="input" data-pcp="papel" data-orc="${s.orc}"><option value="">—</option><option value="ok" ${s.pcp.papel === 'ok' ? 'selected' : ''}>Tem</option><option value="falta" ${s.pcp.papel === 'falta' ? 'selected' : ''}>Falta</option></select></td>
        <td>${s.preop ? `<span class="id">${s.preop}</span>` : '<span class="muted">aguarda PCP</span>'}</td>
        <td><button class="btn sm ${ok(s) ? 'primary' : ''}" data-act="confirmar" data-orc="${s.orc}" ${ok(s) ? '' : 'disabled title="Falta resposta do PCP"'}>Confirmar → abrir OP</button> <button class="btn sm danger" data-act="perder" data-orc="${s.orc}">Perdido</button></td></tr>`))}</div>`;
  }

  function confirmados() {
    const lst = allSkus().filter(({ s }) => s.etapa === 'confirmado');
    return head('Confirmados', 'SKUs com OP aberta no Metrics, aguardando o faturamento.') +
      note('<b>Muda:</b> ao confirmar, a pré-OP vira <b>OP</b>. A data prevista (vinda do PCP, editável) coloca o SKU no mês certo da <a href="#/comercial/previsao">Previsão</a>. O faturamento chega pelo Datasul, que cruza a NF com a OP.') +
      `<div class="card">${table(['OP', 'Pedido', 'Cliente · descrição', { t: 'Valor', num: 1 }, 'Máquina', `Previsto ${tag('novo')}`, 'Ações'], lst.map(({ p, s }) => `<tr><td><b class="id">OP ${s.op}</b><div class="sm">orç. ${s.orc} · pré-OP ${s.preop}</div></td><td>${pedCell(p, s)}</td><td>${esc(p.cliente)}<div class="sm">${esc(s.desc)}</div></td><td class="num">${brl(s.valor)}</td><td>${esc(s.pcp.maq)}</td>
        <td><input class="input" style="width:118px" value="${s.previsto}" data-prev="${s.orc}"></td>
        <td><button class="btn sm" data-act="faturar" data-orc="${s.orc}" title="No sistema real isso vem da integração do Datasul">Simular NF do Datasul</button></td></tr>`))}</div>`;
  }

  // Pedido de venda: o guarda-chuva
  function pedidos() {
    return head('Pedidos de venda', 'Cada solicitação do cliente vira um número mãe. Tudo o que nasce dela (kits, SKUs, orçamentos, OPs e NFs) fica embaixo desse número.', '<button class="btn primary" data-act="nova-sol">Nova solicitação</button>') +
      note('<b>Novo:</b> o número do pedido é criado na solicitação, pelo LogHub. O número do pedido de compra do cliente fica como referência, e o arquivo da solicitação fica anexado como evidência.') +
      `<div class="card"><div class="toolbar"><div class="input grow search">${ic('search')}<span>Número, PC do cliente ou cliente</span></div></div>
      ${table(['Pedido', 'Cliente', 'PC do cliente', 'Evidência', 'Itens', { t: 'Valor', num: 1 }, 'Etapa no Kanban', 'Andamento dos SKUs', 'Criado'], PEDIDOS.map(p => { const pr = progresso(p); const k = kitsDe(p).length; return `<tr data-href="#/comercial/pedido-de-venda/${p.num}"><td>${pedLink(p)}</td><td>${esc(p.cliente)}</td><td>${esc(p.pc) || '<span class="muted">—</span>'}</td><td>${p.evid.length ? `<span class="evid-ok">${ic('clip')}${p.evid.length}</span>` : badge('sem evidência', 'bad')}</td><td>${pr.n} SKU${pr.n > 1 ? 's' : ''}${k ? ` · ${k} kit${k > 1 ? 's' : ''}` : ''}${pr.perd ? ` <span class="muted">· ${pr.perd} perdido</span>` : ''}</td><td class="num">${brl(valorPed(p))}</td><td>${etBadge(etapaPed(p))}</td><td>${dots(p)} <span class="sm">${pr.op}/${pr.n} com OP · ${pr.fat}/${pr.n} faturado</span></td><td class="sm">${p.criado}</td></tr>`; }))}</div>`;
  }

  function pedidoDet(num) {
    const p = ped(num); if (!p) return head('Pedido não encontrado', '');
    const pr = progresso(p); const c = cli(p.cliente); const et = etapaPed(p); const trav = travando(p);
    const cell = (s, e) => {
      const i = ET.indexOf(e), si = ET.indexOf(s.etapa), now = s.etapa === e;
      if (s.etapa === 'perdido') return e === 'orcado' ? `<td><span class="id">${s.orc}</span></td>` : '<td class="muted">—</td>';
      if (i > si) return '<td class="muted">—</td>';
      const txt = ({ orcado: () => `<span class="id">${s.orc}</span><div class="sm">Metrics</div>`,
        executivo: () => s.pcp && (s.pcp.maq || s.pcp.data) ? `${s.preop ? `pré-OP ${s.preop}` : 'aguarda PCP'}<div class="sm">${esc(s.pcp.maq || '—')} · ${s.pcp.data || 'sem data'} · ${s.pcp.papel === 'ok' ? 'papel ok' : s.pcp.papel === 'falta' ? '<b class="c-bad">falta papel</b>' : 'papel ?'}</div>` : '<span class="muted">aguarda PCP</span>',
        confirmado: () => `OP ${s.op}<div class="sm">previsto ${s.previsto}</div>`,
        faturado: () => { const st = situFat(s, p); return `NF ${s.nf}<div class="sm">${st.pago ? '<span class="c-good">pago</span>' : `a receber · vence ${fd(st.prox.data)}`}</div>`; } })[e]();
      return `<td class="${now ? 'cell-now' : ''}">${txt}</td>`;
    };
    const row = (s, ind) => `<tr class="${s.etapa === 'perdido' ? 'perdido' : ''}"><td style="padding-left:${ind ? 34 : 14}px">${ind ? '<span class="tree">└</span> ' : ''}<b>${esc(s.desc)}</b><div class="sm">${etBadge(s.etapa)}</div></td>${ET.map(e => cell(s, e)).join('')}<td class="num">${brl(s.valor)}</td></tr>`;
    const kits = kitsDe(p); const soltos = p.skus.filter(s => !s.kit);
    const kitRows = kits.map(k => { const ks = p.skus.filter(s => s.kit === k); const ka = ks.filter(s => s.etapa !== 'perdido'); const datas = ka.map(s => s.previsto).filter(Boolean); const falta = ka.filter(s => !s.previsto); const ultima = datas.length ? fd(new Date(Math.max(...datas.map(x => d(x))))) : null;
      return `<tr class="kit-row"><td colspan="5">${kitTag(k)} <span class="sm">${ka.length} SKUs · sai completo · previsão do kit: ${falta.length ? `<b>aguarda ${falta.map(s => esc(s.desc)).join(', ')}</b>` : `<b>${ultima}</b> (data do último SKU)`}</span></td><td class="num"><b>${brl(sum(ka.map(s => s.valor)))}</b></td></tr>` + ks.map(s => row(s, true)).join(''); }).join('');
    return head(`Pedido de venda ${p.num}`, `${esc(p.cliente)} · criado em ${p.criado}`, `<button class="btn" data-act="add-sku" data-ped="${p.num}">+ SKU</button>`, `<div class="crumbs"><a href="#/comercial/pedido-de-venda">← Pedidos de venda</a></div>`) +
      `<div class="grid" style="grid-template-columns:2fr 1.2fr;margin-bottom:16px">
        <div class="card"><h2>Resumo</h2><div class="kv" style="margin-top:10px">
          <div><div class="k">Etapa no Kanban</div><div class="v">${etBadge(et)}<small>${et === 'faturado' ? 'todos os SKUs faturados' : `segurado por: ${trav.map(s => esc(s.desc)).join(', ')}`}</small></div></div>
          <div><div class="k">Valor</div><div class="v">${brl(valorPed(p))}<small>${pr.n} SKUs ativos${pr.perd ? ` · ${pr.perd} perdido` : ''}</small></div></div>
          <div><div class="k">Andamento</div><div class="v">${dots(p)}<small>${pr.op}/${pr.n} com OP · ${pr.fat}/${pr.n} faturado</small></div></div>
          <div><div class="k">Condição de pagamento</div><div class="v">${CONDS[c.cond].nome}<small>do cadastro do cliente</small></div></div>
          <div><div class="k">PC do cliente</div><div class="v">${esc(p.pc) || '—'}<small>referência para cruzar</small></div></div></div></div>
        <div class="card"><h2>Evidência da solicitação ${tag('novo')}</h2><p class="sub">PDF do pedido de compra, e-mail ou planilha que o cliente mandou.</p>
          <div class="evid-list">${p.evid.map(e => `<div class="evid">${ic('file')}<span>${esc(e.nome)}</span></div>`).join('') || '<div class="muted sm">Nenhum arquivo anexado.</div>'}</div>
          <label class="drop sm" style="display:block;margin-top:10px;cursor:pointer">${ic('upload')} Anexar arquivo<input type="file" data-evid="${p.num}" style="display:none"></label></div>
      </div>
      <div class="card"><h2>Itens do pedido</h2><p class="sub">Cada SKU anda sozinho pelas etapas. A etapa atual de cada um está destacada.</p>
      ${table(['Kit / SKU', 'Orçamento', 'Executivo (PCP · pré-OP)', 'Confirmado (OP)', 'Faturado (NF Datasul)', { t: 'Valor', num: 1 }], [kitRows + soltos.map(s => row(s, false)).join('')], 'ped-tbl')}</div>`;
  }

  function faturados() {
    const lst = allSkus().filter(({ s }) => s.etapa === 'faturado').map(x => ({ ...x, st: situFat(x.s, x.p) })).sort((a, b) => d(b.s.emissao) - d(a.s.emissao));
    const pago = lst.filter(x => x.st.pago), rec = lst.filter(x => !x.st.pago);
    return head('Faturados', 'Notas fiscais lidas do Datasul e ligadas à OP de cada SKU.') +
      note('<b>Novo:</b> o Datasul traz a NF, o LogHub cruza com a <b>OP</b> e dá baixa no SKU. As parcelas saem da condição de pagamento do cliente; as baixas de pagamento também vêm do Datasul.') +
      kpis([kpi('Faturado', brl(sum(lst.map(x => x.s.valor))), `${lst.length} notas`, 'c-good'), kpi('Pago', brl(sum(pago.map(x => x.s.valor)) + sum(rec.map(x => x.s.valor - x.st.aberto))), `${pago.length} notas quitadas`), kpi('A receber', brl(sum(rec.map(x => x.st.aberto))), `${rec.length} notas em aberto`, 'c-warn')]) +
      `<div class="card">${table(['NF', 'Emissão', 'OP', 'Pedido', 'Cliente · descrição', { t: 'Valor', num: 1 }, 'Condição', 'Parcelas', 'Situação'], lst.map(({ p, s, st }) => `<tr><td><b>${s.nf}</b></td><td>${s.emissao}</td><td><span class="id">OP ${s.op}</span></td><td>${pedCell(p, s)}</td><td>${esc(p.cliente)}<div class="sm">${esc(s.desc)}</div></td><td class="num">${brl(s.valor)}</td><td class="sm">${CONDS[cli(p.cliente).cond].nome}</td><td>${st.ps.map((x, i) => `<div class="sm">${i < st.pagas ? '✓' : '○'} ${fd(x.data)} · ${brl(x.valor)}</div>`).join('')}</td><td>${st.pago ? badge('Pago', 'good') : badge('A receber', 'warn')}</td></tr>`))}</div>`;
  }

  // Kanban: o cartão é o pedido, na etapa do SKU mais atrasado
  function kanban() {
    const by = e => PEDIDOS.filter(p => etapaPed(p) === e);
    const tot = a => brl(sum(a.map(valorPed)));
    const fat = by('faturado').map(p => ({ p, pago: ativos(p).every(s => situFat(s, p).pago) }));
    const pagos = fat.filter(x => x.pago), receber = fat.filter(x => !x.pago);
    const card = (p, extra = '') => { const pr = progresso(p); const k = kitsDe(p); return `<a class="kcard" href="#/comercial/pedido-de-venda/${p.num}"><div class="row"><b class="blue">${p.num}</b><span class="right sm">${brl(valorPed(p))}</span></div><div class="t">${esc(p.cliente)}</div>
      <div class="s">${pr.n} SKU${pr.n > 1 ? 's' : ''}${k.length ? ` · ${k.length} kit` : ''}${p.evid.length ? '' : ' · <b class="c-bad">sem evidência</b>'}</div>
      <div class="f">${dots(p)}<span class="muted">${pr.op}/${pr.n} OP · ${pr.fat}/${pr.n} NF</span></div>${extra}</a>`; };
    const col = (t, dot, arr, body) => `<div class="kcol"><h3><i class="dot" style="background:${dot}"></i>${t} <span class="right muted">${arr.length}</span></h3><div class="ksub">${tot(arr)}</div>${body}</div>`;
    const confExtra = p => { const ds = ativos(p).filter(s => s.etapa === 'confirmado').map(s => d(s.previsto)); const m = new Date(Math.max(...ds)); return `<span class="prev-link" data-go="#/comercial/previsao?m=${mkey(m)}">${ic('calendar')} previsto ${mshort(m)} · ${fd(m)}</span>`; };
    const holdExtra = p => { const tr = travando(p); const outros = ativos(p).length - tr.length; return outros ? `<div class="hold">segurado por ${tr.map(s => esc(s.desc)).join(', ')}</div>` : ''; };
    return head('Kanban', 'Cada cartão é um pedido de venda, na etapa do SKU mais atrasado.', `<a class="btn" href="#/comercial/previsao">${ic('calendar')} Previsão dos confirmados</a>`) +
      note('<b>Muda:</b> colunas <b>Orçado | Executivo | Confirmado | Faturado</b>, com Faturado dividido em <b>Pago</b> e <b>A receber</b>. O cartão agora é o <b>pedido</b> (número mãe): fica na etapa do SKU mais atrasado e mostra o andamento de cada SKU (bolinhas). Clique para abrir o pedido.') +
      `<div class="legend-dots">${ET.concat('perdido').map(e => `<span><i class="sd sd-${e}"></i>${ETN[e]}</span>`).join('')}</div>` +
      kpis([kpi('Orçado', tot(by('orcado')), `${by('orcado').length} pedidos`), kpi('Executivo', tot(by('executivo')), `${by('executivo').length} pedidos`, 'c-blue'), kpi('Confirmado', tot(by('confirmado')), `${by('confirmado').length} a faturar`, 'c-warn'), kpi('Faturado', tot(by('faturado')), `${pagos.length} pagos · ${receber.length} a receber`, 'c-good')]) +
      `<div class="kanban k4">
        ${col('Orçado', '#9aa3ad', by('orcado'), by('orcado').map(p => card(p, holdExtra(p))).join(''))}
        ${col('Executivo', '#1d6fb8', by('executivo'), by('executivo').map(p => card(p, holdExtra(p))).join(''))}
        ${col('Confirmado', '#e0a43a', by('confirmado'), by('confirmado').map(p => card(p, confExtra(p))).join(''))}
        <div class="kcol kfat"><h3><i class="dot" style="background:#2e9e5b"></i>Faturado <span class="right muted">${fat.length}</span></h3><div class="ksub">${tot(by('faturado'))}</div>
          <div class="kfat-in"><div><div class="ksubh">Pago <span class="muted">${pagos.length}</span></div>${pagos.map(x => card(x.p)).join('') || '<div class="muted sm">—</div>'}</div>
          <div><div class="ksubh">A receber <span class="muted">${receber.length}</span></div>${receber.map(x => { const ab = ativos(x.p).map(s => situFat(s, x.p)).filter(st => !st.pago); const prox = new Date(Math.min(...ab.map(st => st.prox.data))); return card(x.p, `<div class="f"><span class="muted">${CONDS[cli(x.p.cliente).cond].nome}</span><span class="badge warn">vence ${fd(prox)}</span></div>`); }).join('') || '<div class="muted sm">—</div>'}</div></div></div>
      </div>`;
  }

  // Previsão: SKUs confirmados (kits juntos, na data do último SKU) e contratos; a performar pela condição do cliente
  function previstos() {
    const out = [];
    PEDIDOS.forEach(p => {
      const cond = cli(p.cliente).cond;
      ativos(p).filter(s => !s.kit && s.etapa === 'confirmado').forEach(s => out.push({ tipo: 'Pedido', id: p.num, cliente: p.cliente, desc: s.desc, valor: s.valor, previsto: d(s.previsto), cond }));
      kitsDe(p).forEach(k => { const ks = ativos(p).filter(s => s.kit === k); const conf = ks.filter(s => s.etapa === 'confirmado'); if (!conf.length) return; const falta = ks.filter(s => !['confirmado', 'faturado'].includes(s.etapa));
        out.push({ tipo: 'Pedido', id: p.num, cliente: p.cliente, desc: `${k} · ${conf.length} de ${ks.length} SKUs`, valor: sum(conf.map(s => s.valor)), previsto: new Date(Math.max(...conf.map(s => d(s.previsto)))), cond, kit: true, falta: falta.map(s => s.desc) }); });
    });
    Object.entries(CONTRATOS).forEach(([setor, lst]) => lst.forEach(c => Object.entries(c.meses).forEach(([k, v]) => { const [y, m] = k.split('-').map(Number); out.push({ tipo: 'Contrato', id: setor, cliente: c.cliente, desc: `Contrato ${setor}`, valor: v, previsto: new Date(y, m - 1, 1), cond: cli(c.cliente).cond, mesInteiro: true }); })));
    return out.map(p => ({ ...p, ps: parcelas(p.valor, p.mesInteiro ? fimMes(p.previsto) : p.previsto, p.cond) }));
  }
  function previsao(q) {
    const all = previstos().filter(p => p.previsto >= new Date(2026, 11, 1));
    const meses = [...new Set(all.map(p => mkey(p.previsto)))].sort().slice(0, 4);
    const foco = q.get('m');
    const recebe = {}; all.forEach(p => p.ps.forEach(x => { const k = mkey(x.data); recebe[k] = (recebe[k] || 0) + x.valor; }));
    const mesAtual = mkey(HOJE);
    const idl = p => p.tipo === 'Contrato' ? `<b class="blue">${p.id}</b>` : `<a class="blue id" href="#/comercial/pedido-de-venda/${p.id}">${p.id}</a>`;
    const card = p => `<div class="kcard ${p.tipo === 'Contrato' ? 'kctr' : ''}"><div class="row">${idl(p)}<span class="right sm">${brl(p.valor)}</span></div><div class="t">${esc(p.cliente)}</div><div class="s">${p.kit ? kitTag(p.desc) : esc(p.desc)}</div>
      ${p.falta && p.falta.length ? `<div class="hold">aguarda ${p.falta.map(esc).join(', ')}: a data pode mudar</div>` : ''}
      <div class="f"><span class="muted">previsto ${p.mesInteiro ? 'no mês' : fd(p.previsto)}</span><span class="chip">${CONDS[p.cond].nome}</span></div>
      <div class="aperf">${ic('calendar')} a performar: ${p.ps.map(x => `<b>${fd(x.data)}</b>${p.ps.length > 1 ? ` <span class="muted">${brl(x.valor)}</span>` : ''}`).join(' · ')}</div></div>`;
    const cols = meses.map(k => { const its = all.filter(p => mkey(p.previsto) === k); return `<div class="kcol ${foco === k ? 'kfoco' : ''}"><h3>${mlabel(k)} <span class="right muted">${its.length}</span></h3><div class="ksub">previsto ${brl(sum(its.map(p => p.valor)))} · recebe no mês ${brl(recebe[k] || 0)}</div>${its.map(card).join('')}</div>`; }).join('');
    const rows = all.sort((a, b) => a.previsto - b.previsto).map(p => `<tr><td>${p.tipo === 'Contrato' ? badge('Contrato', 'gray') : badge('Pedido')} ${idl(p)}</td><td>${esc(p.cliente)}<div class="sm">${esc(p.desc)}${p.falta && p.falta.length ? ` · <b class="c-bad">aguarda ${p.falta.map(esc).join(', ')}</b>` : ''}</div></td><td class="num">${brl(p.valor)}</td><td>${p.mesInteiro ? MESL[p.previsto.getMonth()] + '/' + p.previsto.getFullYear() : fd(p.previsto)}</td><td>${CONDS[p.cond].nome}</td><td>${p.ps.map(x => `<div><b>${fd(x.data)}</b> <span class="muted">${brl(x.valor)}</span></div>`).join('')}</td></tr>`);
    return head('Previsão', 'Os confirmados no mês em que estão previstos para faturar, e quando cada um vira dinheiro pela condição de pagamento do cliente.', `<a class="btn" href="#/comercial/kanban">${ic('kanban')} Voltar ao Kanban</a>`) +
      note('<b>Novo:</b> cada SKU confirmado entra no mês da sua data prevista. <b>Kits entram juntos</b>, na data do último SKU, porque saem completos. A condição de pagamento do cliente sobre essa data dá a coluna <b>A performar</b>. Contratos entram no mês do contrato, contado do fim do mês.') +
      kpis([kpi('Previsto em dezembro', brl(sum(all.filter(p => mkey(p.previsto) === mesAtual).map(p => p.valor))), 'pedidos + contratos'), kpi('Previsto nos próximos meses', brl(sum(all.filter(p => mkey(p.previsto) > mesAtual).map(p => p.valor))), `${all.length} lançamentos`, 'c-blue'), kpi('A performar em janeiro', brl(recebe['2027-01'] || 0), 'pagamentos que caem em janeiro', 'c-good'), kpi('A performar em fevereiro', brl(recebe['2027-02'] || 0), 'pagamentos que caem em fevereiro', 'c-good')]) +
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
      note('<b>Muda:</b> cada cliente ganha a <b>condição de pagamento</b>. Ela define quando o faturado vira Pago ou A receber, e a data A performar na Previsão.') +
      `<div class="card"><div class="toolbar"><div class="input grow search">${ic('search')}<span>Buscar</span></div></div>${table(['Código', 'Nome', 'CNPJ/CPF', `Condição de pagamento ${tag('novo')}`, 'Situação'], CLIENTES.map((c, i) => `<tr><td>${c.cod}</td><td>${esc(c.nome)}</td><td>${c.cnpj}</td><td><select class="input" data-cond="${i}">${Object.entries(CONDS).map(([k, v]) => `<option value="${k}" ${k === c.cond ? 'selected' : ''}>${v.nome}</option>`).join('')}</select></td><td>${badge('Ativo', 'good')}</td></tr>`))}</div>`;
  }

  const stub = t => head(t, '') + '<div class="stub">Tela do LogHub de hoje, sem mudança nesta etapa.</div>';

  // ---------- roteador ----------
  function render() {
    const raw = location.hash.replace(/^#/, '') || '/';
    const [path, qs] = raw.split('?'); const q = new URLSearchParams(qs || '');
    const [mod, page, id] = path.split('/').filter(Boolean);
    const app = $('#app');
    if (!mod) { app.innerHTML = home() + protoBar(); return; }
    if (!MODS[mod]) { location.hash = '#/'; return; }
    const R = { comercial: { orcamentos, executivos, confirmados, 'pedido-de-venda': q2 => id ? pedidoDet(id) : pedidos(q2), faturados, kanban, previsao, contratos, clientes } };
    const fn = (R[mod] || {})[page];
    const item = MODS[mod].nav.find(n => Array.isArray(n) && n[0] === page);
    app.innerHTML = layout(mod, page, fn ? fn(q) : stub(item ? item[1] : 'LogHub')) + protoBar();
    window.scrollTo(0, 0);
  }
  const protoBar = () => `<div class="proto-bar"><span>Protótipo · LogHub de hoje + etapas 1 e 2 · dados de exemplo</span><button data-act="toggle-new">${document.body.classList.contains('hide-new') ? 'Mostrar' : 'Ocultar'} marcas</button></div>`;
  try { if (localStorage.getItem('hideNew') === '1') document.body.classList.add('hide-new'); } catch (e) {}

  const findSku = orc => { for (const p of PEDIDOS) { const s = p.skus.find(x => x.orc === orc); if (s) return { p, s }; } return {}; };

  // ---------- eventos ----------
  document.addEventListener('click', e => {
    const t = e.target;
    const close = t.closest('[data-close]'); if (close && (close.dataset.close !== 'bg' || t === close)) { closeModal(); return; }
    const go = t.closest('[data-go]'); if (go) { e.preventDefault(); location.hash = go.dataset.go; return; }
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
      // pedido / SKU
      if (a === 'nova-sol') { modal(`<h3>Nova solicitação</h3><p class="muted">Cria o número mãe do pedido. Os SKUs entram em seguida, cada um com seu orçamento.</p>
        <div class="field"><label>Cliente</label><select class="input" id="sol-cli">${CLIENTES.map(c => `<option>${esc(c.nome)}</option>`).join('')}</select></div>
        <div class="field"><label>Nº do pedido de compra do cliente (opcional)</label><input class="input" id="sol-pc" placeholder="ex.: PC 90012"></div>
        <div class="field"><label>Evidência (PDF do PC, e-mail, planilha)</label><input class="input" type="file" id="sol-evid"></div>
        <div class="foot"><button class="btn" data-close="x">Cancelar</button><button class="btn primary" data-act="sol-ok">Criar pedido 2026-0${SEQ.ped}</button></div>`); return; }
      if (a === 'sol-ok') { const f = $('#sol-evid').files[0]; const num = `2026-0${SEQ.ped++}`; PEDIDOS.unshift({ num, cliente: $('#sol-cli').value, pc: $('#sol-pc').value.trim(), evid: f ? [{ nome: f.name }] : [], criado: fd(HOJE), skus: [] }); closeModal(); location.hash = `#/comercial/pedido-de-venda/${num}`; toast(`Pedido ${num} criado`); return; }
      if (a === 'add-sku') { const p = ped(act.dataset.ped); const ks = kitsDe(p); modal(`<h3>Novo SKU no pedido ${p.num}</h3><p class="muted">No sistema real o SKU vem da calculadora (digital ou plana) e gera um orçamento no Metrics.</p>
        <div class="field"><label>Descrição</label><input class="input" id="sku-desc" placeholder="ex.: Livro de Química"></div>
        <div class="field"><label>Valor (R$)</label><input class="input" id="sku-val" placeholder="ex.: 25000"></div>
        <div class="field"><label>Kit</label><select class="input" id="sku-kit"><option value="">Sem kit (avulso)</option>${ks.map(k => `<option>${esc(k)}</option>`).join('')}<option value="__novo">+ Novo kit…</option></select></div>
        <div class="field"><label>Nome do novo kit</label><input class="input" id="sku-kitnovo" placeholder="só se escolheu “Novo kit”"></div>
        <div class="foot"><button class="btn" data-close="x">Cancelar</button><button class="btn primary" data-act="sku-ok" data-ped="${p.num}">Adicionar e orçar</button></div>`); return; }
      if (a === 'sku-ok') { const p = ped(act.dataset.ped); const desc = $('#sku-desc').value.trim() || 'Novo SKU'; const val = Number($('#sku-val').value.replace(/\./g, '').replace(',', '.')) || 0; let kit = $('#sku-kit').value; if (kit === '__novo') kit = $('#sku-kitnovo').value.trim() || 'Novo kit'; p.skus.push(sk(SEQ.orc++, desc, val, 'orcado', { kit: kit || null })); closeModal(); render(); toast('SKU adicionado e orçado'); return; }
      if (a === 'to-exec') { const { s } = findSku(+act.dataset.orc); s.etapa = 'executivo'; s.pcp = { maq: '', data: '', papel: '' }; toast(`Orçamento ${s.orc} enviado para executivo: aguarda PCP`); render(); return; }
      if (a === 'perder') { const { s } = findSku(+act.dataset.orc); s.etapa = 'perdido'; toast(`Orçamento ${s.orc} perdido; o resto do pedido segue`); render(); return; }
      if (a === 'confirmar') { const { s } = findSku(+act.dataset.orc); if (act.disabled) return; s.etapa = 'confirmado'; s.op = SEQ.op++; s.previsto = s.pcp.data; toast(`Pré-OP ${s.preop} virou OP ${s.op}`); render(); return; }
      if (a === 'faturar') { const { s } = findSku(+act.dataset.orc); s.etapa = 'faturado'; s.nf = String(SEQ.nf++); s.emissao = fd(HOJE); s.pago = []; toast(`NF ${s.nf} cruzada com a OP ${s.op}`); render(); return; }
    }
    const row = t.closest('tr[data-href]'); if (row && !t.closest('a,button,input,select')) { location.hash = row.dataset.href; }
  });
  document.addEventListener('change', e => {
    const t = e.target;
    if (t.matches('input.cell')) { const c = CONTRATOS[S.setor][+t.dataset.ci]; const v = Number(t.value.replace(/\./g, '').replace(',', '.')); if (v) c.meses[t.dataset.k] = v; else delete c.meses[t.dataset.k]; toast('Gravado'); render(); }
    if (t.matches('[data-cond]')) { CLIENTES[+t.dataset.cond].cond = t.value; toast('Condição de pagamento gravada'); }
    if (t.matches('[data-prev]')) { const { s } = findSku(+t.dataset.prev); if (isDate(t.value)) { s.previsto = t.value; toast('Data prevista gravada'); } else toast('Use dd/mm/aaaa'); }
    if (t.matches('[data-pcp]')) { const { s } = findSku(+t.dataset.orc); s.pcp[t.dataset.pcp] = t.value; if (!s.preop && s.pcp.maq && isDate(s.pcp.data)) { s.preop = SEQ.preop++; toast(`PCP respondeu: pré-OP ${s.preop} aberta no Metrics`); } render(); }
    if (t.matches('[data-evid]')) { const f = t.files[0]; if (f) { ped(t.dataset.evid).evid.push({ nome: f.name }); toast('Evidência anexada'); render(); } }
  });
  window.addEventListener('hashchange', () => { S.modMenu = false; render(); });
  render();
})();
