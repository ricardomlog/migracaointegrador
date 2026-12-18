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
  P.lock = '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>';
  const ic = n => `<svg viewBox="0 0 24 24" class="ico">${P[n] || ''}</svg>`;

  // ---------- datas ----------
  const HOJE = new Date(2026, 11, 17);
  const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const MESL = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const d = s => { const [dd, mm, yy] = s.split('/').map(Number); return new Date(yy, mm - 1, dd); };
  const fd = dt => `${String(dt.getDate()).padStart(2, '0')}/${String(dt.getMonth() + 1).padStart(2, '0')}/${dt.getFullYear()}`;
  const mkey = dt => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
  const mlabel = k => { const [y, m] = k.split('-').map(Number); return `${MESL[m - 1]} de ${y}`; };
  const mshort = dt => `${MES[dt.getMonth()]}/${String(dt.getFullYear()).slice(2)}`;
  const isDate = s => /^\d{2}\/\d{2}\/\d{4}$/.test(s || '');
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
  // Cadastro completo do cliente: guarda-chuva (grupo, matriz e filiais), marcas, códigos, fiscal e documentos
  const CLI_EXTRA = {
    '5184': { grupo: 'Grupo Arco', marcas: ['Arco', 'Selo Didático', 'Selo Literário'], filiais: [['68.941.590/0002-71', 'Centro de distribuição'], ['68.941.590/0003-52', 'Escritório comercial']], regime: 'Lucro Real', fiscal: 'Regular', cnd: '30/04/2027', metrics: 'MT-0412', reps: ['R-014'], ends: [['Centro de distribuição', 'Endereço de exemplo do CD · cadastro da Logística'], ['Escritório comercial', 'Endereço de exemplo do escritório · cadastro da Logística']],
      contatos: [{ nome: 'Paula Nogueira', cargo: 'Gerente de produção gráfica', papel: 'Decisor', email: 'paula.nogueira@arco.com.br', tel: '(11) 3000-1200', principal: true }, { nome: 'Rafael Costa', cargo: 'Comprador', papel: 'Compras', email: 'rafael.costa@arco.com.br', tel: '(11) 3000-1245' }],
      docs: [['Contrato de fornecimento 2026–2027', 'Contrato', '12/01/2026'], ['Aditivo de preço · ciclo 2027', 'Contrato', '03/11/2026'], ['Cartão CNPJ', 'Cadastro', '12/01/2026'], ['Certidão negativa de débitos', 'Fiscal', '30/10/2026']] },
    '3302': { grupo: 'Grupo Somos', marcas: ['Saraiva'], filiais: [['02.541.982/0002-35', 'Depósito']], ends: [['Depósito', 'Endereço de exemplo do depósito · cadastro da Logística']], regime: 'Lucro Real', docs: [['Contrato de fornecimento 2026', 'Contrato', '20/02/2026']] },
    '2410': { marcas: ['Araribá'], regime: 'Lucro Real' },
    '7713': { regime: 'Lucro Real' },
    '9120': { regime: 'Simples Nacional', fiscal: 'Com pendência', cnd: '' },
    '8810': { regime: 'Simples Nacional' },
    '4402': { regime: 'Lucro Real', docs: [['Contrato EZPAY 2027', 'Contrato', '01/12/2026']] },
  };
  const info = c => { const x = CLI_EXTRA[c.cod] || (CLI_EXTRA[c.cod] = {}); const def = { grupo: '', marcas: [], filiais: [], ends: [], regime: 'Lucro Presumido', fiscal: 'Regular', cnd: '30/06/2027', datasul: c.cod, metrics: 'MT-' + c.cod, docs: [], contatos: [], reps: [] }; Object.keys(def).forEach(k => { if (x[k] === undefined) x[k] = def[k]; }); return x; };
  const REGIMES = ['Simples Nacional', 'MEI', 'Lucro Presumido', 'Lucro Real'];
  const PAPEIS = ['Decisor', 'Compras', 'Editorial', 'Financeiro', 'Produção', 'Outro'];
  // Representantes da base do Metrics (exemplo)
  const REPS = [
    { cod: 'R-011', nome: 'Carlos Andrade', regiao: 'SP Capital', email: 'carlos.andrade@rep.logprint.com.br' },
    { cod: 'R-014', nome: 'Fernanda Lopes', regiao: 'Sul', email: 'fernanda.lopes@rep.logprint.com.br' },
    { cod: 'R-022', nome: 'Marcelo Pires', regiao: 'Nordeste', email: 'marcelo.pires@rep.logprint.com.br' },
    { cod: 'R-031', nome: 'Juliana Prado', regiao: 'MG e Centro-Oeste', email: 'juliana.prado@rep.logprint.com.br' },
  ];

  // Negócios do fluxo comercial: orçado → executivo → confirmado → faturado
  const MAQS = ['XL106', 'XL75', 'HP Indigo 100K', 'Jet Press 750S'];

  // ---------- pedidos: número mãe › kit › SKU ----------
  // Cada SKU = 1 orçamento no Metrics. etapa: orcado | executivo | confirmado | faturado | perdido
  const sk = (orc, desc, valor, etapa, extra = {}) => ({ orc, desc, valor, etapa, kit: null, pcp: null, preop: null, op: null, previsto: null, nf: null, emissao: null, pago: [], ...extra });
  const PEDIDOS = [
    { num: 'GRUPO-19', cliente: 'Somos Educação - Saraiva', pc: 'PC 77230', evid: [{ nome: 'PC_77230_Somos.pdf' }], criado: '15/12/2026', skus: [sk(391, 'Caderno de atividades 5º ano', 14108.76, 'executivo', { pcp: { maq: '', data: '', papel: '' } })] },
    { num: 'GRUPO-18', cliente: 'Panini Brasil Ltda', pc: '', evid: [{ nome: 'email-solicitacao-12-12.pdf' }], criado: '14/12/2026', skus: [sk(390, 'Homem-Aranha · edição especial', 16475.40, 'orcado')] },
    { num: 'GRUPO-17', cliente: 'J. A. BALBINO SERVICOS GRAFICOS', pc: 'PC 3021', evid: [], criado: '14/12/2026', skus: [sk(389, 'Catálogo de produtos', 15706.20, 'orcado')] },
    { num: 'GRUPO-15', cliente: 'Somos Educação - Saraiva', pc: 'PC 77104', evid: [{ nome: 'PC_77104_Somos.pdf' }], criado: '11/12/2026', skus: [
      sk(377, 'Livro Ensino Médio Biologia', 58900, 'confirmado', { pcp: { maq: 'XL106', data: '15/01/2027', papel: 'ok' }, preop: 9088, op: 55110, previsto: '15/01/2027' }),
      sk(378, 'Atlas geográfico', 21300, 'perdido')] },
    { num: 'GRUPO-14', cliente: 'Arco Editorial Eireli', pc: 'PC 88731', evid: [{ nome: 'PC_88731_Arco.pdf' }], criado: '08/12/2026', skus: [
      sk(381, 'Livro de Biologia', 62400, 'confirmado', { pcp: { maq: 'XL106', data: '12/01/2027', papel: 'ok' }, preop: 9101, op: 55120, previsto: '12/01/2027' }),
      sk(382, 'Caderno de atividades', 41800, 'confirmado', { pcp: { maq: 'XL75', data: '14/01/2027', papel: 'ok' }, preop: 9102, op: 55121, previsto: '14/01/2027' }),
      sk(383, 'Encarte', 9600, 'confirmado', { pcp: { maq: 'HP Indigo 100K', data: '15/01/2027', papel: 'ok' }, preop: 9103, op: 55122, previsto: '15/01/2027' }),
      sk(384, 'Marcador de página', 3200, 'faturado', { pcp: { maq: 'HP Indigo 100K', data: '10/12/2026', papel: 'ok' }, preop: 9104, op: 55123, previsto: '10/12/2026', nf: '421900', emissao: '10/12/2026' })] },
    { num: 'GRUPO-10', cliente: 'ADJI MENSWEAR', pc: '', evid: [{ nome: 'pedido-whatsapp.png' }], criado: '09/12/2026', skus: [sk(375, 'Capitão América · tag e etiqueta', 8240, 'executivo', { pcp: { maq: '', data: '', papel: '' } })] },
    { num: 'GRUPO-08', cliente: 'Editora Moderna', pc: 'PC 4410-22', evid: [{ nome: 'PC_4410-22_Moderna.pdf' }], criado: '01/12/2026', skus: [
      sk(370, 'Araribá Mais Ciências 8º ano', 88410, 'confirmado', { pcp: { maq: 'XL106', data: '22/12/2026', papel: 'ok' }, preop: 9071, op: 55101, previsto: '22/12/2026' }),
      sk(369, 'Araribá Mais Ciências 7º ano', 85760, 'faturado', { pcp: { maq: 'XL106', data: '02/12/2026', papel: 'ok' }, preop: 9070, op: 55100, previsto: '02/12/2026', nf: '421388', emissao: '02/12/2026' })] },
    { num: 'GRUPO-07', cliente: 'Editora Littere', pc: 'PC 1190', evid: [{ nome: 'PC_1190_Littere.pdf' }, { nome: 'planilha-13-itens.xlsx' }], criado: '28/11/2026', skus: [
      sk(361, 'Coleção Ler e Contar · vol. 1 a 5', 40000, 'confirmado', { pcp: { maq: 'XL75', data: '05/02/2027', papel: 'ok' }, preop: 9060, op: 55095, previsto: '05/02/2027' }),
      sk(362, 'Coleção Ler e Contar · vol. 6 a 10', 35085, 'confirmado', { pcp: { maq: 'XL75', data: '05/02/2027', papel: 'ok' }, preop: 9061, op: 55096, previsto: '05/02/2027' }),
      sk(363, 'Manual do professor', 35000, 'confirmado', { pcp: { maq: 'Jet Press 750S', data: '20/01/2027', papel: 'ok' }, preop: 9062, op: 55097, previsto: '20/01/2027' })] },
    { num: 'GRUPO-04', cliente: 'TOYOTA DO BRASIL LTDA', pc: 'PO 7700123', evid: [{ nome: 'PO_7700123_Toyota.pdf' }], criado: '04/11/2026', skus: [
      sk(331, 'Manual do proprietário', 41200, 'confirmado', { pcp: { maq: 'Jet Press 750S', data: '28/12/2026', papel: 'ok' }, preop: 9020, op: 55060, previsto: '28/12/2026' }),
      sk(332, 'Guia de garantia', 12940, 'faturado', { pcp: { maq: 'HP Indigo 100K', data: '10/11/2026', papel: 'ok' }, preop: 9021, op: 55061, previsto: '10/11/2026', nf: '420912', emissao: '10/11/2026', pago: ['08/12/2026'] })] },
    { num: 'GRUPO-03', cliente: 'Panini Brasil Ltda', pc: 'PC 5518', evid: [{ nome: 'PC_5518_Panini.pdf' }], criado: '20/10/2026', skus: [sk(310, 'Álbum de figurinhas', 22880, 'faturado', { pcp: { maq: 'XL106', data: '05/11/2026', papel: 'ok' }, preop: 8990, op: 55020, previsto: '05/11/2026', nf: '420700', emissao: '05/11/2026', pago: ['05/12/2026'] })] },
    { num: 'GRUPO-02', cliente: 'Arco Editorial Eireli', pc: 'PC 87990', evid: [{ nome: 'PC_87990_Arco.pdf' }], criado: '06/10/2026', skus: [sk(301, 'Avaliação diagnóstica 9º ano', 48300, 'faturado', { pcp: { maq: 'XL106', data: '20/10/2026', papel: 'ok' }, preop: 8970, op: 55001, previsto: '20/10/2026', nf: '420455', emissao: '20/10/2026', pago: ['30/11/2026'] })] },
  ];
  const linka = (p, s) => { s.cliente = p.cliente; s.grupo = p.num; s.desde = s.desde || p.criado; s.maqOrc = s.maqOrc || (s.pcp && s.pcp.maq) || MAQS[s.orc % MAQS.length]; if (s.pcp && !s.pcp.maq) s.pcp.maq = s.maqOrc; return s; };
  PEDIDOS.forEach(p => p.skus.forEach(s => linka(p, s)));
  const SEQ = { ped: 20, orc: 392, preop: 9105, op: 55124, nf: 421950 };

  const ET = ['orcado', 'executivo', 'confirmado', 'faturado'];
  const ETN = { orcado: 'Orçado', executivo: 'Executivo', confirmado: 'Confirmado', faturado: 'Faturado', perdido: 'Perdido' };
  const ativos = p => p.skus.filter(s => s.etapa !== 'perdido');
  const etapaPed = p => { const a = ativos(p); return a.length ? ET[Math.min(...a.map(s => ET.indexOf(s.etapa)))] : 'perdido'; };
  const valorPed = p => sum(ativos(p).map(s => s.valor));
  const kitsDe = p => [...new Set(p.skus.map(s => s.kit).filter(Boolean))];
  const ped = num => PEDIDOS.find(p => p.num === num);
  const pronto = s => s.etapa === 'executivo' && s.pcp && s.pcp.maq && isDate(s.pcp.data) && s.pcp.papel === 'ok';
  // só vira pedido de venda quando tem ao menos um orçamento aprovado (executivo em diante)
  const aprovado = p => p.skus.some(s => ['confirmado', 'faturado'].includes(s.etapa));
  const pedUrl = p => aprovado(p) ? `#/comercial/pedido-de-venda/${p.num}` : `#/comercial/grupo/${p.num}`;
  const allSkus = () => PEDIDOS.flatMap(p => p.skus.map(s => ({ p, s })));
  const progresso = p => { const a = ativos(p); return { n: a.length, op: a.filter(s => s.op).length, fat: a.filter(s => s.etapa === 'faturado').length, perd: p.skus.length - a.length }; };
  // quem segura o pedido: os SKUs na etapa mais atrasada
  const travando = p => ativos(p).filter(s => s.etapa === etapaPed(p));
  // Implantação do pedido: condição negociada (parte do cadastro, confirmada ou alterada), entrega e CNPJ de faturamento por SKU
  const condDe = p => p.cond || cli(p.cliente).cond;
  const endsDe = p => { const x = info(cli(p.cliente)); return x.ends.length ? x.ends : [['Endereço da matriz', 'endereço do cadastro do cliente']]; };
  // Entregas vêm da proposta (Logística); com 2+ entregas, uma nota por entrega com a quantidade de cada frete
  const tirDe = s => s.tiragem || Math.max(300, Math.round(s.valor / 11 / 100) * 100);
  const entregasDe = (p, s) => s.entregas || [{ end: p.end || 0, qtd: tirDe(s) }];
  const notasDe = (p, s) => { const c0 = cli(p.cliente).cnpj; const en = entregasDe(p, s); if (en.length > 1) return en.map(e => ({ cnpj: e.cnpj || s.cnpj || c0, qtd: e.qtd, end: e.end, trav: true })); return s.notas || [{ cnpj: s.cnpj || c0, qtd: tirDe(s) }]; };
  // Histórico do pedido: tudo o que movimentou, por área
  const AREAS = ['Comercial', 'PCP', 'Produção', 'Logística', 'Financeiro'];
  const OCORR = ['Atraso', 'Falta de papel', 'Problema na produção', 'Entrega', 'Pagamento', 'Observação'];
  const histDe = p => {
    if (p.log) return p.log;
    const L = [], e = (dt, area, txt, alerta) => L.push({ dt, area, txt, alerta: !!alerta, quem: 'sistema', i: L.length });
    e(p.criado, 'Comercial', `GRUPO criado${p.pc ? ' · ' + p.pc : ''}`);
    p.evid.forEach(x => e(p.criado, 'Comercial', `Evidência anexada: ${x.nome}`));
    p.skus.forEach(s => {
      e(s.desde, 'Comercial', `Orçamento ${s.orc} (${s.desc}) criado no Metrics`);
      if (s.etapa === 'perdido') e(s.desde, 'Comercial', `Orçamento ${s.orc} (${s.desc}) marcado como perdido`, 1);
      if (s.pcp && s.etapa !== 'orcado' && s.etapa !== 'perdido') {
        e(s.desde, 'Comercial', `Orçamento ${s.orc} (${s.desc}) enviado para executivo`);
        if (s.pcp.data) e(s.desde, 'PCP', `${s.desc}: ${s.pcp.maq}, data prevista ${s.pcp.data}`);
        if (s.pcp.papel === 'falta') e(s.desde, 'PCP', `${s.desc}: falta papel${s.pcp.papelPrev ? ', chega ' + s.pcp.papelPrev : ''}`, 1);
        if (s.preop) e(s.desde, 'PCP', `Pré-OP ${s.preop} aberta no Metrics (empenha o papel)`);
      }
      if (s.op) e(s.desde, 'Produção', `OP ${s.op} aberta · previsto ${s.previsto}`);
      if (s.nf) e(s.emissao, 'Financeiro', `NF ${s.nf} do Datasul cruzada com a OP ${s.op}`);
      (s.pago || []).forEach(dt => e(dt, 'Financeiro', `Parcela da NF ${s.nf} paga`));
    });
    p.log = L.sort((a, b) => d(b.dt) - d(a.dt) || b.i - a.i); return p.log;
  };
  const logPed = (p, area, txt, alerta) => { if (!p) return; histDe(p).unshift({ dt: fd(HOJE), hr: new Date().toTimeString().slice(0, 5), area, txt, alerta: !!alerta, quem: 'ricardo.mattos@logprint.com.br' }); };
  // Desfazer o pedido ou voltar SKU para orçamento: com usuário, motivo e liberação por permissão
  const aplicaAlt = (p, r, aprov) => { const alvo = r.orc ? p.skus.filter(x => x.orc === r.orc) : ativos(p).filter(x => ['executivo', 'confirmado'].includes(x.etapa)); alvo.forEach(x => { x.etapa = 'orcado'; x.pcp = null; x.preop = null; x.op = null; x.previsto = null; }); r.status = 'aplicado'; r.aprov = aprov ? `liberado por ${aprov}` : 'usuário com permissão'; logPed(p, 'Comercial', `${r.acao} · motivo: ${r.motivo}`, true); };
  PEDIDOS.find(p => p.num === 'GRUPO-14').skus[0].entregas = [{ end: 0, qtd: 3500 }, { end: 1, qtd: 2200 }];
  PEDIDOS.forEach(histDe);

  // Contratos: entrada manual por setor → cliente → mês e valor (R$)
  const CONTRATOS = {
    'EZPAY': [{ cliente: 'Claro S.A.', meses: { '2027-01': 1000, '2027-02': 1000, '2027-03': 1100 } }],
    'Transacional': [{ cliente: 'Banco Exemplo S.A.', meses: { '2026-12': 410000, '2027-01': 410000, '2027-02': 430000 } }],
    'Simulados': [{ cliente: 'Rede de Ensino Exemplo', meses: { '2027-02': 96000, '2027-03': 96000 } }],
  };
  const AGORA = new Date(), MES_ATUAL = String(AGORA.getMonth() + 1).padStart(2, '0'), ANO_ATUAL = String(AGORA.getFullYear());
  const S = { fcSem: 'S51', fcSeg: null, fcAno: 2026, fcAte: 11, bpF: { seg: '', tec: '', st: '', resp: '' }, hArea: '', modMenu: false, setor: 'EZPAY', ano: 2027, kCli: '', kDeM: MES_ATUAL, kDeA: ANO_ATUAL, kAteM: MES_ATUAL, kAteA: ANO_ATUAL, pv: 'kanban', kv: null, kTab: 'orcado', perfil: 'comercial', cTab: 'comercial', cCod: '', cOpen: {}, cArq: false, perm: 'usuario' };

  // ---------- peças ----------
  const tag = t => t ? `<span class="tag-new tag-${t === 'novo' ? 'nov' : 'int'}">${t}</span>` : '';
  const note = html => `<div class="new-note">${ic('alert')}<div>${html}</div></div>`;
  const head = (title, sub, actions = '', pre = '') => `${pre}<div class="page-head"><div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div>${actions ? `<div class="actions">${actions}</div>` : ''}</div>`;
  const table = (cols, rows) => `<div class="tbl-wrap"><table><thead><tr>${cols.map(c => `<th class="${c.num ? 'num' : ''}">${c.t ?? c}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
  const kpi = (k, v, dsc = '', color = '') => `<div class="stat"><div class="k2">${k}</div><div class="v ${color}">${v}</div><div class="d">${dsc}</div></div>`;
  const kpis = (arr, cols) => `<div class="grid" style="grid-template-columns:${cols || `repeat(${arr.length},minmax(0,1fr))`};gap:${cols ? 12 : 16}px;margin-bottom:16px">${arr.join('')}</div>`;
  const badge = (s, cls = '') => `<span class="badge ${cls}">${esc(s)}</span>`;
  const etBadge = e => badge(ETN[e], { orcado: 'gray', executivo: '', confirmado: 'warn', faturado: 'good', perdido: 'bad' }[e]);
  const pedLink = p => `<a class="id" href="${pedUrl(p)}">${p.num}</a>${aprovado(p) ? '' : ' <span class="sm muted">em orçamento</span>'}`;
  const kitTag = k => k ? `<span class="kit-tag">${ic('box')}${esc(k)}</span>` : '';
  const dots = p => `<span class="sdots">${p.skus.map(s => `<i class="sd sd-${s.etapa}" title="${esc(s.desc)}: ${ETN[s.etapa]}"></i>`).join('')}</span>`;
  function toast(msg) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2400); }
  function modal(html) { $('#modal-root').innerHTML = `<div class="modal-bg" data-close="bg"><div class="modal">${html}</div></div>`; }
  function closeModal() { $('#modal-root').innerHTML = ''; }

  // ---------- módulos (LogHub de hoje) ----------
  const MODS = {
    financeiro: { nome: 'Financeiro', icon: 'chart', desc: 'Faturamento, margens e assistente financeiro.', nav: [['relatorio-de-faturamento', 'Relatório de faturamento', 'chart'], ['assistente', 'Assistente financeiro', 'chat']] },
    producao: { nome: 'Produção', icon: 'printer', desc: 'Programação e capacidade das impressoras.', nav: [['programacao-de-impressao', 'Programação de impressão', 'printer']] },
    comercial: { nome: 'Comercial', icon: 'brief', desc: 'Clientes, orçamentos e pedidos até a confirmação.', nav: [
      'novo', 'sep', ['orcamentos', 'Orçamentos', 'file', 'muda'], ['pedido-de-venda', 'Pedido de venda', 'cart', 'novo'],
      'g:Acompanhamento', ['kanban', 'Kanban', 'kanban', 'muda'], ['previsao', 'Previsão', 'calendar', 'novo', 'sub'], ['a-performar', 'A performar', 'calendar', 'novo', 'sub sub2'],
      'g:Entradas sem orçamento', ['contratos', 'Contratos', 'file', 'novo'],
      'sep', ['clientes', 'Clientes', 'users', 'muda']] },
    planejamento: { nome: 'Planejamento', icon: 'chart', desc: 'Key Account, BP, S&OP e Conselho.', nav: [
      ['key-account', 'Key Account', 'target', 'novo'], ['bp', 'BP', 'chart', 'novo'], ['sop', 'S&OP', 'calendar', 'novo'], ['conselho', 'Conselho', 'users', 'novo']] },
    admin: { nome: 'Administração', icon: 'shield', desc: 'Usuários, permissões, integrações, laminações, logística, papéis e calculadora digital.', nav: [
      ['usuarios', 'Usuários', 'users'], ['permissoes', 'Permissões', 'key'], ['integracoes', 'Integrações', 'plug'], ['laminacoes', 'Laminações', 'layers'], ['logistica', 'Logística', 'truck'],
      ['papeis', 'Papéis', 'file'], ['de-para', 'De/para da Nora', 'swap'], ['programacao-de-impressao', 'Importar programação de impressão', 'upload'], ['referencia-de-precos', 'Referência de preços', 'chart'], ['calculadora-digital', 'Calculadora digital', 'calc']] },
    debug: { nome: 'Debug', icon: 'bug', desc: 'Ferramentas de diagnóstico para superadmin.', nav: [['cotacoes-nora', 'Cotações Nora', 'bug']] },
  };
  const firstPage = k => MODS[k].nav.find(n => Array.isArray(n))[0];
  function layout(modKey, pageKey, body) {
    const m = MODS[modKey];
    const nav = m.nav.map(n => n === 'novo' ? `<a href="#/${modKey}/novo-orcamento" class="btn primary nav-new">+ Novo orçamento</a>` : n === 'sep' ? '<div class="sep"></div>' : typeof n === 'string' ? `<div class="group">${n.slice(2)}</div>` :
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
  const pedCell = (p, s) => `${pedLink(p)}${s.kit ? `<div class="sm">${kitTag(s.kit)}</div>` : ''}`;

  function orcamentos(q) {
    const f = q.get('f') || 'abertos';
    const lst = allSkus().filter(({ s }) => f === 'todos' || (f === 'abertos' ? s.etapa === 'orcado' : f === 'ganhos' ? ['executivo', 'confirmado', 'faturado'].includes(s.etapa) : s.etapa === 'perdido'));
    return head('Orçamentos', 'Primeira etapa do fluxo comercial. Cada SKU é um orçamento no Metrics e pertence a um GRUPO do LogHub, mesmo quando está sozinho.', '<button class="btn primary" data-act="nova-sol">Novo orçamento</button>') +
      note('<b>Muda:</b> o orçamento fica como o LogHub entrega hoje: todo orçamento já nasce num <b>GRUPO</b>, mesmo sozinho. O GRUPO é o número mãe e é ele o cartão do Kanban. Para ir a executivo não há exigência: a proposta é só consulta e a evidência ainda não é pedida. A <b>evidência</b> (PDF do pedido de compra, e-mail) é obrigatória na <b>implantação do pedido</b>, quando o cliente aprova (tudo ou parte) e o GRUPO vira pedido de venda com o mesmo número.') +
      `<div class="card"><div class="toolbar"><div class="input grow search">${ic('search')}<span>Número, pedido, descrição ou cliente</span></div><div class="seg">${[['abertos', 'Abertos'], ['ganhos', 'Ganhos'], ['perdidos', 'Perdidos'], ['todos', 'Todos']].map(([k, t]) => `<a class="${f === k ? 'on' : ''}" href="#/comercial/orcamentos?f=${k}">${t}</a>`).join('')}</div></div>
      ${table(['Orçamento Metrics', 'Cliente', 'Descrição', { t: 'Valor', num: 1 }, 'Etapa', 'Ações'], lst.map(({ p, s }) => `<tr class="click" data-href="#/comercial/orcamentos/${s.orc}"><td><a class="id" href="#/comercial/orcamentos/${s.orc}">${s.orc}</a></td><td>${esc(p.cliente)}</td><td>${esc(s.desc)}</td><td class="num">${brl(s.valor)}</td><td>${etBadge(s.etapa)}</td><td>${s.etapa === 'orcado' ? `<button class="btn sm" data-act="to-exec" data-orc="${s.orc}">Enviar para executivo</button> <button class="btn sm danger" data-act="perder" data-orc="${s.orc}">Perdido</button>` : ''}</td></tr>`))}</div>`;
  }

  // Orçamento: a tela de hoje do LogHub (passo a passo até a proposta), com o GRUPO mãe no topo
  const ETAPAS_ORC = [['especificacao', 'Especificação'], ['tecnologia', 'Escolha da tecnologia'], ['logistica', 'Logística'], ['demonstrativo', 'Demonstrativo'], ['ajuste', 'Ajuste de proposta'], ['proposta', 'Proposta']];
  const TECS = { 'XL106': 'Offset', 'XL75': 'Offset', 'HP Indigo 100K': 'Digital', 'Jet Press 750S': 'Digital' };
  function orcamentoDet(orc, q) {
    const { p, s } = findSku(+orc); if (!s) return head('Orçamento não encontrado', '');
    const et = q.get('etapa') || 'proposta'; const ix = ETAPAS_ORC.findIndex(e => e[0] === et);
    const travado = s.etapa !== 'orcado' || true; const ganho = ['executivo', 'confirmado', 'faturado'].includes(s.etapa);
    const tir = s.tiragem || Math.max(300, Math.round(s.valor / 11 / 100) * 100); const unit = s.valor / tir;
    const maq = s.maqOrc; const tec = TECS[maq] || 'Digital';
    const outros = p.skus.filter(x => x !== s); const kitIrmaos = s.kit ? p.skus.filter(x => x.kit === s.kit && x !== s) : [];
    const url = e => `#/comercial/orcamentos/${s.orc}?etapa=${e}`;
    const stepper = `<div class="stepper">${ETAPAS_ORC.map(([k, t], i) => `${i ? `<div class="step-line done"></div>` : ''}<a class="step ${i < ix ? 'done' : i === ix ? 'cur' : ''} ${i <= 4 && i !== ix ? 'done' : ''}" href="${url(k)}"><span class="dot">${i !== ix && i <= 4 ? '✓' : i + 1}</span><span class="lbl">${t}</span></a>`).join('')}</div>`;
    const escolhido = `<div class="chosen"><div><div class="sm muted">Escolhido na etapa Escolha da tecnologia</div><b>${nf(tir, 0)} ex.</b> · ${tec} · ${esc(maq)}</div><a class="right sm" href="${url('tecnologia')}">Trocar na etapa 2</a></div>`;
    const sol = `<div class="sol-band">${ic('cart')}<div><b>${aprovado(p) ? 'Pedido de venda' : 'GRUPO'} <a href="#/comercial/grupo/${p.num}">${p.num}</a></b> ${tag('novo')} · ${esc(p.cliente)}${s.kit ? ` · ${kitTag(s.kit)}` : ''}<div class="sm muted">${outros.length ? `Este orçamento é 1 de ${p.skus.length} SKUs do GRUPO${kitIrmaos.length ? `; no kit também: ${kitIrmaos.map(x => `<a href="#/comercial/orcamentos/${x.orc}">${esc(x.desc)}</a>`).join(', ')}` : ''}.` : 'Único orçamento deste GRUPO.'} Evidência: ${p.evid.length ? p.evid.map(e => esc(e.nome)).join(', ') : 'pedida na implantação do pedido'}</div></div></div>`;
    const lista = (t, rows) => `<div class="spec-sec"><div class="spec-t">${t}</div>${rows.map(([k, v]) => `<div class="spec-r"><span>${k}</span><b>${v}</b></div>`).join('')}</div>`;
    const comp = [['Papel', .26, '#2a9d8f'], ['Tinta', .20, '#4c7a9b'], ['Matéria-prima', .007, '#8d6e63'], ['Transformação', .13, '#6c757d'], ['Impostos', .092, '#b07d4f'], ['Custos de venda', .09, '#c9a27e'], ['Margem', .204, '#7a8b3c']];
    const body = {
      especificacao: () => `<div class="grid" style="grid-template-columns:360px 1fr;align-items:start"><div class="card"><h2>Especificações</h2>
        ${lista('Projeto', [['Cliente', esc(p.cliente)], [`GRUPO`, `<a href="#/comercial/grupo/${p.num}">${p.num}</a>`], ['Origem', 'Especificar produto'], ['Tiragens', nf(tir, 0)], ['Atualizado', `${s.desde} 14:03`]])}
        ${lista('Produto', [['Composição', 'Livro'], ['Tipo', 'Livro'], ['Formato', '205 × 275 mm']])}
        ${lista('Capa', [['Papel', 'Cartão LI Supremo Alta Alvura 250 g'], ['Cores', '4/4']])}
        ${lista('Miolo', [['Papel', 'Offset Alta Alvura 90 g'], ['Páginas', String(Math.round(unit * 12 / 4) * 4 || 64)], ['Cores', '4/4']])}
        ${lista('Acabamento', [['Acabamento', 'PUR']])}
        ${lista('Condições', [['Pagamento', CONDS[condDe(p)].nome]])}</div>
        <div><div class="card"><h2>Especificado no LogHub</h2><p class="sub">Como foi enviado ao iQuote em ${s.desde} 12:26 (orçamento ${s.orc}).</p><ul class="sm"><li>Capa: Cartão › Cartão LI · 250 g · 4×4</li><li>Miolo: Offset · 90 g · 4×4</li></ul></div>
        <div class="card"><h2>Histórico de envios ao iQuote</h2><div class="evid" style="display:block"><b>H-${String(s.orc * 7919).slice(-5)}</b> ${badge('Orçado', 'good')}<div class="sm muted">Metrics: Calculado · PriceService · ricardo.mattos@logprint.com.br · ${s.desde} 12:26</div><div class="sm">Orçamento ${s.orc} · total <b>${brl(s.valor * 1.067)}</b> · unitário ${brl(unit * 1.067)}</div></div></div></div></div>`,
      tecnologia: () => { const ops = Object.keys(TECS).map(m => ({ m, f: m === maq ? 1 : { 'XL106': 1.067, 'XL75': 1.12, 'HP Indigo 100K': 3.39, 'Jet Press 750S': 1.85 }[m] })).sort((a, b) => a.f - b.f);
        return `<div class="card"><h2>Escolha da tecnologia</h2><p class="sub">O LogHub indica a vencedora. Marque, em cada tiragem, a tecnologia que vai para a proposta.</p>
        <div class="grid" style="grid-template-columns:repeat(4,minmax(0,1fr))">${ops.map(o => `<div class="tec ${o.m === maq ? 'on' : ''}"><div class="row"><b>${esc(o.m)} <span class="muted">(${TECS[o.m].toLowerCase()})</span></b>${o.m === maq ? '<span class="right">' + badge('Vencedora', 'gray') + ' ' + badge('Na proposta') + '</span>' : ''}</div><div class="tec-v">${brl(s.valor * o.f)}</div><div class="sm muted">${brl(unit * o.f)} por exemplar</div><div class="sm muted">Custo ${brl(s.valor * o.f * .796)}</div></div>`).join('')}</div>
        <div class="chosen" style="margin-top:14px"><div><div class="sm muted">Na proposta</div><b>${nf(tir, 0)} ex.</b> · ${esc(maq)} · ${brl(s.valor)} (${brl(unit)}/un)</div></div>
        <p class="sm muted">${s.etapa === 'orcado' ? 'A máquina escolhida aqui é a que vai para o executivo e para o PCP.' : 'O orçamento não está em aberto: a tecnologia não pode mais ser trocada.'}</p></div>`; },
      logistica: () => `${escolhido}<div class="card"><h2>Logística</h2><p class="sub">Quem paga o frete e onde entregar.</p><div class="kv"><div><div class="k">Frete</div><div class="v"><div class="seg">${['FOB', 'CIF'].map(v => `<button class="${(p.frete || 'FOB') === v ? 'on' : ''}">${v}</button>`).join('')}</div></div></div><div><div class="k">Local de entrega</div><div class="v">${entregasDe(p, s).map(e => `${esc(endsDe(p)[e.end][0])} · ${nf(e.qtd, 0)} ex.`).join('<br>')}<small>endereços do cadastro do cliente</small></div></div><div><div class="k">Frete cotado</div><div class="v">—<small>FOB: o cliente retira</small></div></div></div></div>`,
      demonstrativo: () => `${escolhido}<div class="card"><h2>Composição do preço</h2><p class="sub">${tec} · ${esc(maq)} em ${nf(tir, 0)} exemplares: o custo por parte e o que se soma até o preço.</p>
        <div class="compbar">${comp.map(([k, f, c]) => `<i style="flex:${f};background:${c}" title="${k}"></i>`).join('')}</div>
        <div class="grid" style="grid-template-columns:repeat(7,minmax(0,1fr));gap:8px">${comp.map(([k, f, c]) => `<div class="stat"><div class="k2"><i class="dot" style="background:${c}"></i> ${k}</div><div class="v" style="font-size:16px">${brl(s.valor * f)}</div></div>`).join('')}</div></div>
        <div class="card"><div class="row"><div><div class="sm muted">DEMONSTRATIVO DO CÁLCULO</div><h2 style="margin:2px 0">${nf(tir, 0)} exemplares</h2><div class="sm muted">Tabela de custos do Metrics versão 714, vigente desde 12/12/2026.</div></div><div class="right" style="text-align:right"><div class="sm muted">PREÇO TOTAL</div><div class="tec-v c-blue">${brl(s.valor)}</div><div class="sm muted">${brl(unit)} por exemplar</div></div></div></div>`,
      ajuste: () => `${escolhido}<div class="card"><h2>Ajuste de proposta</h2><p class="sub">Ajuste o preço de cada tiragem. O preço aplicado vale na proposta.</p>
        ${kpis([kpi('Margem', '25,0%', 'calculado 25,0%', 'c-good'), kpi('Lucro na tiragem', brl(s.valor * .204), `${tec} · ${esc(maq)}`, 'c-good'), kpi('Preço total', brl(s.valor), 'igual ao calculado'), kpi('Por exemplar', brl(unit), 'calculado ' + brl(unit))])}
        <div class="field"><label>Novo preço total (R$)</label><div class="row" style="gap:8px"><input class="input" style="flex:1" value="${nf(s.valor)}" ${s.etapa !== 'orcado' ? 'disabled' : ''}><button class="btn primary" ${s.etapa !== 'orcado' ? 'disabled' : ''}>Aplicar ajuste</button></div></div>
        <p class="sm muted">${s.etapa !== 'orcado' ? 'Orçamento travado pela proposta emitida: destrave para ajustar o preço.' : ''}</p></div>
        <div class="card"><h2>Referência histórica de preço</h2><p class="sub">O preço comparado com itens parecidos que já fecharam ou perderam, com o histórico de ${esc(p.cliente)}.</p><b class="c-good">Seu preço está 6% abaixo da mediana dos itens compatíveis.</b></div>`,
      proposta: () => `${escolhido}<div class="card"><div class="row"><div><h2>Proposta</h2><p class="sub">O preço de cada tiragem marcada na etapa Escolha da tecnologia, na tecnologia marcada.</p></div><button class="btn primary right" disabled>Emitir PDF</button></div>
        <div class="alert">O orçamento está travado pela proposta v1. Para emitir uma nova versão, destrave, faça as alterações e emita de novo.</div>
        ${table([{ t: 'Tiragem', num: 1 }, 'Processo', 'Frete', { t: 'Por exemplar', num: 1 }, { t: 'Total', num: 1 }, { t: 'Margem', num: 1 }], [`<tr><td class="num"><b>${nf(tir, 0)}</b></td><td>${tec} · ${esc(maq)}</td><td>FOB</td><td class="num">${brl(unit)}</td><td class="num"><b>${brl(s.valor)}</b></td><td class="num">25,0%</td></tr>`])}
        <h3 style="margin:16px 0 8px;font-size:14px">Propostas emitidas</h3>
        ${table(['Versão', 'Emitida', 'Tiragens', 'Validade', 'PDF'], [`<tr><td><b>v1</b></td><td>${s.desde} 14:03<div class="sm muted">Ricardo Mattos</div></td><td>${nf(tir, 0)} · ${brl(s.valor)}</td><td>${fd(addDays(d(s.desde), 15))}</td><td><button class="btn sm">Baixar PDF</button></td></tr>`])}</div>`,
    }[et]();
    const acoes = s.etapa === 'orcado' ? `<button class="btn">Destravar</button> <button class="btn" data-act="to-exec" data-orc="${s.orc}">Gerar executivo</button> <button class="btn ghost c-bad" data-act="perder" data-orc="${s.orc}">Perdido</button>` : `<a class="btn" href="#/comercial/grupo/${p.num}">Ver ${aprovado(p) ? 'pedido de venda' : 'solicitação'}</a>`;
    const prev = ETAPAS_ORC[ix - 1], next = ETAPAS_ORC[ix + 1];
    return `<div class="crumbs"><a href="#/comercial/orcamentos">Orçamentos</a><a href="#/comercial/grupo/${p.num}">${p.num}</a><span>${s.orc}</span></div>` +
      head(`Orçamento ${s.orc} ${etBadge(s.etapa === 'orcado' ? 'orcado' : s.etapa)} ${badge('Travado', 'gray')}`, esc(s.desc), acoes) +
      (s.etapa === 'orcado' ? '<p class="sm" style="color:#b7791f;margin:-10px 0 12px">Não dá para especificar: orçamento travado pela proposta emitida. Destrave para reespecificar.</p>' : '') +
      sol + stepper + body +
      `<div class="row" style="margin-top:16px;border-top:1px solid var(--border);padding-top:14px">${prev ? `<a class="btn" href="${url(prev[0])}">Voltar</a>` : '<span></span>'}${next ? `<a class="btn primary right" href="${url(next[0])}">Continuar</a>` : ''}</div>`;
  }

  function orcadoLista(f = () => true) {
    const lst = allSkus().filter(({ p, s }) => s.etapa === 'orcado' && f(p));
    return note('<b>Muda:</b> orçamentos em aberto, um por SKU no Metrics. Clique para abrir o orçamento com o passo a passo da proposta.') +
      `<div class="card">${table(['Orçamento Metrics', 'Cliente · descrição', { t: 'Valor', num: 1 }, 'Desde', 'Ações'], lst.length ? lst.map(({ p, s }) => `<tr class="click" data-href="#/comercial/orcamentos/${s.orc}"><td><a class="id" href="#/comercial/orcamentos/${s.orc}">${s.orc}</a></td><td>${esc(p.cliente)}<div class="sm">${esc(s.desc)}</div></td><td class="num">${brl(s.valor)}</td><td class="sm">${s.desde}</td><td><button class="btn sm" data-act="to-exec" data-orc="${s.orc}">Enviar para executivo</button> <button class="btn sm danger" data-act="perder" data-orc="${s.orc}">Perdido</button></td></tr>`) : ['<tr><td colspan="5" class="muted" style="text-align:center;padding:24px">Nenhum orçamento em aberto.</td></tr>'])}</div>`;
  }

  function executivos(f = () => true) {
    const lst = allSkus().filter(({ p, s }) => s.etapa === 'executivo' && f(p));
    const ok = s => s.pcp && s.pcp.maq && isDate(s.pcp.data) && s.pcp.papel === 'ok';
    const pcp = S.perfil === 'pcp', dis = pcp ? '' : 'disabled title="Só o perfil PCP edita"';
    return '' +
      note('<b>Muda:</b> a <b>máquina vem travada com a do orçamento</b>; o PCP informa a data prevista e se tem o papel na data. Se falta papel, informa a <b>previsão de chegada do papel</b>. Com máquina e data ele abre a <b>pré-OP</b> no Metrics. Só quem tem a permissão <b>PCP</b> edita esses campos.') +
      `<div class="card"><div class="toolbar"><span class="muted">Ver como</span><div class="seg"><button data-act="perfil" data-v="comercial" class="${pcp ? '' : 'on'}">Comercial</button><button data-act="perfil" data-v="pcp" class="${pcp ? 'on' : ''}">PCP</button></div><span class="muted sm">${pcp ? 'Permissão PCP: pode responder data e papel.' : 'Sem permissão PCP: só leitura das respostas.'}</span></div>${table(['Orçamento', 'Pedido', 'Cliente · descrição', { t: 'Valor', num: 1 }, `Máquina ${tag('novo')}`, `Data prevista ${tag('novo')}`, `Papel na data ${tag('novo')}`, 'Pré-OP', 'Ações'], lst.map(({ p, s }) => `<tr><td><a class="id">${s.orc}</a></td><td>${pedCell(p, s)}</td><td>${esc(p.cliente)}<div class="sm">${esc(s.desc)}</div></td><td class="num">${brl(s.valor)}</td>
        <td><b>${esc(s.maqOrc)}</b><div class="sm">do orçamento</div></td>
        <td><input class="input" style="width:118px" placeholder="dd/mm/aaaa" data-pcp="data" data-orc="${s.orc}" value="${s.pcp.data}" ${dis}></td>
        <td><select class="input" data-pcp="papel" data-orc="${s.orc}" ${dis}><option value="">—</option><option value="ok" ${s.pcp.papel === 'ok' ? 'selected' : ''}>Tem</option><option value="falta" ${s.pcp.papel === 'falta' ? 'selected' : ''}>Falta</option></select>${s.pcp.papel === 'falta' ? `<div class="sm" style="margin:6px 0 4px">Previsão do papel</div><input class="input" style="width:118px" placeholder="dd/mm/aaaa" data-pcp="papelPrev" data-orc="${s.orc}" value="${s.pcp.papelPrev || ''}" ${dis}>` : ''}</td>
        <td>${s.preop ? `<span class="id">${s.preop}</span>` : '<span class="muted">aguarda PCP</span>'}</td>
        <td><button class="btn sm ${ok(s) ? 'primary' : ''}" data-act="confirmar" data-orc="${s.orc}" ${ok(s) ? '' : 'disabled title="Falta resposta do PCP"'}>Confirmar → abrir OP</button> <button class="btn sm danger" data-act="perder" data-orc="${s.orc}">Perdido</button></td></tr>`))}</div>`;
  }

  function confirmados(f = () => true) {
    const lst = allSkus().filter(({ p, s }) => s.etapa === 'confirmado' && f(p));
    return '' +
      note('<b>Muda:</b> ao confirmar, a pré-OP vira <b>OP</b>. A data prevista (vinda do PCP, editável) coloca o SKU no mês certo da <a href="#/comercial/previsao">Previsão</a>. O faturamento chega pelo Datasul, que cruza a NF com a OP.') +
      `<div class="card">${table(['OP', 'Pedido', 'Cliente · descrição', { t: 'Valor', num: 1 }, 'Máquina', `Previsto ${tag('novo')}`, 'Ações'], lst.map(({ p, s }) => `<tr><td><b class="id">OP ${s.op}</b><div class="sm">orç. ${s.orc} · pré-OP ${s.preop}</div></td><td>${pedCell(p, s)}</td><td>${esc(p.cliente)}<div class="sm">${esc(s.desc)}</div></td><td class="num">${brl(s.valor)}</td><td>${esc(s.pcp.maq)}</td>
        <td><input class="input" style="width:118px" value="${s.previsto}" data-prev="${s.orc}"></td>
        <td><button class="btn sm" data-act="faturar" data-orc="${s.orc}" title="No sistema real isso vem da integração do Datasul">Simular NF do Datasul</button></td></tr>`))}</div>`;
  }

  // Pedido de venda: o guarda-chuva
  function pedidos() {
    return head('Pedidos de venda', 'Só orçamentos aprovados. O GRUPO vira pedido de venda na implantação: o cliente aprova (tudo ou parte), a evidência é anexada e os itens viram OP. O número continua o do GRUPO.') +
      note('<b>Novo:</b> GRUPOs ainda em orçamento ou executivo ficam em <a href="#/comercial/orcamentos">Orçamentos</a>. Aqui só entram os implantados. O número do pedido de compra do cliente fica como referência, e a evidência é obrigatória para implantar.') +
      `<div class="card"><div class="toolbar"><div class="input grow search">${ic('search')}<span>Número, PC do cliente ou cliente</span></div></div>
      ${table(['Pedido', 'Cliente', 'PC do cliente', 'Evidência', 'Itens', { t: 'Valor', num: 1 }, 'Etapa no Kanban', 'Andamento dos SKUs', 'Criado'], PEDIDOS.filter(aprovado).map(p => { const pr = progresso(p); const k = kitsDe(p).length; return `<tr data-href="#/comercial/pedido-de-venda/${p.num}"><td>${pedLink(p)}</td><td>${esc(p.cliente)}</td><td>${esc(p.pc) || '<span class="muted">—</span>'}</td><td>${p.evid.length ? `<span class="evid-ok">${ic('clip')}${p.evid.length}</span>` : badge('sem evidência', 'bad')}</td><td>${pr.n} SKU${pr.n > 1 ? 's' : ''}${k ? ` · ${k} kit${k > 1 ? 's' : ''}` : ''}${pr.perd ? ` <span class="muted">· ${pr.perd} perdido</span>` : ''}</td><td class="num">${brl(valorPed(p))}</td><td>${etBadge(etapaPed(p))}</td><td>${dots(p)} <span class="sm">${pr.op}/${pr.n} com OP · ${pr.fat}/${pr.n} faturado</span></td><td class="sm">${p.criado}</td></tr>`; }))}</div>`;
  }

  function pedidoDet(num) {
    const p = ped(num); if (!p) return head('Pedido não encontrado', '');
    const pr = progresso(p); const c = cli(p.cliente); const et = etapaPed(p); const trav = travando(p);
    const cell = (s, e) => {
      const i = ET.indexOf(e), si = ET.indexOf(s.etapa), now = s.etapa === e;
      if (s.etapa === 'perdido') return e === 'orcado' ? `<td><span class="id">${s.orc}</span></td>` : '<td class="muted">—</td>';
      if (i > si) return '<td class="muted">—</td>';
      const txt = ({ orcado: () => `<a class="id" href="#/comercial/orcamentos/${s.orc}">${s.orc}</a><div class="sm">Metrics</div>`,
        executivo: () => s.pcp && (s.pcp.maq || s.pcp.data) ? `${s.preop ? `pré-OP ${s.preop}` : 'aguarda PCP'}<div class="sm">${esc(s.pcp.maq || '—')} · ${s.pcp.data || 'sem data'} · ${s.pcp.papel === 'ok' ? 'papel ok' : s.pcp.papel === 'falta' ? `<b class="c-bad">falta papel</b>${s.pcp.papelPrev ? ' · chega ' + s.pcp.papelPrev : ''}` : 'papel ?'}</div>` : '<span class="muted">aguarda PCP</span>',
        confirmado: () => `OP ${s.op}<div class="sm">previsto ${s.previsto}</div>`,
        faturado: () => { const st = situFat(s, p); return `NF ${s.nf}<div class="sm">${st.pago ? '<span class="c-good">pago</span>' : `a receber · vence ${fd(st.prox.data)}`}</div>`; } })[e]();
      return `<td class="${now ? 'cell-now' : ''}">${txt}</td>`;
    };
    const row = (s, ind) => `<tr class="${s.etapa === 'perdido' ? 'perdido' : ''}"><td style="padding-left:${ind ? 34 : 14}px">${ind ? '<span class="tree">└</span> ' : ''}<b>${esc(s.desc)}</b><div class="sm">${etBadge(s.etapa)}</div></td>${ET.map(e => cell(s, e)).join('')}<td class="num">${brl(s.valor)}</td></tr>`;
    const kits = kitsDe(p); const soltos = p.skus.filter(s => !s.kit);
    const kitRows = kits.map(k => { const ks = p.skus.filter(s => s.kit === k); const ka = ks.filter(s => s.etapa !== 'perdido'); const datas = ka.map(s => s.previsto).filter(Boolean); const falta = ka.filter(s => !s.previsto); const ultima = datas.length ? fd(new Date(Math.max(...datas.map(x => d(x))))) : null;
      return `<tr class="kit-row"><td colspan="5">${kitTag(k)} <span class="sm">${ka.length} SKUs · sai completo · previsão do kit: ${falta.length ? `<b>aguarda ${falta.map(s => esc(s.desc)).join(', ')}</b>` : `<b>${ultima}</b> (data do último SKU)`}</span></td><td class="num"><b>${brl(sum(ka.map(s => s.valor)))}</b></td></tr>` + ks.map(s => row(s, true)).join(''); }).join('');
    const apr = aprovado(p);
    const x = info(c), ends = endsDe(p), cnpjs = [[c.cnpj, 'Matriz']].concat(x.filiais);
    const nfat = (p.fatModo || 'total') === 'sku' ? sum(ativos(p).map(s => notasDe(p, s).length)) : sum(ativos(p).filter(s => entregasDe(p, s).length > 1).map(s => entregasDe(p, s).length)) + (ativos(p).some(s => entregasDe(p, s).length <= 1) ? (p.fatModo === 'dividir' ? 2 : 1) : 0);
    const fr = p.frete || 'FOB';
    const usos = ends.map((e, i) => ({ e, its: ativos(p).flatMap(s => entregasDe(p, s).filter(o => o.end === i).map(o => `${esc(s.desc)} · ${nf(o.qtd, 0)} ex.`)) })).filter(u => u.its.length);
    const optC = v => cnpjs.map(f => `<option value="${f[0]}" ${f[0] === v ? 'selected' : ''}>${esc(f[1])} · ${f[0]}</option>`).join('');
    const fatCol = ativos(p).map(s => { const ns = notasDe(p, s), tir = tirDe(s), trav = ns[0].trav, fz = !!s.nf;
      return `<div class="fat-sku"><div class="row"><b class="sm">${esc(s.desc)}</b><span class="right sm muted">${nf(tir, 0)} ex.</span></div>
        ${ns.map((n, i) => `<div class="fat-r"><span class="sm muted">Nota ${i + 1}${trav ? `<br>${esc(ends[n.end][0])}` : ''}</span><select class="input" data-ncnpj="${s.orc}" data-i="${i}" ${fz ? 'disabled title="Já faturado"' : ''}>${optC(n.cnpj)}</select><input class="input num" data-nqtd="${s.orc}" value="${nf(n.qtd, 0)}" ${trav || i > 0 || fz || ns.length < 2 ? 'disabled' : ''}></div>`).join('')}
        <div class="sm muted">${fz ? 'Já faturado.' : trav ? `${ns.length} entregas na proposta: uma nota por entrega, com a quantidade de cada frete.` : ns.length > 1 ? `A nota 2 fica com o restante. <button class="btn sm ghost" data-act="njoin" data-orc="${s.orc}">Juntar em uma nota</button>` : `<button class="btn sm" data-act="nsplit" data-orc="${s.orc}">Dividir em 2 notas</button>`}</div></div>`; }).join('');
    const fatLbl = v => v === c.cnpj ? 'matriz' : ((cnpjs.find(f => f[0] === v) || [])[1] || v);
    const fm = p.fatModo || 'total', cnpjP = p.fatCnpj || c.cnpj, cnpjs2 = p.fatCnpjs || [cnpjP, cnpjP];
    const travS = ativos(p).filter(s => entregasDe(p, s).length > 1), livS = ativos(p).filter(s => entregasDe(p, s).length <= 1);
    const q1 = s => { const v = (p.fatDiv || {})[s.orc]; return v == null ? Math.round(tirDe(s) / 2) : v; };
    const gOf = s => (p.fatGrp || {})[s.orc] || (livS.length > 1 && livS.indexOf(s) === livS.length - 1 ? 2 : 1);
    const travL = travS.map(s => `<div class="fat-line"><span>${esc(s.desc)}</span><span class="sm c-warn">${entregasDe(p, s).length} notas · uma por entrega</span></div>`).join('');
    const FOPTS = [['total', 'Nota única'], ['sku', 'Nota por SKU'], ['dividir', 'Dividir em 2 notas']];
    const fatOpts = `<details class="fat-more"><summary class="sm">Outras opções</summary><div class="fat-opts">${FOPTS.filter(o => o[0] !== fm).map(o => `<button class="btn sm ghost" data-act="fat-modo" data-ped="${p.num}" data-v="${o[0]}">${o[1]}</button>`).join('')}${fm === 'total' ? `<button class="btn sm ghost" data-act="fat-cnpj" data-ped="${p.num}">Trocar CNPJ</button>` : ''}</div></details>`;
    const semSku = '<div class="muted sm">Nenhum SKU ativo.</div>';
    const fatBody = fatOpts + (fm === 'sku' ? (fatCol || semSku)
      : fm === 'dividir' ? (livS.length ? `<div class="fat-sku">${[1, 2].map(i => `<div class="fat-r" style="grid-template-columns:minmax(0,.6fr) minmax(0,2fr)"><b class="sm">Nota ${i}</b><select class="input" data-fgcnpj="${p.num}" data-i="${i - 1}">${optC(cnpjs2[i - 1])}</select></div>`).join('')}</div>
        <div class="fat-div fat-div-h"><span>Tudo dividido em 2 notas</span><span class="num">Nota 1</span><span class="num">Nota 2</span></div>
        ${livS.map(s => `<div class="fat-div"><span class="sm">${esc(s.desc)}<br><span class="muted">${nf(tirDe(s), 0)} ex.</span></span><input class="input num" data-fdiv="${p.num}" data-orc="${s.orc}" value="${nf(q1(s), 0)}" ${s.nf ? 'disabled title="Já faturado"' : ''}><span class="sm num">${nf(tirDe(s) - q1(s), 0)}</span></div>`).join('')}` : '') + travL
      : `<div class="lockv">${ic('file')}Nota única · ${cnpjP === c.cnpj ? 'Matriz' : esc(fatLbl(cnpjP))} ${cnpjP}</div>${p.fatCnpjEdit ? `<select class="input" style="width:100%;margin-top:6px" data-fcnpjp="${p.num}">${optC(cnpjP)}</select>` : ''}${livS.map(s => `<div class="fat-line"><span>${esc(s.desc)}</span><span class="sm muted">${nf(tirDe(s), 0)} ex.</span></div>`).join('') || (travS.length ? '' : semSku)}${travL}`);
    const fatFoot = { total: 'Padrão: uma nota com todos os SKUs no CNPJ principal da conta.', sku: 'Uma nota para cada SKU; cada uma escolhe o CNPJ e pode ser dividida.', dividir: 'O pedido todo vai em duas notas: escolha o CNPJ de cada uma e quanto de cada SKU vai na nota 1; a nota 2 fica com o restante.' }[fm] + (travS.length ? ' SKUs com 2 ou mais entregas sempre saem com uma nota por entrega.' : '');
    const fatResumo = `<div class="lockv">${ic('file')}Faturamento único · Matriz ${c.cnpj}</div>
      ${ativos(p).map(s => { const ns = notasDe(p, s); return `<div class="fat-line"><span>${esc(s.desc)}</span><span class="sm ${ns.length > 1 || ns[0].cnpj !== c.cnpj ? 'c-warn' : 'muted'}">${ns.length > 1 ? `${ns.length} notas${ns[0].trav ? ' · uma por entrega' : ''}` : `1 nota · ${esc(fatLbl(ns[0].cnpj))}`}</span></div>`; }).join('') || '<div class="muted sm">Nenhum SKU ativo.</div>'}
      <button class="btn sm" style="margin-top:8px" data-act="fat-edit" data-ped="${p.num}">Dividir em 2 notas ou trocar CNPJ</button>`;
    const implant = `<div class="card"><div class="card-head"><div><h2>Implantação do pedido ${tag('novo')}</h2><p class="sub" style="margin:0">O que vale para todas as etapas: condição e frete travados na proposta, as entregas e as notas de cada SKU.</p></div></div>
      <div class="impl">
        <div><div class="ksubh"><span>Condição negociada</span>${badge('da proposta', 'gray')}</div>
          <div class="lockv">${ic('lock')}${CONDS[condDe(p)].nome}</div>
          <div class="sm muted" style="margin-top:6px">Cadastro do cliente: ${CONDS[c.cond].nome}${condDe(p) !== c.cond ? ' · <b class="c-warn">negociada diferente na proposta</b>' : ''}. Cada condição tem custo e muda o preço: para mudar, mude na proposta. Vale para Faturado, Previsão e A performar.</div></div>
        <div><div class="ksubh"><span>Entrega e frete</span>${badge('da proposta', 'gray')}</div>
          <div class="lockv">${ic('lock')}Frete ${fr}</div>
          ${usos.map(u => `<div class="ent"><b>${esc(u.e[0])}</b><div class="sm muted">${esc(u.e[1])}</div>${u.its.map(o => `<div class="sm">${o}</div>`).join('')}</div>`).join('')}
          <div class="sm muted" style="margin-top:8px">Frete e entregas vêm da etapa Logística da proposta; para mudar, mude lá. Transportadora, coleta e rastreio entram aqui quando a logística estiver integrada.</div></div>
        <div><div class="ksubh"><span>Faturamento por nota</span><span>${nfat} nota${nfat > 1 ? 's' : ''}</span></div>
          ${fatBody}
          <div class="sm muted" style="margin-top:6px">${fatFoot}${x.filiais.length ? '' : ' Este cliente só tem a matriz: cadastre filiais em Clientes.'}</div></div>
      </div></div>`;
    const HA = histDe(p), H = HA;
    const alts = p.alts || (p.alts = []), gest = S.perm === 'gestor';
    const ALT_ST = { aplicado: badge('Aplicado', 'good'), pendente: badge('Aguarda gestor', 'warn'), recusado: badge('Recusado', 'bad') };
    const hist = `<details class="card hcard"${p.histOpen ? ' open' : ''} data-hist="${p.num}"><summary class="hsum"><b>Histórico do pedido</b> <span class="sm muted">${alts.length ? `${alts.length} alteraç${alts.length === 1 ? 'ão' : 'ões'}` : 'nenhuma alteração'} · clique para ver</span>${tag('novo')}</summary><div class="card-head" style="margin-top:12px"><div><p class="sub" style="margin:0">Quando o pedido foi desfeito ou voltou para orçamento: quem pediu, por quê e quem liberou.</p></div><div class="actions"><span class="muted sm">Ver como</span><div class="seg"><button data-act="perm" data-v="usuario" class="${gest ? '' : 'on'}">Sem permissão</button><button data-act="perm" data-v="gestor" class="${gest ? 'on' : ''}">Gestor</button></div><button class="btn primary" data-act="alt-novo" data-ped="${p.num}">Desfazer ou voltar etapa</button></div></div>
      ${alts.length ? table(['Data', 'Ação', 'Motivo', 'Solicitado por', 'Situação', ''], alts.map((r, i) => `<tr><td class="sm">${r.dt}<div>${r.hr}</div></td><td><b>${esc(r.acao)}</b></td><td>${esc(r.motivo)}</td><td class="sm">${esc(r.quem)}</td><td>${ALT_ST[r.status]}${r.aprov ? `<div class="sm">${esc(r.aprov)}</div>` : ''}</td><td style="text-align:right;white-space:nowrap">${r.status === 'pendente' && gest ? `<button class="btn sm primary" data-act="alt-ok" data-ped="${p.num}" data-i="${i}">Aprovar</button> <button class="btn sm danger" data-act="alt-no" data-ped="${p.num}" data-i="${i}">Recusar</button>` : ''}</td></tr>`)) : '<div class="muted" style="padding:12px 6px">Nenhuma alteração registrada: o pedido não foi desfeito nem voltou etapa.</div>'}
      <details style="margin-top:12px"><summary class="sm muted" style="cursor:pointer">Movimentações do pedido (${HA.length})</summary><div class="hist" style="margin-top:8px">${H.map(h => `<div class="hrow ${h.alerta ? 'hal' : ''}"><div class="hdt">${h.dt}${h.hr ? `<div class="sm muted">${h.hr}</div>` : ''}</div><div>${badge(h.area, h.alerta ? 'bad' : 'gray')}</div><div>${esc(h.txt)}<div class="sm muted">${esc(h.quem)}</div></div></div>`).join('')}</div></details></details>`;
    const histOld = `<div class="card"><div class="card-head"><div><h2>Histórico do pedido ${tag('novo')}</h2><p class="sub" style="margin:0">Tudo o que movimentou o pedido, do começo ao fim. Cada área registra aqui atrasos, falta de papel e outras ocorrências.</p></div><div class="actions"><button class="btn primary" data-act="oc-novo" data-ped="${p.num}">+ Registrar ocorrência</button></div></div>
      <div class="tabs vtab" style="margin-bottom:10px"><a class="${!S.hArea ? 'on' : ''}" data-act="harea" data-v="">Todas <span class="muted">${HA.length}</span></a>${AREAS.map(a => `<a class="${S.hArea === a ? 'on' : ''}" data-act="harea" data-v="${a}">${a} <span class="muted">${HA.filter(h => h.area === a).length}</span></a>`).join('')}</div>
      <div class="hist">${H.map(h => `<div class="hrow ${h.alerta ? 'hal' : ''}"><div class="hdt">${h.dt}${h.hr ? `<div class="sm muted">${h.hr}</div>` : ''}</div><div>${badge(h.area, h.alerta ? 'bad' : 'gray')}</div><div>${esc(h.txt)}<div class="sm muted">${esc(h.quem)}</div></div></div>`).join('') || '<div class="muted" style="padding:12px 6px">Nada registrado nesta área.</div>'}</div></div>`;
    // ---------- composição: um documento só (o GRUPO), que vira pedido de venda na implantação ----------
    const A = ativos(p), IMPL = apr;
    const dtLog = re => { const h = H.filter(o => re.test(o.txt)).map(o => o.dt); return h.length ? h.sort((a, b) => d(a) - d(b))[0] : null; };
    const todosFat = A.length && A.every(s => s.etapa === 'faturado'), todosPagos = todosFat && A.every(s => situFat(s, p).pago);
    const algumExec = A.some(s => s.etapa === 'executivo');
    const docSt = !IMPL ? (algumExec ? ['Em executivo', ''] : ['Em orçamento', 'gray']) : todosPagos ? ['Recebido', 'good'] : todosFat ? ['Faturado', 'good'] : A.some(s => s.etapa === 'faturado') ? ['Faturado parcial', 'warn'] : ['Em produção', 'warn'];
    const ultPg = todosPagos ? A.flatMap(s => s.pago).sort((a, b) => d(b) - d(a))[0] : null, ultNf = todosFat ? A.map(s => s.emissao).sort((a, b) => d(b) - d(a))[0] : null;
    const STEPS = [['Orçamento', p.criado, true], ['Executivo', dtLog(/enviado para executivo/), algumExec || IMPL], ['Pedido implantado', dtLog(/OP \d+ aberta|virou OP|implantado/i), IMPL], ['Faturado', ultNf, todosFat], ['Recebido', ultPg, todosPagos]];
    const cur = STEPS.map(s => s[2]).lastIndexOf(true);
    const statusbar = `<div class="sbar">${STEPS.map(([t, dt, ok], i) => `<div class="sstep ${i < cur ? 'done' : i === cur ? 'cur' : ''}"><span class="sdot">${i < cur ? '✓' : i + 1}</span><div><b>${t}</b><div class="sm muted">${ok && dt ? dt : i === cur + 1 ? 'próximo' : '&nbsp;'}</div></div></div>`).join('<i class="sline"></i>')}</div>`;
    const parcs = A.filter(s => s.nf).map(s => situFat(s, p)); const nPar = sum(parcs.map(t => t.ps.length)), nPg = sum(parcs.map(t => t.pagas));
    const smart = [['file', 'Orçamentos', p.skus.length, '#itens'], ['clip', 'Pré-OPs', p.skus.filter(s => s.preop).length, '#itens'], ['printer', 'OPs', p.skus.filter(s => s.op).length, '#itens'], ['badge', 'Notas fiscais', p.skus.filter(s => s.nf).length, '#notas'], ['upload', 'Evidência', p.evid.length, '#evid'], ['calendar', 'Parcelas pagas', nPar ? `${nPg}/${nPar}` : '–', '#valores']];
    const smartBar = `<div class="smart">${smart.map(([i, t, v, h]) => `<a class="sbtn" href="javascript:void(0)" data-act="goto" data-id="${h.slice(1)}">${ic(i)}<div><b>${v}</b><span>${t}</span></div></a>`).join('')}</div>`;
    // ação principal muda com o estado do documento
    const prontos = A.filter(pronto), abertos = A.filter(s => ['orcado', 'executivo'].includes(s.etapa));
    const acaoP = !IMPL ? (prontos.length ? `<button class="btn primary" data-act="implantar" data-ped="${p.num}">Implantar pedido de venda</button>` : A.some(s => s.etapa === 'orcado') ? `<button class="btn primary" data-act="exec-todos" data-ped="${p.num}">Gerar executivo dos orçamentos</button>` : '') : '';
    const acoes = `${acaoP}<button class="btn" data-act="add-sku" data-ped="${p.num}">+ Orçamento no GRUPO</button>${IMPL ? `<button class="btn ghost" data-act="alt-novo" data-ped="${p.num}">Desfazer ou voltar etapa</button>` : ''}`;
    // checklist para implantar (só antes da implantação)
    const ck = (ok, t, sub) => `<div class="ck ${ok ? 'ok' : ''}"><span class="ckb">${ok ? '✓' : ''}</span><div><b>${t}</b><div class="sm muted">${sub}</div></div></div>`;
    const checklist = IMPL ? '' : `<div class="card ckcard"><div class="card-head"><div><h2>Para virar pedido de venda</h2><p class="sub" style="margin:0">O GRUPO é implantado quando o cliente aprova. Os itens aprovados viram OP; os que ele tirar viram perdidos.</p></div>${prontos.length ? `<button class="btn primary" data-act="implantar" data-ped="${p.num}">Implantar pedido</button>` : ''}</div>
      <div class="cks">${ck(A.length && A.every(s => s.etapa !== 'orcado'), 'Orçamentos no executivo', `${A.filter(s => s.etapa !== 'orcado').length} de ${A.length} já foram para executivo · a proposta é só consulta`)}${ck(prontos.length && prontos.length === A.filter(s => s.etapa === 'executivo').length, 'PCP respondeu', `${prontos.length} de ${A.filter(s => s.etapa === 'executivo').length || 0} com máquina, data e papel`)}${ck(false, 'Cliente aprovou', 'tudo ou parte: marcado na implantação')}${ck(p.evid.length > 0, 'Evidência anexada', p.evid.length ? p.evid.map(e => esc(e.nome)).join(', ') : 'PDF do pedido de compra ou e-mail · obrigatória para implantar')}</div></div>`;
    // itens agrupados pelo estado (como os cartões de atendimento de um pedido)
    const G = [
      ['orcado', 'Em orçamento', 'gray', s => [`orç. <a href="#/comercial/orcamentos/${s.orc}">${s.orc}</a>`, esc(s.maqOrc), '—', `<button class="btn sm" data-act="to-exec" data-orc="${s.orc}">Gerar executivo</button>`]],
      ['executivo', 'No executivo · aguardando PCP e aprovação', '', s => [s.preop ? `pré-OP ${s.preop}` : '<span class="muted">sem pré-OP</span>', esc(s.pcp.maq || s.maqOrc), s.pcp.data ? `PCP: ${s.pcp.data}` : '<span class="muted">sem data</span>', pronto(s) ? badge('Pronto para implantar', 'good') : s.pcp.papel === 'falta' ? badge(`Falta papel${s.pcp.papelPrev ? ' · chega ' + s.pcp.papelPrev : ''}`, 'bad') : badge('Aguarda PCP', 'warn')]],
      ['confirmado', 'Em produção', 'warn', s => [`<b>OP ${s.op}</b>`, esc(s.pcp.maq), `previsto <b>${s.previsto}</b>`, `<button class="btn sm ghost" data-act="faturar" data-orc="${s.orc}" title="No sistema real vem do Datasul">Simular NF</button>`]],
      ['faturado', 'Faturado', 'good', s => { const st = situFat(s, p); return [`<b>NF ${s.nf}</b><div class="sm muted">OP ${s.op}</div>`, esc(s.pcp.maq), `emitida ${s.emissao}`, st.pago ? badge('Pago', 'good') : badge(`A receber · ${fd(st.prox.data)}`, 'warn')]; }],
      ['perdido', 'Perdido', 'bad', s => [`orç. <a href="#/comercial/orcamentos/${s.orc}">${s.orc}</a>`, '', '', '<span class="sm muted">fora do pedido</span>']]];
    const kitInfo = k => { const ka = A.filter(s => s.kit === k); const falta = ka.filter(s => !s.previsto); const ult = ka.map(s => s.previsto).filter(Boolean).sort((a, b) => d(b) - d(a))[0]; return falta.length ? `aguarda ${falta.map(s => esc(s.desc)).join(', ')}` : `sai completo em ${ult}`; };
    const grupos = G.map(([e, t, cor, cols]) => { const its = p.skus.filter(s => s.etapa === e); if (!its.length) return '';
      return `<div class="igrp ig-${e}"><div class="igh"><span class="igdot ${cor}"></span><b>${t}</b><span class="muted sm">${its.length} ${its.length > 1 ? 'itens' : 'item'}</span><span class="right sm"><b>${brl(sum(its.map(s => s.valor)))}</b></span></div>
        ${its.map(s => { const [doc, maq, dt, act] = cols(s); return `<div class="irow"><div><b>${esc(s.desc)}</b>${s.kit ? ` ${kitTag(s.kit)}` : ''}<div class="sm muted">${nf(tirDe(s), 0)} ex. · orç. ${s.orc}</div></div><div class="sm">${doc}</div><div class="sm">${maq}</div><div class="sm">${dt}</div><div class="num">${brl(s.valor)}</div><div class="iact">${act}</div></div>`; }).join('')}
        ${e === 'confirmado' && kitsDe(p).length ? kitsDe(p).map(k => `<div class="sm kitnote">${kitTag(k)} ${kitInfo(k)}</div>`).join('') : ''}</div>`; }).join('');
    // valores (como o cartão de pagamento)
    const vTot = valorPed(p), vPerd = sum(p.skus.filter(s => s.etapa === 'perdido').map(s => s.valor)), vFat = sum(A.filter(s => s.nf).map(s => s.valor)), vRec = sum(parcs.map((t, i) => t.ps.slice(0, t.pagas).reduce((a, x) => a + x.valor, 0)));
    const valores = `<div class="card" id="valores"><h2>Valores</h2><div class="vlist">
      <div><span>Itens ${IMPL ? 'aprovados' : 'em negociação'} (${A.length})</span><b>${brl(vTot)}</b></div>${vPerd ? `<div class="muted"><span>Perdidos (${p.skus.length - A.length})</span><s>${brl(vPerd)}</s></div>` : ''}
      ${IMPL ? `<div class="vsep"></div><div><span>Faturado</span><b class="c-good">${brl(vFat)}</b></div><div><span>A faturar</span><b>${brl(vTot - vFat)}</b></div>
      <div class="vsep"></div><div><span>Recebido</span><b class="c-good">${brl(vRec)}</b></div><div><span>A receber</span><b class="c-warn">${brl(vFat - vRec)}</b></div>` : ''}</div>
      ${parcs.length ? `<div class="sm muted" style="margin-top:10px">Parcelas (${CONDS[condDe(p)].nome}): ${A.filter(s => s.nf).map(s => situFat(s, p).ps.map((x, i) => `${i < situFat(s, p).pagas ? '✓' : '○'} ${fd(x.data)}`).join(' · ')).join(' · ')}</div>` : `<div class="sm muted" style="margin-top:10px">Parcelas saem na emissão da NF, pela condição ${CONDS[condDe(p)].nome}. <a href="#/comercial/previsao">Ver na Previsão</a></div>`}</div>`;
    // entrega e notas (configuração da implantação)
    const notas = `<div class="card" id="notas"><div class="card-head"><div><h2>Entrega e notas fiscais</h2><p class="sub" style="margin:0">Frete e entregas vêm da proposta; aqui você define em quantas notas e em qual CNPJ o pedido sai.</p></div><span class="sm muted">${nfat} nota${nfat > 1 ? 's' : ''}</span></div>
      <div class="impl2"><div><div class="ksubh"><span>Entrega</span>${badge('da proposta', 'gray')}</div><div class="lockv">${ic('lock')}Frete ${fr}</div>${usos.map(u => `<div class="ent"><b>${esc(u.e[0])}</b><div class="sm muted">${esc(u.e[1])}</div>${u.its.map(o => `<div class="sm">${o}</div>`).join('')}</div>`).join('')}</div>
      <div><div class="ksubh"><span>Faturamento</span></div>${fatBody}<div class="sm muted" style="margin-top:6px">${fatFoot}</div></div></div></div>`;
    // linha do tempo única
    const timeline = `<div class="card" id="hist"><div class="card-head"><div><h2>Linha do tempo</h2><p class="sub" style="margin:0">Tudo o que aconteceu no GRUPO, de todas as áreas.</p></div><div class="actions"><button class="btn sm" data-act="oc-novo" data-ped="${p.num}">+ Ocorrência</button></div></div>
      ${alts.length ? `<div class="sm" style="margin-bottom:8px">${alts.map(r => `<div class="hold">${esc(r.acao)} · ${esc(r.motivo)} · ${esc(r.quem)} · ${r.status === 'pendente' ? 'aguarda gestor' : r.status}${r.status === 'pendente' && gest ? ` <button class="btn sm primary" data-act="alt-ok" data-ped="${p.num}" data-i="${alts.indexOf(r)}">Aprovar</button> <button class="btn sm danger" data-act="alt-no" data-ped="${p.num}" data-i="${alts.indexOf(r)}">Recusar</button>` : ''}</div>`).join('')}</div>` : ''}
      <div class="tl">${H.slice(0, S.tlAll ? 999 : 8).map(h => `<div class="tli ${h.alerta ? 'al' : ''}"><i></i><div><div>${esc(h.txt)}</div><div class="sm muted">${h.dt}${h.hr ? ' ' + h.hr : ''} · ${h.area} · ${esc(h.quem)}</div></div></div>`).join('')}</div>
      ${H.length > 8 ? `<button class="btn sm ghost" data-act="tl-all">${S.tlAll ? 'Mostrar menos' : `Ver tudo (${H.length})`}</button>` : ''}</div>`;
    // lateral: cliente, referência, condições, prazo
    const ct = (x.contatos || []).find(o => o.principal);
    const prev = A.filter(s => s.previsto).map(s => s.previsto).sort((a, b) => d(b) - d(a))[0];
    const side = `<div class="side">
      <div class="card"><h3>Cliente</h3><a href="#/comercial/clientes/${c.cod}"><b>${esc(c.nome)}</b></a><div class="sm muted">${c.cnpj}${x.grupo ? ' · ' + esc(x.grupo) : ''}</div>${ct ? `<div class="sm" style="margin-top:8px"><b>${esc(ct.nome)}</b> · ${esc(ct.cargo)}<div class="muted">${esc(ct.email)}</div></div>` : ''}</div>
      <div class="card" id="evid"><h3>Pedido do cliente</h3><div class="sm muted">Nº do pedido de compra</div><div><b>${esc(p.pc) || '—'}</b></div>
        <div class="sm muted" style="margin-top:10px">Evidência ${IMPL ? '· anexada na implantação' : '· obrigatória para implantar'}</div>
        <div class="evid-list">${p.evid.map(e => `<div class="evid">${ic('file')}<span>${esc(e.nome)}</span></div>`).join('') || '<div class="sm c-warn">Nenhum arquivo ainda.</div>'}</div>
        <label class="btn sm" style="margin-top:8px;display:inline-flex">${ic('upload')} Anexar<input type="file" data-evid="${p.num}" style="display:none"></label></div>
      <div class="card"><h3>Condições</h3><div class="kv1"><span>Pagamento</span><b>${CONDS[condDe(p)].nome}</b></div>${condDe(p) !== c.cond ? `<div class="sm c-warn">negociada na proposta; cadastro: ${CONDS[c.cond].nome}</div>` : '<div class="sm muted">da proposta, igual ao cadastro</div>'}<div class="kv1" style="margin-top:8px"><span>Frete</span><b>${fr}</b></div></div>
      <div class="card"><h3>Prazo</h3>${prev ? `<div class="kv1"><span>Previsto para</span><b>${prev}</b></div><div class="sm muted">data da última OP${kitsDe(p).length ? '; kits saem completos' : ''} · <a href="#/comercial/previsao?m=${mkey(d(prev))}">na Previsão</a></div>` : `<div class="sm muted">${IMPL ? '—' : 'definido pelo PCP no executivo'}</div>`}<div class="kv1" style="margin-top:8px"><span>No Kanban</span>${etBadge(et)}</div>${et !== 'faturado' && trav.length && A.length > trav.length ? `<div class="sm muted">segurado por ${trav.map(s => esc(s.desc)).join(', ')}</div>` : ''}</div>
    </div>`;
    return `<div class="crumbs"><a href="#/comercial/${IMPL ? 'pedido-de-venda' : 'orcamentos'}">${IMPL ? 'Pedidos de venda' : 'Orçamentos'}</a><span>${p.num}</span></div>
      <div class="dochead"><div><div class="row" style="gap:10px;align-items:center"><h1 style="margin:0">${p.num}</h1>${badge(docSt[0], docSt[1])}${IMPL ? `<span class="chip">Pedido de venda</span>` : ''}</div>
        <p class="muted" style="margin:4px 0 0">${esc(p.cliente)}${p.pc ? ' · ' + esc(p.pc) : ''} · criado em ${p.criado}</p></div><div class="actions">${acoes}</div></div>
      ${statusbar}${smartBar}
      <div class="docgrid"><div>${checklist}<div class="card" id="itens"><div class="card-head"><h2>Itens</h2><span class="sm muted">${p.skus.length} orçamento${p.skus.length > 1 ? 's' : ''} no Metrics${kitsDe(p).length ? ` · ${kitsDe(p).length} kit` : ''}</span></div>${grupos}</div>
        ${valores}${IMPL || prontos.length ? notas : ''}${timeline}</div>${side}</div>`;

  }

  function faturados(f = () => true) {
    const lst = allSkus().filter(({ p, s }) => s.etapa === 'faturado' && f(p)).map(x => ({ ...x, st: situFat(x.s, x.p) })).sort((a, b) => d(b.s.emissao) - d(a.s.emissao));
    const pago = lst.filter(x => x.st.pago), rec = lst.filter(x => !x.st.pago);
    return '' +
      note('<b>Novo:</b> o Datasul traz a NF, o LogHub cruza com a <b>OP</b> e dá baixa no SKU. As parcelas saem da condição de pagamento do cliente; as baixas de pagamento também vêm do Datasul.') +
      kpis([kpi('Faturado', brl(sum(lst.map(x => x.s.valor))), `${lst.length} notas`, 'c-good'), kpi('Pago', brl(sum(pago.map(x => x.s.valor)) + sum(rec.map(x => x.s.valor - x.st.aberto))), `${pago.length} notas quitadas`), kpi('A receber', brl(sum(rec.map(x => x.st.aberto))), `${rec.length} notas em aberto`, 'c-warn')]) +
      `<div class="card">${table(['NF', 'Emissão', 'OP', 'Pedido', 'Cliente · descrição', { t: 'Valor', num: 1 }, 'Condição', 'Parcelas', 'Situação'], lst.map(({ p, s, st }) => `<tr><td><b>${s.nf}</b></td><td>${s.emissao}</td><td><span class="id">OP ${s.op}</span></td><td>${pedCell(p, s)}</td><td>${esc(p.cliente)}<div class="sm">${esc(s.desc)}</div></td><td class="num">${brl(s.valor)}</td><td class="sm">${CONDS[condDe(p)].nome}</td><td>${st.ps.map((x, i) => `<div class="sm">${i < st.pagas ? '✓' : '○'} ${fd(x.data)} · ${brl(x.valor)}</div>`).join('')}</td><td>${st.pago ? badge('Pago', 'good') : badge('A receber', 'warn')}</td></tr>`))}</div>`;
  }

  function novoOrcamento() {
    return head('Novo orçamento', 'Passo a passo do orçamento do LogHub, com as calculadoras de digital e plana.') +
      '<div class="stub">Passo a passo do LogHub de hoje, sem mudança nesta etapa: Especificação, Escolha da tecnologia, Logística, Demonstrativo, Ajuste de proposta, Proposta.</div>';
  }
  // Faturado: pago ou a receber, pelas parcelas da condição do cliente e pelas baixas
  const situFat = n => { const pp = ped(n.grupo); const ps = parcelas(n.valor, d(n.emissao), pp ? condDe(pp) : cli(n.cliente).cond); const pagas = n.pago.length; return { ps, pagas, pago: pagas >= ps.length, aberto: sum(ps.slice(pagas).map(p => p.valor)), prox: ps[pagas] }; };
  function kanban() {
    if (S.kv == null) S.kv = S.perfil === 'pcp' ? 'lista' : 'kanban';
    const per = (m, a, fim) => !m && !a ? '' : `${a || ANO_ATUAL}-${m || (fim ? '12' : '01')}`;
    const de = per(S.kDeM, S.kDeA, false), ate = per(S.kAteM, S.kAteA, true);
    const passa = p => (!S.kCli || p.cliente === S.kCli) && (!de || mkey(d(p.criado)) >= de) && (!ate || mkey(d(p.criado)) <= ate);
    const sel = (k, opts, ph) => `<select class="input" data-kf="${k}"><option value="">${ph}</option>${opts.map(([v, l]) => `<option value="${v}" ${S[k] === v ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
    const mOpts = MES.map((m, i) => [String(i + 1).padStart(2, '0'), m]), aOpts = ['2025', '2026', '2027'].map(y => [y, y]);
    const by = e => PEDIDOS.filter(p => etapaPed(p) === e && passa(p));
    const fbar = `<div class="toolbar"><select class="input" data-kf="kCli"><option value="">Todos os clientes</option>${[...new Set(PEDIDOS.map(p => p.cliente))].sort().map(c => `<option ${c === S.kCli ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select><span class="muted">de</span>${sel('kDeM', mOpts, 'mês')}${sel('kDeA', aOpts, 'ano')}<span class="muted">até</span>${sel('kAteM', mOpts, 'mês')}${sel('kAteA', aOpts, 'ano')}${S.kCli || de || ate ? '<button class="btn sm ghost" data-act="kf-limpa">Limpar filtro</button>' : ''}<span class="muted sm">filtra pela data de criação do GRUPO</span></div>`;
    const tot = a => brl(sum(a.map(valorPed)));
    const fat = by('faturado').map(p => ({ p, sts: ativos(p).map(s => situFat(s)) }));
    const pagos = fat.filter(x => x.sts.every(st => st.pago)), receber = fat.filter(x => !x.sts.every(st => st.pago));
    const vRec = sum(receber.flatMap(x => x.sts.map(st => st.aberto))), vPago = sum(fat.map(x => valorPed(x.p))) - vRec;
    const card = (p, extra = '') => { const pr = progresso(p); const k = kitsDe(p); return `<a class="kcard" href="${pedUrl(p)}"><div class="row"><b class="blue">${p.num}</b><span class="right sm">${brl(valorPed(p))}</span></div><div class="t">${esc(p.cliente)}</div>
      <div class="s">${pr.n} SKU${pr.n > 1 ? 's' : ''}${k.length ? ` · ${k.length} kit` : ''}${p.evid.length || etapaPed(p) === 'orcado' ? '' : ' · <span class="muted">evidência na implantação</span>'}</div>
      <div class="f">${dots(p)}<span class="muted">${pr.op}/${pr.n} OP · ${pr.fat}/${pr.n} NF</span></div>${extra}</a>`; };
    const col = (t, dot, arr, body) => `<div class="kcol"><h3><i class="dot" style="background:${dot}"></i>${t} <span class="right muted">${arr.length}</span></h3>${body}</div>`;
    const confExtra = p => { const ds = ativos(p).filter(s => s.etapa === 'confirmado').map(s => d(s.previsto)); const m = new Date(Math.max(...ds)); return `<span class="prev-link" data-go="#/comercial/previsao?m=${mkey(m)}">${ic('calendar')} previsto ${mshort(m)} · ${fd(m)}</span>`; };
    const holdExtra = p => { const tr = travando(p); return ativos(p).length > tr.length ? `<div class="hold">segurado por ${tr.map(s => esc(s.desc)).join(', ')}</div>` : ''; };
    const vbar = `<div class="toolbar"><div class="tabs vtab" style="margin:0"><a class="${S.kv !== 'lista' ? 'on' : ''}" data-act="kview" data-v="kanban">${ic('kanban')} Kanban</a><a class="${S.kv === 'lista' ? 'on' : ''}" data-act="kview" data-v="lista">${ic('file')} Lista</a></div></div>`;
    if (S.kv === 'lista') {
      const n = e => allSkus().filter(({ p, s }) => s.etapa === e && passa(p)).length;
      const ltabs = `<div class="ul-tabs">${ET.map(e => `<a class="${S.kTab === e ? 'on' : ''}" style="cursor:pointer" data-act="ktab" data-v="${e}">${ETN[e]} <span class="muted">${n(e)}</span></a>`).join('')}</div>`;
      const corpo = { orcado: orcadoLista, executivo: executivos, confirmado: confirmados, faturado: faturados }[S.kTab](passa);
      return head('Kanban', 'Os mesmos dados do quadro, em lista por etapa. Cada linha é um SKU, com o seu pedido.', `<a class="btn" href="#/comercial/previsao">${ic('calendar')} Previsão dos confirmados</a>`) + vbar + fbar + ltabs + corpo;
    }
    return head('Kanban', 'Cada cartão é um GRUPO (vira pedido de venda na implantação), na etapa do SKU mais atrasado.', `<a class="btn" href="#/comercial/previsao">${ic('calendar')} Previsão dos confirmados</a>`) +
      note('<b>Muda:</b> colunas <b>Orçado | Executivo | Confirmado | Faturado</b>, com Faturado dividido em <b>Pago</b> e <b>A receber</b> pela condição de pagamento do cliente. O cartão agora é o <b>GRUPO</b> do LogHub (número mãe, que vira o número do pedido de venda): fica na etapa do SKU mais atrasado e mostra o andamento de cada SKU nas bolinhas. Clique para abrir o pedido. Em <b>Lista</b>, as mesmas etapas viram abas por SKU, com as ações de cada uma (PCP no Executivo, data prevista no Confirmado, parcelas no Faturado).') + vbar + fbar +
      `<div class="legend-dots">${ET.concat('perdido').map(e => `<span><i class="sd sd-${e}"></i>${ETN[e]}</span>`).join('')}</div>` +
      kpis([kpi('Orçado', tot(by('orcado')), ''), kpi('Executivo', tot(by('executivo')), '', 'c-blue'), kpi('Confirmado', tot(by('confirmado')), '', 'c-warn'), kpi('Faturado', tot(by('faturado')), `<div class="fsplit"><div><div class="fl"><i class="dot" style="background:#2e9e5b"></i>Pago</div><div class="fv c-good">${brl(vPago)}</div></div><div><div class="fl"><i class="dot" style="background:#e0a43a"></i>A receber</div><div class="fv c-warn">${brl(vRec)}</div></div></div>`, 'c-good').replace('class="stat"', 'class="stat" style="grid-column:span 2"')], 'repeat(5,minmax(0,1fr))') +
      `<div class="kanban k5">
        ${col('Orçado', '#9aa3ad', by('orcado'), by('orcado').map(p => card(p, holdExtra(p))).join('') || '<div class="muted sm">—</div>')}
        ${col('Executivo', '#1d6fb8', by('executivo'), by('executivo').map(p => card(p, holdExtra(p))).join('') || '<div class="muted sm">—</div>')}
        ${col('Confirmado', '#e0a43a', by('confirmado'), by('confirmado').map(p => card(p, confExtra(p))).join('') || '<div class="muted sm">—</div>')}
        ${col('Faturado (pago)', '#2e9e5b', pagos, pagos.map(x => card(x.p)).join('') || '<div class="muted sm">—</div>')}
        ${col('Faturado (a receber)', '#e0a43a', receber, receber.map(x => { const prox = new Date(Math.min(...x.sts.filter(st => !st.pago).map(st => st.prox.data))); return card(x.p, `<div class="f"><span class="muted">${CONDS[condDe(x.p)].nome}</span><span class="badge warn">vence ${fd(prox)}</span></div>`); }).join('') || '<div class="muted sm">—</div>')}
      </div>`;
  }

  // Previsão: confirmados (e contratos) no mês previsto; a performar = data efetiva de pagamento pela condição do cliente
  function previstos() {
    const out = [];
    PEDIDOS.forEach(p => {
      const cond = condDe(p);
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
    
    const card = p => `<div class="kcard ${p.tipo === 'Contrato' ? 'kctr' : ''}"><div class="row">${p.tipo === 'Contrato' ? `<b class="blue">${p.id}</b>` : `<a class="blue id" href="#/comercial/pedido-de-venda/${p.id}">${p.id}</a>`}<span class="right sm">${brl(p.valor)}</span></div><div class="t">${esc(p.cliente)}</div><div class="s">${p.kit ? kitTag(p.desc) : esc(p.desc)}</div>${p.falta && p.falta.length ? `<div class="hold">aguarda ${p.falta.map(esc).join(', ')}: a data pode mudar</div>` : ''}
      <div class="f"><span class="muted">previsto ${p.mesInteiro ? 'no mês' : fd(p.previsto)}</span><span class="chip">${CONDS[p.cond].nome}</span></div>
      <div class="aperf">${ic('calendar')} a performar: ${p.ps.map(x => `<b>${fd(x.data)}</b>${p.ps.length > 1 ? ` <span class="muted">${brl(x.valor)}</span>` : ''}`).join(' · ')}</div></div>`;
    const cols = meses.map(k => { const its = all.filter(p => mkey(p.previsto) === k); return `<div class="kcol ${foco === k ? 'kfoco' : ''}"><h3>${mlabel(k)} <span class="right muted">${its.length}</span></h3><div class="kbig">${brl(sum(its.map(p => p.valor)))}</div><div class="ksub">previsto no mês</div>${its.map(card).join('')}</div>`; }).join('');
    const rows = all.sort((a, b) => a.previsto - b.previsto).map(p => `<tr><td>${p.tipo === 'Contrato' ? badge('Contrato', 'gray') : badge('Pedido')} <b>${p.id}</b></td><td>${esc(p.cliente)}<div class="sm">${esc(p.desc)}</div></td><td class="num">${brl(p.valor)}</td><td>${p.mesInteiro ? MESL[p.previsto.getMonth()] + '/' + p.previsto.getFullYear() : fd(p.previsto)}</td><td>${CONDS[p.cond].nome}</td><td>${p.ps.map(x => `<div><b>${fd(x.data)}</b> <span class="muted">${brl(x.valor)}</span></div>`).join('')}</td></tr>`);
    return head('Previsão', 'Os confirmados no mês em que estão previstos para faturar, e quando cada um vira dinheiro pela condição de pagamento do cliente.', `<a class="btn" href="#/comercial/kanban">${ic('kanban')} Voltar ao Kanban</a><a class="btn" href="#/comercial/a-performar">${ic('calendar')} A performar</a>`) +
      note('<b>Novo:</b> cada SKU confirmado entra na coluna do mês da sua data prevista. A condição de pagamento do cliente é aplicada sobre essa data e dá a data <b>A performar</b>, somada por mês de pagamento na tela <a href="#/comercial/a-performar">A performar</a>. Os contratos (EZPAY, Transacional, Simulados…) entram no mês do contrato, contado a partir do fim do mês.') +
      
      `<div class="toolbar"><div class="tabs vtab" style="margin:0"><a class="${S.pv !== 'lista' ? 'on' : ''}" data-act="pv" data-v="kanban">${ic('kanban')} Kanban</a><a class="${S.pv === 'lista' ? 'on' : ''}" data-act="pv" data-v="lista">${ic('file')} Lista</a></div></div>
      ${S.pv === 'lista' ? `<div class="card">${table(['Origem', 'Cliente', { t: 'Valor', num: 1 }, 'Previsto', 'Condição de pagamento', `A performar ${tag('novo')}`], rows)}</div>` : `<div class="kanban">${cols}</div>`}`;
  }

  // A performar: cada parcela no mês em que o dinheiro entra (data prevista + condição do cliente)
  function aPerformar() {
    const all = previstos().filter(p => p.previsto >= new Date(2026, 11, 1));
    const parc = all.flatMap(p => p.ps.map((x, i) => ({ p, x, i })));
    const meses = [...new Set(parc.map(o => mkey(o.x.data)))].sort();
    const prev = p => p.mesInteiro ? `${MES[p.previsto.getMonth()]}/${String(p.previsto.getFullYear()).slice(2)}` : fd(p.previsto);
    const card = o => `<div class="kcard ${o.p.tipo === 'Contrato' ? 'kctr' : ''}"><div class="row">${o.p.tipo === 'Contrato' ? `<b class="blue">${esc(o.p.id)}</b>` : `<a class="blue id" href="#/comercial/pedido-de-venda/${o.p.id}">${o.p.id}</a>`}<span class="right sm">${brl(o.x.valor)}</span></div><div class="t">${esc(o.p.cliente)}</div><div class="s">${esc(o.p.desc)}</div>
      <div class="f"><span class="muted">previsto ${prev(o.p)}</span><span class="chip">${o.p.ps.length > 1 ? `parcela ${o.i + 1}/${o.p.ps.length}` : CONDS[o.p.cond].nome}</span></div>
      <div class="aperf">${ic('calendar')} paga em <b>${fd(o.x.data)}</b></div></div>`;
    const cols = meses.map(k => { const its = parc.filter(o => mkey(o.x.data) === k).sort((a, b) => a.x.data - b.x.data); return `<div class="kcol"><h3>${mlabel(k)} <span class="right muted">${its.length}</span></h3><div class="kbig c-good">${brl(sum(its.map(o => o.x.valor)))}</div><div class="ksub">a performar no mês</div>${its.map(card).join('')}</div>`; }).join('');
    return head('A performar', 'Quando cada previsto vira dinheiro: a condição de pagamento do cliente aplicada sobre a data prevista, somada por mês de pagamento.', `<a class="btn" href="#/comercial/previsao">${ic('calendar')} Voltar à Previsão</a>`) +
      note('<b>Novo:</b> a mesma base da <a href="#/comercial/previsao">Previsão</a>, organizada pela data efetiva de pagamento. Pagamentos parcelados aparecem uma vez por parcela, no mês de cada uma.') +
      `<div class="kanban">${cols}</div>`;
  }

  function contratos() {
    const setores = Object.keys(CONTRATOS); const s = S.setor; const lst = CONTRATOS[s] || [];
    const meses = Array.from({ length: 12 }, (_, i) => `${S.ano}-${String(i + 1).padStart(2, '0')}`);
    const fmt = v => v ? brl(v) : '';
    return head('Contratos', 'Receita que não nasce de orçamento: cadastrada à mão por setor, cliente, mês e valor. Entra na Previsão no mês de cada valor.', '<button class="btn primary" data-act="novo-cli">+ Cliente no setor</button>') +
      note('<b>Novo:</b> as entradas de digital e plana vêm dos orçamentos (calculadoras do LogHub). O que é contrato entra aqui: primeiro o setor, depois o cliente e os valores de cada mês.') +
      `<div class="toolbar"><div class="tabs" style="margin:0">${setores.map(x => `<a class="${x === s ? 'on' : ''}" data-act="setor" data-s="${x}">${x}</a>`).join('')}<a data-act="novo-setor">+ Setor</a></div><div class="seg right"><button data-act="ano" data-a="2026" class="${S.ano === 2026 ? 'on' : ''}">2026</button><button data-act="ano" data-a="2027" class="${S.ano === 2027 ? 'on' : ''}">2027</button></div></div>
      <div class="card" style="padding:0"><div class="tbl-wrap" style="border:0"><table class="ctr"><thead><tr><th>Cliente</th><th>Condição</th>${meses.map(k => `<th class="num">${MES[+k.slice(5) - 1]}</th>`).join('')}<th class="num">Total</th></tr></thead><tbody>
        ${lst.map((c, i) => `<tr><td><b>${esc(c.cliente)}</b></td><td class="sm">${CONDS[cli(c.cliente).cond].nome}</td>${meses.map(k => `<td><input class="input num cell" data-ci="${i}" data-k="${k}" value="${fmt(c.meses[k])}" placeholder="—"></td>`).join('')}<td class="num"><b>${brl(sum(meses.map(k => c.meses[k] || 0)))}</b></td></tr>`).join('')}
        <tr class="tot"><td><b>Total ${s}</b></td><td></td>${meses.map(k => `<td class="num">${fmt(sum(lst.map(c => c.meses[k] || 0)))}</td>`).join('')}<td class="num"><b>${brl(sum(lst.flatMap(c => meses.map(k => c.meses[k] || 0))))}</b></td></tr></tbody></table></div></div>
      <p class="muted">Valores em reais (R$). Digite no mês e saia do campo para gravar. A condição de pagamento vem do cadastro do cliente.</p>`;
  }

  // ================= BP (business plan) =================
  // Linha do BP = cliente × tecnologia. O segmento sai da tecnologia; o responsável vem do cadastro do cliente.
  // Base = faturamento do ano anterior no Datasul (Financeiro). Carteira = o que já entrou no LogHub para o ano do BP.
  const BP_ANO = 2027;
  const BP_TECS = ['Digital', 'Plana', 'Provas e Concursos', 'Transacional', 'EzPay'];
  const BP_SEG = { Digital: 'Editorial', Plana: 'Editorial', 'Provas e Concursos': 'Provas e Concursos', Transacional: 'Transacional', EzPay: 'EZPAY' };
  const BP_CLASSES = ['Recorrente', 'Usual', 'Spot', 'Desafio'];
  const BP_RESPS = ['Marcos Bolina', 'Lucas Schirmer', 'Valter Almeida', 'Denilson Silva', 'Ewerton Nunes', 'Cleber Brito', 'Comercial'];
  const SETOR_TEC = { 'EZPAY': 'EzPay', 'Transacional': 'Transacional', 'Simulados': 'Provas e Concursos' };
  const tecDoSku = s => (TECS[s.maqOrc] === 'Offset' ? 'Plana' : 'Digital');
  // responsável da conta, no cadastro do cliente
  const CLI_BP = { '5184': 'Marcos Bolina', '3302': 'Lucas Schirmer', '2410': 'Valter Almeida', '7713': 'Denilson Silva', '6021': 'Denilson Silva', '8810': 'Cleber Brito', '9120': 'Comercial', '9302': 'Comercial', '9411': 'Comercial', '4402': 'Ewerton Nunes', '4415': 'Ewerton Nunes', '4471': 'Valter Almeida' };
  const respCli = nome => { const c = cli(nome); return (c && CLI_BP[c.cod]) || 'Comercial'; };
  const W_ED = [14.2, 14.1, 16.6, 16.8, 17.3, 15.2, 14.9, 11.6, 15.6, 25.6, 25.6, 11.4], W_BASE = [10.6, 10.9, 13.8, 13.3, 15, 14.4, 13.7, 7.9, 11, 15, 6.9, 1.6], W_FLAT = Array(12).fill(1);
  const spread = (tot, w) => { const s = sum(w); const a = w.map(x => Math.round(tot * x / s)); a[11] += tot - sum(a); return a; };
  const wOf = tec => (tec === 'Digital' || tec === 'Plana') ? W_ED : W_FLAT;
  let BP_SEQ = 1;
  const L = (cliente, tec, classe, fy, base, rev, status, com = '', extra = {}) => ({ id: BP_SEQ++, cliente, tec, classe, status, com, fy, base: spread(base, wOf(tec) === W_ED ? W_BASE : W_FLAT), rev: Array.isArray(rev) ? rev : spread(rev, wOf(tec)), ...extra });
  const BP = { meta: 190000000, linhas: [
    L('Arco Editorial Eireli', 'Digital', 'Recorrente', 19607000, 19572000, 16553000, 'Revisado', 'Considerando a diminuição do V1 com rotativas e a melhora de capacidade das digitais'),
    L('Arco Editorial Eireli', 'Plana', 'Recorrente', 9013000, 9013000, 9588000, 'Revisado', 'Valores com base no histórico e na nova capacidade'),
    L('Somos Educação - Saraiva', 'Digital', 'Recorrente', 26506449, 26985623, 29202992, 'Revisado', 'O que perdemos com as provas, mais o aumento por disponibilidade de máquina'),
    L('Somos Educação - Saraiva', 'Plana', 'Recorrente', 1145757, 1145757, 4880000, 'Revisado'),
    L('Editora Moderna', 'Digital', 'Recorrente', 2911030, 2911030, 4306805, 'Revisado', 'Venda contínua, sem períodos de congelamento'),
    L('Editora Moderna', 'Plana', 'Recorrente', 2780167, 2780167, 2992000, 'Revisado', 'Potencial de venda'),
    L('TOYOTA DO BRASIL LTDA', 'Digital', 'Recorrente', 1677622, 1677622, [181188, 360463, 142308, 107826, 175992, 138606, 152278, 176621, 143936, 98406, 98000, 98000], 'Revisado'),
    L('TOYOTA DO BRASIL LTDA', 'Plana', 'Recorrente', 2415208, 2415208, 2715208, 'Revisado'),
    L('Panini Brasil Ltda', 'Plana', 'Recorrente', 17623697, 17623697, 8644045, 'Revisado', 'Picos de 2026 ligados à Copa: efeito não recorrente em 2027'),
    L('J. A. BALBINO SERVICOS GRAFICOS', 'Digital', 'Desafio', 37692, 37692, 37692, 'Revisado'),
    L('Editora Littere', 'Digital', 'Usual', 0, 0, 250000, 'Pendente', 'Cliente novo: coleção Ler e Contar'),
    L('ABRO', 'Plana', 'Spot', 3122, 3122, 0, 'Revisado', 'Venda spot'),
    L('ADJI MENSWEAR', 'Digital', 'Spot', 0, 0, 8240, 'Pendente'),
    L('Claro S.A.', 'EzPay', 'Recorrente', 6427122, 6987122, 6987122, 'Revisado', 'Reajuste 2026/2027 de 5%'),
    L('Claro S.A.', 'Transacional', 'Recorrente', 5712153, 5712153, 6187153, 'Revisado', 'Reajuste 2026/2027 de 5%'),
    L('Claro S.A.', 'Plana', 'Spot', 345600, 345600, 345600, 'Revisado'),
    L('Banco Exemplo S.A.', 'Transacional', 'Recorrente', 4920000, 4920000, 5160000, 'Revisado', 'Contrato mensal com reajuste'),
    L('Rede de Ensino Exemplo', 'Provas e Concursos', 'Desafio', 0, 0, 192000, 'Pendente', 'Novo contrato de simulados'),
    // Desafio comercial: o que falta buscar além dos clientes, sem cliente definido
    L(null, 'Plana', 'Desafio', 0, 0, 18876306, 'Revisado', '', { resp: 'Comercial' }),
    L(null, 'Digital', 'Desafio', 0, 0, 15632007, 'Pendente', '', { resp: 'Comercial' }),
    L(null, 'Provas e Concursos', 'Desafio', 0, 0, 7200000, 'Pendente', '', { resp: 'Valter Almeida' }),
    L(null, 'Transacional', 'Desafio', 0, 0, 5186967, 'Pendente', 'RFP CPFL', { resp: 'Ewerton Nunes' }),
    L(null, 'EzPay', 'Desafio', 0, 0, 1441376, 'Pendente', 'Projeto EZX', { resp: 'Ewerton Nunes' }),
  ] };
  // Demais clientes: as outras ~290 linhas do BP, resumidas por tecnologia para os totais baterem com o BP real
  { const TOT = { Digital: [58968024, 75500001], Plana: [41838238, 54000000], 'Provas e Concursos': [24815825, 30000000], Transacional: [21938728, 25453146], EzPay: [10739949, 12300000] };
    BP_TECS.forEach(t => { const ls = BP.linhas.filter(l => l.tec === t); const b = TOT[t][0] - sum(ls.map(l => sum(l.base))), r = TOT[t][1] - sum(ls.map(l => sum(l.rev)));
      BP.linhas.push(L('__demais', t, 'Recorrente', b, b, r, 'Revisado', '', { resumo: true, n: { Digital: 128, Plana: 104, 'Provas e Concursos': 3, Transacional: 29, EzPay: 9 }[t] })); }); }
  const lResp = l => l.resp || (l.cliente && l.cliente !== '__demais' ? respCli(l.cliente) : 'Vários');
  const lNome = l => l.cliente === '__demais' ? `Demais clientes do BP (${l.n} linhas)` : l.cliente ? l.cliente : `Desafio comercial · ${BP_SEG[l.tec]}`;
  const desafio = l => !l.cliente;
  // Carteira: o que já entrou no LogHub para o ano do BP, por cliente × tecnologia × mês
  function carteira() {
    const m = {}; const add = (c, t, k, v, tipo) => { if (+k.slice(0, 4) !== BP_ANO) return; const key = `${c}|${t}`; (m[key] = m[key] || { conf: Array(12).fill(0), ctr: Array(12).fill(0), fat: Array(12).fill(0), pipe: 0 })[tipo][+k.slice(5, 7) - 1] += v; };
    allSkus().forEach(({ p, s }) => {
      if (s.etapa === 'confirmado' && s.previsto) add(p.cliente, tecDoSku(s), mkey(d(s.previsto)), s.valor, 'conf');
      if (s.etapa === 'faturado' && s.emissao) add(p.cliente, tecDoSku(s), mkey(d(s.emissao)), s.valor, 'fat');
      if (s.etapa === 'orcado' || s.etapa === 'executivo') { const key = `${p.cliente}|${tecDoSku(s)}`; (m[key] = m[key] || { conf: Array(12).fill(0), ctr: Array(12).fill(0), fat: Array(12).fill(0), pipe: 0 }).pipe += s.valor; }
    });
    Object.entries(CONTRATOS).forEach(([setor, lst]) => { const t = SETOR_TEC[setor]; if (t) lst.forEach(c => Object.entries(c.meses).forEach(([k, v]) => add(c.cliente, t, k, v, 'ctr'))); });
    return m;
  }
  const cartL = (l, C) => { const x = C[`${l.cliente}|${l.tec}`]; return x ? x.conf.map((v, i) => v + x.ctr[i] + x.fat[i]) : Array(12).fill(0); };
  const pipeL = (l, C) => { const x = C[`${l.cliente}|${l.tec}`]; return x ? x.pipe : 0; };
  const mi = v => `R$ ${nf(v / 1e6, 1)} mi`;
  const varCell = (a, b) => { const dlt = b - a; if (!dlt) return '<span class="muted">–</span>'; return `<span class="${dlt < 0 ? 'c-bad' : 'c-good'}">${dlt < 0 ? '-' : ''}${brl(Math.abs(dlt)).replace(',00', '')}</span>${a ? `<div class="sm muted">${nf(dlt / a * 100, 1)}%</div>` : ''}`; };
  const r0 = v => brl(v).replace(/,\d\d$/, '');

  function bpChart(base, rev, cart) {
    const W = 1040, H = 250, pad = 44, top = 14, bot = 30, mx = Math.max(...base, ...rev) * 1.08, step = 5e6 * Math.ceil(mx / 5e6 / 6);
    const y = v => top + (H - top - bot) * (1 - v / (step * Math.ceil(mx / step))), gw = (W - pad) / 12, bw = gw * .3;
    let g = ''; for (let v = 0; v <= step * Math.ceil(mx / step); v += step) g += `<line x1="${pad}" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="#eee"/><text x="${pad - 6}" y="${y(v) + 4}" text-anchor="end" font-size="11" fill="#888">${v / 1e6} mi</text>`;
    MES.forEach((m, i) => { const x0 = pad + gw * i + gw * .16;
      g += `<rect x="${x0}" y="${y(base[i])}" width="${bw}" height="${y(0) - y(base[i])}" fill="#9aa3ad" rx="2"><title>Base ${m}: ${r0(base[i])}</title></rect>`;
      g += `<rect x="${x0 + bw + 3}" y="${y(rev[i])}" width="${bw}" height="${y(0) - y(rev[i])}" fill="#1d6fb8" rx="2"><title>Revisado ${m}: ${r0(rev[i])}</title></rect>`;
      g += `<rect x="${x0 + 2 * bw + 6}" y="${y(cart[i])}" width="${bw * .55}" height="${Math.max(1.5, y(0) - y(cart[i]))}" fill="#2e9e5b" rx="1"><title>Na carteira ${m}: ${r0(cart[i])}</title></rect>`;
      g += `<text x="${pad + gw * i + gw / 2}" y="${H - 8}" text-anchor="middle" font-size="12" fill="#666">${m[0].toUpperCase() + m.slice(1)}</text>`; });
    return `<svg viewBox="0 0 ${W} ${H}" class="chart" style="width:100%;height:auto">${g}</svg><div class="legend-dots" style="justify-content:center;margin-top:4px"><span><i class="sd" style="background:#9aa3ad"></i>Base ${BP_ANO} (FY ${BP_ANO - 1})</span><span><i class="sd" style="background:#1d6fb8"></i>Revisado</span><span><i class="sd" style="background:#2e9e5b"></i>Já na carteira do LogHub</span></div>`;
  }

  function bp(q) {
    const C = carteira(); const LS = BP.linhas;
    const tot = f => sum(LS.map(l => sum(l[f])));
    const base = tot('base'), rev = tot('rev'), fy = sum(LS.map(l => l.fy));
    const mBase = MES.map((_, i) => sum(LS.map(l => l.base[i]))), mRev = MES.map((_, i) => sum(LS.map(l => l.rev[i]))), mCart = MES.map((_, i) => sum(LS.map(l => cartL(l, C)[i])));
    const cart = sum(mCart), pipe = sum(LS.map(l => pipeL(l, C)));
    const ed = LS.filter(l => !l.resumo), revis = ed.filter(l => l.status === 'Revisado').length;
    const des = LS.filter(desafio), desT = sum(des.map(l => sum(l.rev)));
    const grp = (key, vals) => vals.map(v => { const ls = LS.filter(l => key(l) === v); const b = sum(ls.map(l => sum(l.base))), r = sum(ls.map(l => sum(l.rev))), c = sum(ls.map(l => sum(cartL(l, C)))); return `<tr><td><b>${esc(v)}</b></td><td class="num">${r0(b)}</td><td class="num">${r0(r)}</td><td class="num">${varCell(b, r)}</td><td class="num">${r0(c)}<div class="sm muted">${r ? nf(c / r * 100, 1) : 0}% do revisado</div></td></tr>`; });
    const F = S.bpF; const filt = l => (!F.seg || BP_SEG[l.tec] === F.seg) && (!F.tec || l.tec === F.tec) && (!F.st || l.status === F.st) && (!F.resp || lResp(l) === F.resp);
    const fsel = (k, opts, ph) => `<select class="input" data-bpf="${k}"><option value="">${ph}</option>${opts.map(o => `<option ${F[k] === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
    const linhas = LS.filter(filt).sort((a, b) => (a.cliente === '__demais') - (b.cliente === '__demais') || desafio(a) - desafio(b) || lNome(a).localeCompare(lNome(b)));
    const row = l => { const c = cli(l.cliente); const cr = sum(cartL(l, C)), r = sum(l.rev);
      return `<tr class="${l.resumo ? 'bp-resumo' : 'click'}" ${l.resumo ? '' : `data-act="bp-edit" data-id="${l.id}"`}><td>${c ? `<a href="#/comercial/clientes/${c.cod}"><b>${esc(l.cliente)}</b></a>` : `<b>${esc(lNome(l))}</b>`}<div class="sm muted">${c ? c.cod + ' · ' : ''}${BP_SEG[l.tec]} · ${l.classe}</div>${l.com ? `<div class="sm bp-com">${esc(l.com)}</div>` : ''}</td><td>${l.tec}</td><td>${esc(lResp(l))}</td><td>${l.resumo ? '<span class="muted sm">resumo</span>' : l.status === 'Revisado' ? badge('Revisado', 'good') : badge('Pendente', 'warn')}</td>
        <td class="num">${r0(sum(l.base))}${Math.abs(l.fy - sum(l.base)) > 1 ? `<div class="sm muted">FY ${r0(l.fy)}</div>` : ''}</td><td class="num"><b>${r0(r)}</b></td><td class="num">${varCell(sum(l.base), r)}</td><td class="num">${l.resumo || desafio(l) ? '<span class="muted">—</span>' : `${r0(cr)}<div class="sm muted">${r ? nf(cr / r * 100, 0) : 0}%${pipeL(l, C) ? ` · +${r0(pipeL(l, C))} em negociação` : ''}</div>`}</td></tr>`; };
    return fcTabs('bp') + head('BP', `Business plan de ${BP_ANO} por cliente e tecnologia`, `<select class="input" style="width:110px"><option>${BP_ANO}</option><option disabled>${BP_ANO + 1} (sem BP)</option></select><button class="btn" data-act="bp-nova">+ Incluir linha</button><button class="btn">Exportar</button>`) +
      note(`<b>Novo, vindo do Integrador:</b> cada linha é <b>cliente × tecnologia</b>, com o cliente do cadastro do LogHub (o responsável vem de lá, e o segmento sai da tecnologia). A <b>base</b> é o faturamento de ${BP_ANO - 1} lido do Datasul, sem planilha. A coluna <b>Carteira</b> é o que já entrou no LogHub para ${BP_ANO}: confirmados pela data prevista, contratos por mês e faturados. A tecnologia do orçamento sai da máquina escolhida na etapa 2 (offset = Plana).`) +
      kpis([
        `<div class="stat"><div class="k2">Meta BP ${BP_ANO} <a class="right sm" data-act="bp-meta" style="cursor:pointer">alterar</a></div><div class="v">${r0(BP.meta)}</div><div class="pbar"><i style="width:${Math.min(100, rev / BP.meta * 100)}%"></i></div><div class="d">${nf(rev / BP.meta * 100, 0)}% coberto pelo revisado · faltam ${r0(Math.max(0, BP.meta - rev))}</div></div>`,
        kpi(`BP revisado ${BP_ANO}`, r0(rev), `${nf((rev / base - 1) * 100, 1)}% contra a base · clientes ${r0(rev - desT)} + desafio ${r0(desT)}`, 'c-blue'),
        kpi(`Base ${BP_ANO} · FY ${BP_ANO - 1}`, r0(base), `faturamento ${BP_ANO - 1} do Datasul · revisado ${nf((rev / base - 1) * 100, 1)}% acima`),
        kpi('Já na carteira', r0(cart), `${nf(cart / rev * 100, 2)}% do revisado · ${r0(pipe)} em negociação`, 'c-good'),
        `<div class="stat"><div class="k2">Revisão</div><div class="v">${revis} <span style="font-size:15px;font-weight:500">de ${ed.length} linhas</span></div><div class="pbar"><i style="width:${revis / ed.length * 100}%;background:#2e9e5b"></i></div><div class="d">${ed.length - revis} pendentes</div></div>`]) +
      `<div class="card"><div class="card-head"><h2>${BP_ANO} mês a mês: base × revisado × carteira</h2><button class="btn sm">Planilha</button></div>${bpChart(mBase, mRev, mCart)}</div>
      <div class="card"><div class="card-head"><div><h2>Cobertura do revisado pela carteira</h2><p class="sub" style="margin:0">Quanto de cada mês já está garantido no LogHub (confirmado, contrato ou faturado) e quanto ainda falta vender.</p></div></div>
        <div class="tbl-wrap"><table class="cov"><thead><tr><th></th>${MES.map(m => `<th class="num">${m}</th>`).join('')}<th class="num">Ano</th></tr></thead><tbody>
        <tr><td>Revisado</td>${mRev.map(v => `<td class="num">${nf(v / 1e6, 1)}</td>`).join('')}<td class="num"><b>${nf(rev / 1e6, 1)}</b></td></tr>
        <tr><td>Na carteira</td>${mCart.map(v => `<td class="num c-good">${nf(v / 1e6, 2)}</td>`).join('')}<td class="num c-good"><b>${nf(cart / 1e6, 2)}</b></td></tr>
        <tr><td>Falta vender</td>${mRev.map((v, i) => `<td class="num">${nf((v - mCart[i]) / 1e6, 1)}</td>`).join('')}<td class="num"><b>${nf((rev - cart) / 1e6, 1)}</b></td></tr></tbody></table></div><p class="sm muted" style="margin:8px 0 0">Em R$ milhões.</p></div>
      <div class="card"><div class="card-head"><div><h2>Desafio comercial ${BP_ANO}</h2><p class="sub" style="margin:0">O que o time precisa buscar além dos clientes do BP para chegar ao revisado: <b>${r0(desT)}</b> (${nf(desT / rev * 100, 0)}% do revisado).</p></div></div>
        ${table(['Segmento · tecnologia', 'Responsável', 'Status', { t: 'No ano', num: 1 }, 'Comentário'], des.map(l => `<tr class="click" data-act="bp-edit" data-id="${l.id}"><td><b>${BP_SEG[l.tec]}${BP_SEG[l.tec] !== l.tec ? ' · ' + l.tec : ''}</b></td><td>${esc(lResp(l))}</td><td>${l.status === 'Revisado' ? badge('Revisado', 'good') : badge('Pendente', 'warn')}</td><td class="num">${r0(sum(l.rev))}</td><td class="sm">${esc(l.com)}</td></tr>`).concat(`<tr><td><b>Total</b></td><td></td><td></td><td class="num"><b>${r0(desT)}</b></td><td></td></tr>`))}</div>
      <div class="grid" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr)">
        <div class="card"><h2>Por tecnologia</h2>${table(['', { t: 'Base', num: 1 }, { t: 'Revisado', num: 1 }, { t: 'Variação', num: 1 }, { t: 'Carteira', num: 1 }], grp(l => l.tec, BP_TECS))}</div>
        <div class="card"><h2>Por segmento</h2>${table(['', { t: 'Base', num: 1 }, { t: 'Revisado', num: 1 }, { t: 'Variação', num: 1 }, { t: 'Carteira', num: 1 }], grp(l => BP_SEG[l.tec], ['Editorial', 'Provas e Concursos', 'Transacional', 'EZPAY']))}</div></div>
      <div class="card"><h2>Por responsável</h2>${table(['Responsável', { t: 'Revisado', num: 1 }, { t: 'Carteira', num: 1 }, { t: 'Pendentes', num: 1 }], [...new Set(LS.filter(l => !l.resumo).map(lResp))].map(r => { const ls = LS.filter(l => !l.resumo && lResp(l) === r); return { r, v: sum(ls.map(l => sum(l.rev))), c: sum(ls.map(l => sum(cartL(l, C)))), p: ls.filter(l => l.status === 'Pendente').length }; }).sort((a, b) => b.v - a.v).map(x => `<tr class="click" data-act="bp-resp" data-r="${esc(x.r)}"><td><b>${esc(x.r)}</b></td><td class="num">${r0(x.v)}</td><td class="num">${r0(x.c)}</td><td class="num">${x.p || '–'}</td></tr>`))}<p class="sm muted" style="margin:8px 0 0">Sem as ${sum(LS.filter(l => l.resumo).map(l => l.n))} linhas resumidas em "Demais clientes".</p></div>
      <div class="card" id="bp-linhas"><div class="card-head"><h2>Linhas do BP</h2><span class="sm muted">${linhas.length} de ${LS.length} · revisado ${r0(sum(linhas.map(l => sum(l.rev))))}</span></div>
        <div class="toolbar">${fsel('seg', ['Editorial', 'Provas e Concursos', 'Transacional', 'EZPAY'], 'Segmento')}${fsel('tec', BP_TECS, 'Tecnologia')}${fsel('st', ['Revisado', 'Pendente'], 'Status')}${fsel('resp', BP_RESPS.concat('Vários'), 'Responsável')}${Object.values(F).some(Boolean) ? '<button class="btn sm ghost" data-act="bp-limpa">Limpar filtro</button>' : ''}</div>
        ${table(['Cliente', 'Tecnologia', 'Responsável', 'Status', { t: `Base ${BP_ANO}`, num: 1 }, { t: `Revisado ${BP_ANO}`, num: 1 }, { t: 'Variação', num: 1 }, { t: `Carteira ${tag('novo')}`, num: 1 }], linhas.map(row), 'bp-tbl')}
        <p class="sm muted" style="margin:10px 0 0">Clique na linha para revisar mês a mês. Cliente e responsável vêm de Clientes; a base vem do faturamento do Datasul.</p></div>`;
  }

  function bpEdit(id) {
    const l = BP.linhas.find(x => x.id === +id); const C = carteira(); const cr = cartL(l, C);
    modal(`<div style="width:min(900px,92vw)"><h3>${esc(lNome(l))}${desafio(l) && BP_SEG[l.tec] === l.tec ? '' : ' · ' + l.tec}</h3><p class="muted" style="margin-top:-6px">${BP_SEG[l.tec]} · ${esc(lResp(l))} · FY ${BP_ANO - 1} ${r0(l.fy)} · base ${r0(sum(l.base))}</p>
      <div class="mgrid6">${MES.map((m, i) => `<div><label class="sm muted">${m[0].toUpperCase() + m.slice(1)}</label><input class="input num" data-bpm="${i}" value="${nf(l.rev[i], 0)}"><div class="sm muted" style="text-align:right">base ${nf(l.base[i], 0)}${cr[i] ? ` · <span class="c-good">cart. ${nf(cr[i], 0)}</span>` : ''}</div></div>`).join('')}</div>
      <div class="row" style="gap:8px;margin:12px 0"><span>Revisado: <b class="c-blue" id="bp-tot">${r0(sum(l.rev))}</b></span><button class="btn sm" data-act="bp-base">Usar a base</button><input class="input" id="bp-ano" style="width:140px" placeholder="Total do ano"><button class="btn sm" data-act="bp-div">Dividir nos 12 meses</button><button class="btn sm ghost" data-act="bp-zero">Zerar</button></div>
      <div class="grid" style="grid-template-columns:200px 1fr;gap:12px"><div class="field"><label>Status</label><select class="input" id="bp-st"><option ${l.status === 'Revisado' ? 'selected' : ''}>Revisado</option><option ${l.status === 'Pendente' ? 'selected' : ''}>Pendente</option></select></div><div class="field"><label>Comentário / justificativa</label><textarea class="input" id="bp-com" rows="2">${esc(l.com)}</textarea></div></div>
      <div class="foot"><button class="btn" data-close="x">Cancelar</button><button class="btn primary" data-act="bp-ok" data-id="${l.id}">Salvar</button></div></div>`);
  }
  const bpNum = v => Number(String(v).replace(/\./g, '').replace(',', '.')) || 0;
  const bpRead = () => [...document.querySelectorAll('[data-bpm]')].map(i => bpNum(i.value));
  const bpWrite = arr => { document.querySelectorAll('[data-bpm]').forEach((inp, i) => inp.value = nf(arr[i], 0)); $('#bp-tot').textContent = r0(sum(arr)); };

  // ================= FORECAST: semana e ano =================
  // No LogHub o forecast não é digitado: sai das entradas. Forecast do mês = faturado no mês (Datasul) + confirmados
  // com data prevista no mês (pedido de venda) + contratos do mês + lançamentos à mão (exceção, com motivo).
  // Publicar a semana congela esse número para comparar com a semana anterior e mandar ao CG.
  const FC_MES = '2026-12';
  const FC_SEMANAS = [{ id: 'S50', de: '07/12/2026', ate: '13/12/2026' }, { id: 'S51', de: '14/12/2026', ate: '20/12/2026' }];
  const SEGS = ['Editorial', 'Transacional', 'EZPAY', 'Provas e Concursos'];
  const segCli = nome => { const c = cli(nome); return c && info(c).grupo ? info(c).grupo : nome; };
  // BP 2026 (o plano do ano corrente) por mês, e dezembro por segmento
  const BP26 = [21403647, 27610764, 14965060, 19136654, 17790660, 16939087, 12698485, 16603420, 24300327, 30409134, 26160801, 10817013];
  const BP26_DEZ_SEG = { Editorial: 7970254, Transacional: 1867000, EZPAY: 979759, 'Provas e Concursos': 0 };
  // Lançamentos à mão: o que ainda não entrou como orçamento ou contrato, sempre com motivo
  const LANC = [{ id: 1, cliente: 'Editora Littere', tec: 'Plana', mes: '2026-12', valor: 571442, motivo: 'Pedido recebido por e-mail; orçamento ainda não lançado no LogHub', quem: 'Ricardo Mattos', em: '15/12/2026' }];
  // Resumo das demais linhas (fora dos clientes do protótipo), para os totais baterem com a reunião da S51
  const FC_REF = { S51: { 'Digital': 8034036, 'Plana': 7505099, 'Transacional': 1888053, 'EzPay': 943616 }, S50: { 'Digital': 7231811, 'Plana': 6752082, 'Transacional': 1888053, 'EzPay': 943616 }, FAT: { 'Digital': 4607305, 'Plana': 2374694, 'Transacional': 1075924, 'EzPay': 154667 }, SEM_LINHA: 10953 };
  // Entradas do mês, por cliente × tecnologia, separadas pela origem
  function fcEntradas(mes) {
    const out = [];
    allSkus().forEach(({ p, s }) => {
      if (s.etapa === 'faturado' && s.emissao && mkey(d(s.emissao)) === mes) out.push({ cliente: p.cliente, tec: tecDoSku(s), origem: 'Faturado', valor: s.valor, fat: s.valor, ref: p.num, orc: s.orc, desc: s.desc });
      if (s.etapa === 'confirmado' && s.previsto && mkey(d(s.previsto)) === mes) out.push({ cliente: p.cliente, tec: tecDoSku(s), origem: 'Confirmado', valor: s.valor, fat: 0, ref: p.num, orc: s.orc, desc: s.desc, previsto: s.previsto });
    });
    Object.entries(CONTRATOS).forEach(([setor, lst]) => { const t = SETOR_TEC[setor]; if (t) lst.forEach(c => { const v = c.meses[mes]; if (v) out.push({ cliente: c.cliente, tec: t, origem: 'Contrato', valor: v, fat: 0, ref: setor, desc: `Contrato ${setor}` }); }); });
    LANC.filter(l => l.mes === mes).forEach(l => out.push({ cliente: l.cliente, tec: l.tec, origem: 'Lançado à mão', valor: l.valor, fat: 0, ref: 'L' + l.id, desc: l.motivo }));
    return out;
  }
  // Forecast por chave cliente|tecnologia; o resumo das demais linhas é fixo (calculado uma vez, na carga)
  function fcProto(mes) { const m = {}; fcEntradas(mes).forEach(e => { const k = `${e.cliente}|${e.tec}`; const x = m[k] = m[k] || { f: 0, fat: 0 }; x.f += e.valor; x.fat += e.fat; }); return m; }
  const somaTec = (m, t, f) => sum(Object.entries(m).filter(([k]) => k.endsWith('|' + t)).map(([, x]) => typeof x === 'number' ? x : x[f]));
  const FC_DEM = {}, FC_DEM_FAT = {};
  { const m0 = fcProto(FC_MES); Object.keys(FC_REF.S51).forEach(t => { FC_DEM[t] = Math.max(0, FC_REF.S51[t] - somaTec(m0, t, 'f')); FC_DEM_FAT[t] = Math.max(0, FC_REF.FAT[t] - somaTec(m0, t, 'fat')); }); }
  function fcMapa(mes) { const m = fcProto(mes); if (mes === FC_MES) Object.keys(FC_DEM).forEach(t => m[`__demais|${t}`] = { f: FC_DEM[t], fat: FC_DEM_FAT[t] }); return m; }
  // Semanas publicadas: S50 congelada; S51 fica em rascunho até publicar
  const FC_PUB = { S50: null, S51: null };
  { const m = fcProto(FC_MES); const s50 = {}; Object.entries(m).forEach(([k, x]) => s50[k] = x.f);
    // na S50 o Araribá 8º ano ainda era executivo e a Littere não tinha lançamento
    s50['Editora Moderna|Plana'] = Math.max(0, (s50['Editora Moderna|Plana'] || 0) - 88410); delete s50['Editora Littere|Plana'];
    Object.keys(FC_REF.S50).forEach(t => s50[`__demais|${t}`] = Math.max(0, FC_REF.S50[t] - somaTec(s50, t)));
    FC_PUB.S50 = { em: '11/12/2026 17:40', por: 'Ricardo Mattos', mapa: s50 }; }
  const fcSegOf = k => BP_SEG[k.split('|')[1]];
  const pct = (a, b) => b ? Math.round(a / b * 100) + '%' : '–';
  const regra = (titulo, itens) => `<details class="regra"><summary>${ic('file')} ${titulo}</summary><ul>${itens.map(i => `<li>${i}</li>`).join('')}</ul></details>`;
  const fcTabs = at => `<div class="tabs" style="margin-bottom:14px">${[['forecast', 'Semana'], ['forecast-ano', 'Ano'], ['bp', 'BP']].map(([k, t]) => `<a class="${k === at ? 'on' : ''}" href="#/planejamento/${k}">${t}</a>`).join('')}</div>`;

  function forecastSemana() {
    const sem = S.fcSem || 'S51'; const w = FC_SEMANAS.find(x => x.id === sem); const prevId = sem === 'S51' ? 'S50' : null;
    const vivo = fcMapa(FC_MES); const pub = FC_PUB[sem];
    const atual = pub ? pub.mapa : Object.fromEntries(Object.entries(vivo).map(([k, x]) => [k, x.f]));
    const ant = prevId && FC_PUB[prevId] ? FC_PUB[prevId].mapa : null;
    const fatK = Object.fromEntries(Object.entries(vivo).map(([k, x]) => [k, x.fat]));
    const tF = sum(Object.values(atual)), tA = ant ? sum(Object.values(ant)) : 0, tFat = sum(Object.values(fatK)) + FC_REF.SEM_LINHA, tBP = sum(Object.values(BP26_DEZ_SEG));
    const ent = fcEntradas(FC_MES);
    const comp = o => sum(ent.filter(e => e.origem === o).map(e => e.valor));
    const ini = d(w.de), fim = d(w.ate);
    const pcpSem = allSkus().filter(({ s }) => ['executivo', 'confirmado', 'faturado'].includes(s.etapa) && s.pcp && isDate(s.pcp.data) && d(s.pcp.data) >= ini && d(s.pcp.data) <= fim);
    const PCP_DEMAIS = 622814 - sum(pcpSem.map(x => x.s.valor));
    const tPcp = sum(pcpSem.map(x => x.s.valor)) + Math.max(0, PCP_DEMAIS);
    const segRow = sg => { const ks = Object.keys({ ...atual, ...(ant || {}) }).filter(k => fcSegOf(k) === sg); const f = sum(ks.map(k => atual[k] || 0)), a = ant ? sum(ks.map(k => ant[k] || 0)) : 0, ft = sum(ks.map(k => fatK[k] || 0)), bp = BP26_DEZ_SEG[sg] || 0;
      const temMao = ent.some(e => e.origem === 'Lançado à mão' && BP_SEG[e.tec] === sg);
      const sub = sg === 'Editorial' ? ['Digital', 'Plana'].map(t => { const kt = ks.filter(k => k.endsWith('|' + t)); return `<tr class="sub" data-act="fc-seg" data-t="${t}"><td style="padding-left:28px">Impressão ${t}</td><td></td><td class="num c-blue">${r0(sum(kt.map(k => atual[k] || 0)))}</td><td></td><td></td><td class="num c-good">${r0(sum(kt.map(k => fatK[k] || 0)))}</td><td class="num">${pct(sum(kt.map(k => fatK[k] || 0)), sum(kt.map(k => atual[k] || 0)))}</td><td></td></tr>`; }).join('') : '';
      return `<tr class="click" data-act="fc-seg" data-s="${sg}"><td><b>${sg}</b>${temMao ? ' <span class="sm muted">inclui lançado à mão</span>' : ''}</td><td class="num muted">${ant ? r0(a) : '–'}</td><td class="num c-blue"><b>${r0(f)}</b></td><td class="num">${r0(bp)}</td><td class="num"><b>${pct(f, bp)}</b></td><td class="num c-good">${r0(ft)}</td><td class="num">${pct(ft, f)}</td><td class="num">${sg === 'Editorial' ? r0(tPcp) : '–'}</td></tr>${sub}`; };
    // pendentes do mês: forecast − faturado, por cliente ou grupo
    const pend = {}; Object.entries(atual).forEach(([k, v]) => { const [c, t] = k.split('|'); if (c === '__demais') return; const g = segCli(c); const x = pend[g] = pend[g] || { g, grupo: g !== c, segs: new Set(), f: 0, fat: 0, refs: new Set() }; x.f += v; x.fat += fatK[k] || 0; x.segs.add(BP_SEG[t]); });
    ent.forEach(e => { const x = pend[segCli(e.cliente)]; if (x && e.ref && /^GRUPO-/.test(e.ref)) x.refs.add(e.ref); });
    const pendL = Object.values(pend).map(x => ({ ...x, saldo: x.f - x.fat })).filter(x => x.saldo > 0).sort((a, b) => b.saldo - a.saldo);
    const demaisPend = sum(Object.entries(atual).filter(([k]) => k.startsWith('__')).map(([k, v]) => v - (fatK[k] || 0)));
    // negócios na mesa: orçamentos e executivos em aberto, pelo mês esperado (data do PCP); não entram no forecast
    const mesa = { 'Dezembro': [], 'Janeiro': [], 'Data já passou (ainda em aberto)': [], 'Sem data prevista': [] };
    allSkus().filter(({ s }) => s.etapa === 'orcado' || s.etapa === 'executivo').forEach(({ p, s }) => { const dt = s.pcp && isDate(s.pcp.data) ? d(s.pcp.data) : null; const k = !dt ? 'Sem data prevista' : dt < HOJE ? 'Data já passou (ainda em aberto)' : mkey(dt) === FC_MES ? 'Dezembro' : mkey(dt) === '2027-01' ? 'Janeiro' : 'Sem data prevista'; mesa[k].push({ p, s }); });
    // mudou desde a semana anterior
    const mud = ant ? Object.keys({ ...atual, ...ant }).map(k => ({ k, a: ant[k] || 0, b: atual[k] || 0 })).filter(x => Math.abs(x.b - x.a) > 1).sort((x, y) => Math.abs(y.b - y.a) - Math.abs(x.b - x.a)) : [];
    const nomeK = k => { const [c, t] = k.split('|'); return c === '__demais' ? `Demais clientes (resumo)` : c; };
    const linkCli = c => { const o = cli(c); return o ? `<a href="#/comercial/clientes/${o.cod}">${esc(c)}</a>` : esc(c); };
    return fcTabs('forecast') + head('Forecast', `Dezembro de 2026 · semana ${sem.slice(1)}, de ${w.de.slice(0, 5)} a ${w.ate.slice(0, 5)} · como a reunião vê o mês`,
      `<select class="input" style="width:170px"><option>dezembro de 2026</option></select><select class="input" data-fcsem style="width:170px">${FC_SEMANAS.map(x => `<option value="${x.id}" ${x.id === sem ? 'selected' : ''}>${x.id} · ${x.de.slice(0, 5)} a ${x.ate.slice(0, 5)}</option>`).join('')}</select>${pub ? badge(`${sem} publicada`, 'good') : badge(`${sem} em rascunho`, 'warn')}<button class="btn" data-act="fc-lanc">+ Lançamento</button>${pub ? '' : `<button class="btn primary" data-act="fc-pub" data-s="${sem}">Publicar ${sem}</button>`}<button class="btn">CG e e-mail</button>`) +
      note(`<b>Muda:</b> no Integrador o forecast vinha de planilha. Aqui ele é <b>calculado das entradas do LogHub</b>: faturado no mês (Datasul) + confirmados com data prevista no mês (pedido de venda) + contratos do mês + lançamentos à mão, que ficam como exceção, com motivo. ${pub ? `A ${sem} foi publicada em ${pub.em} por ${pub.por}: o número ficou congelado.` : `Enquanto a ${sem} não é publicada, o número acompanha as entradas em tempo real; publicar congela a semana para a reunião e para comparar com a próxima.`}`) +
      kpis([kpi('BP do mês', r0(tBP), 'plano do ano para dezembro · <a href="#/planejamento/forecast-ano">ver ano</a>'), kpi(`Forecast ${sem}`, r0(tF), ant ? `${prevId}: ${r0(tA)} (<span class="${tF >= tA ? 'c-good' : 'c-bad'}">${tF >= tA ? '+' : '-'}${r0(Math.abs(tF - tA))}</span>)` : '', 'c-blue'), kpi('Faturado no mês', r0(tFat), `${pct(tFat, tF)} do forecast · ${r0(FC_REF.SEM_LINHA)} sem linha no BP`, 'c-good'), kpi('Previsão da semana (PCP)', r0(tPcp), 'o que o PCP programou para a semana; não muda o forecast')]) +
      `<div style="margin-bottom:16px">${LANC.length ? `<div class="hold" style="margin-top:0">Lançado à mão: ${LANC.map(l => `${esc(l.cliente)} · ${l.tec} · ${r0(l.valor)}: ${esc(l.motivo)} (${esc(l.quem)}, ${l.em}) <button class="btn sm ghost" data-act="fc-lanc-del" data-id="${l.id}">Remover</button>`).join('<br>')}</div>` : ''}</div>
      <div class="card"><h2>Por segmento <span class="sm muted" style="font-weight:400">clique no segmento ou na tecnologia para ver os clientes</span></h2>
        ${table(['Segmento', { t: `Forecast ${prevId || ''}`, num: 1 }, { t: `Forecast ${sem}`, num: 1 }, { t: 'BP', num: 1 }, { t: '% F × BP', num: 1 }, { t: 'Faturado', num: 1 }, { t: '% Fat × F', num: 1 }, { t: 'Previsão semana', num: 1 }], SEGS.map(segRow).concat(`<tr class="sub"><td>Sem linha no BP</td><td></td><td></td><td></td><td></td><td class="num c-good">${r0(FC_REF.SEM_LINHA)}</td><td></td><td></td></tr><tr><td><b>Total</b></td><td class="num">${ant ? r0(tA) : '–'}</td><td class="num"><b>${r0(tF)}</b></td><td class="num"><b>${r0(tBP)}</b></td><td class="num"><b>${pct(tF, tBP)}</b></td><td class="num c-good"><b>${r0(tFat)}</b></td><td class="num"><b>${pct(tFat, tF)}</b></td><td class="num"><b>${r0(tPcp)}</b></td></tr>`))}
        ${S.fcSeg ? (() => { const ks = Object.keys(atual).filter(k => S.fcSeg.t ? k.endsWith('|' + S.fcSeg.t) : fcSegOf(k) === S.fcSeg.s); return `<div class="card" style="margin:14px 0 0;background:#fafafa"><div class="card-head"><h2 style="font-size:15px">${S.fcSeg.t ? 'Impressão ' + S.fcSeg.t : S.fcSeg.s}: clientes</h2><button class="btn sm ghost" data-act="fc-seg-x">Fechar</button></div>${table(['Cliente', 'Tecnologia', { t: 'Forecast', num: 1 }, { t: 'Faturado', num: 1 }, { t: 'Saldo', num: 1 }, 'Origem'], ks.sort((a, b) => (atual[b] || 0) - (atual[a] || 0)).map(k => { const [c, t] = k.split('|'); return `<tr><td>${c === '__demais' ? '<i class="muted">Demais clientes (resumo)</i>' : linkCli(c)}</td><td>${t}</td><td class="num">${r0(atual[k] || 0)}</td><td class="num c-good">${r0(fatK[k] || 0)}</td><td class="num">${r0((atual[k] || 0) - (fatK[k] || 0))}</td><td class="sm">${[...new Set(ent.filter(e => `${e.cliente}|${e.tec}` === k).map(e => e.origem))].join(', ') || '<span class="muted">resumo</span>'}</td></tr>`; }))}</div>`; })() : ''}
        <p class="sm muted" style="margin:8px 0 0">${ant ? `${prevId}: publicada em ${FC_PUB[prevId].em} por ${FC_PUB[prevId].por}.` : ''} BP do mês: plano de 2026 por segmento.</p></div>
      <div class="grid" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr)">
        <div class="card"><div class="card-head"><div><h2>Pendentes do mês</h2><p class="sub" style="margin:0">forecast − faturado, por cliente ou grupo econômico do cadastro</p></div></div>
          ${table(['Cliente / grupo', { t: 'Saldo a faturar', num: 1 }], pendL.map(x => `<tr><td><b>${esc(x.g)}</b>${x.grupo ? ' ' + badge('grupo', 'gray') : ''}<div class="sm muted">${[...x.segs].join(', ')} · forecast ${r0(x.f)} · faturado ${r0(x.fat)}${x.refs.size ? ` · ${[...x.refs].map(r => `<a href="#/comercial/pedido-de-venda/${r}">${r}</a>`).join(', ')}` : ''}</div></td><td class="num"><b>${r0(x.saldo)}</b></td></tr>`).concat(`<tr><td><i class="muted">Demais clientes (resumo)</i></td><td class="num">${r0(demaisPend)}</td></tr><tr><td><b>Total</b></td><td class="num"><b>${r0(sum(pendL.map(x => x.saldo)) + demaisPend)}</b></td></tr>`))}</div>
        <div class="card"><div class="card-head"><div><h2>Previsão da ${sem} (PCP)</h2><p class="sub" style="margin:0">${w.de.slice(0, 5)} a ${w.ate.slice(0, 5)} · SKUs com data do PCP na semana</p></div></div>
          ${table(['Cliente', 'Tecnologia', { t: 'Já faturado', num: 1 }, { t: 'Previsto', num: 1 }], pcpSem.map(({ p, s }) => `<tr><td>${linkCli(p.cliente)}<div class="sm muted"><a href="#/comercial/orcamentos/${s.orc}">${s.orc}</a> · ${esc(s.desc)} · ${esc(s.pcp.maq)}</div></td><td>${tecDoSku(s)}</td><td class="num">${s.etapa === 'faturado' ? r0(s.valor) : '–'}</td><td class="num">${r0(s.valor)}</td></tr>`).concat(PCP_DEMAIS > 0 ? [`<tr><td><i class="muted">Demais clientes (resumo)</i></td><td></td><td></td><td class="num">${r0(PCP_DEMAIS)}</td></tr>`] : []))}
          <p class="sm muted" style="margin:8px 0 0">O cliente vem do cadastro, pelo pedido: some o "#N/A" da planilha do PCP.</p></div></div>
      <div class="grid" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr)">
        <div class="card"><div class="card-head"><div><h2>Negócios na mesa</h2><p class="sub" style="margin:0">orçamentos e executivos em aberto; podem fechar no mês ou no seguinte e não entram no forecast</p></div><a class="btn sm" href="#/comercial/orcamentos">Orçamentos</a></div>
          ${table(['Quando', { t: 'Valor', num: 1 }], Object.entries(mesa).map(([k, arr]) => `<tr><td><b>${k}</b> <span class="sm muted">${new Set(arr.map(x => x.p.cliente)).size} cliente(s)</span>${arr.length ? `<div class="sm muted">${arr.slice(0, 4).map(x => `<a href="#/comercial/orcamentos/${x.s.orc}">${x.s.orc}</a> ${esc(x.p.cliente)}`).join(' · ')}${arr.length > 4 ? ' …' : ''}</div>` : ''}</td><td class="num">${r0(sum(arr.map(x => x.s.valor)))}</td></tr>`))}
          <p class="sm muted" style="margin:8px 0 0">A data vem do PCP no executivo; orçamento sem executivo fica em "sem data prevista".</p></div>
        <div class="card"><div class="card-head"><h2>Mudou desde a ${prevId || '–'}</h2><span class="sm muted">${mud.length} linhas</span></div>
          ${ant ? table(['Cliente', { t: 'Mudança', num: 1 }], mud.slice(0, 10).map(x => `<tr><td><b>${esc(nomeK(x.k))}</b><div class="sm muted">Impressão ${x.k.split('|')[1]} · ${fcSegOf(x.k)}</div></td><td class="num"><span class="sm muted">${r0(x.a)} → ${r0(x.b)}</span> <b class="${x.b > x.a ? 'c-good' : 'c-bad'}">${x.b > x.a ? '+' : '-'}${r0(Math.abs(x.b - x.a))}</b></td></tr>`)) : '<div class="muted">Primeira semana do mês.</div>'}</div></div>` +
      regra('Regra de cálculo (para o desenvolvimento)', [
        '<b>Forecast do mês</b> por cliente × tecnologia = Σ faturado no mês (NF do Datasul cruzada com a OP) + Σ SKUs confirmados com data prevista no mês + Σ contratos do mês + Σ lançamentos à mão do mês.',
        '<b>Tecnologia</b> do SKU = tecnologia da máquina escolhida na etapa 2 do orçamento (offset → Plana; digital → Digital). Contrato: EZPAY → EzPay, Transacional → Transacional, Simulados → Provas e Concursos. <b>Segmento</b> sai da tecnologia.',
        '<b>Publicar semana</b> grava um retrato (semana, cliente, tecnologia, valor, quem, quando). "Forecast S50", "Mudou desde a S50" e a tabela do Ano leem esses retratos; o rascunho é sempre o cálculo ao vivo.',
        '<b>Faturado no mês</b> = NFs do Datasul com emissão no mês. NF de cliente × tecnologia sem linha no BP aparece em "Sem linha no BP".',
        '<b>Previsão da semana (PCP)</b> = SKUs em executivo, confirmado ou faturado com data do PCP dentro da semana. Não altera o forecast.',
        '<b>Pendentes</b> = forecast − faturado, somado pelo grupo econômico do cadastro do cliente.',
        '<b>Negócios na mesa</b> = SKUs em orçado ou executivo, agrupados pelo mês da data do PCP. Não entram no forecast.',
        '<b>Lançamento à mão</b>: cliente, tecnologia, mês, valor e motivo obrigatórios; some quando o pedido real entra (o comercial remove ou o sistema sugere ao achar orçamento do mesmo cliente × tecnologia no mês).']);
  }

  // Ano: BP × forecast publicado × realizado, mês a mês e acumulado
  const ANO26 = { fc: [17626681, 21226858, 20012340, 26665823, 22722117, 20809162, 18190712, 16020710, 25540393, 35951405, 29210513, null], fcSem: [null, null, null, null, null, null, null, null, null, 'S44', 'S49', 'S51'],
    real: [21137957, 22132997, 20677585, 27650876, 21676437, 21594722, 19031717, 15564546, 22565465, 33095160, 28807497, null],
    ebBP: [1442423, 4769966, -491895, 887175, 1589338, 246444, -1894185, -518078, 2953694, 4802470, null, null], ebR: [2550184, 383783, 1240659, 3164812, 2133974, 1087662, -230876, -153008, 1202426, 5576554, null, null] };
  function forecastAno() {
    const ano = S.fcAno || 2026; const ate = S.fcAte ?? 11;
    let bp, fc, real, ebB = Array(12).fill(null), ebR = Array(12).fill(null), fonte, fsem;
    if (ano === 2026) { const sem = forecastSemanaTotais(); bp = BP26; fc = ANO26.fc.map((v, i) => i === 11 ? sem.f : v); real = ANO26.real.map((v, i) => i === 11 ? sem.fat : v); ebB = ANO26.ebBP; ebR = ANO26.ebR; fsem = ANO26.fcSem.map((v, i) => i === 11 ? sem.sem : v); fonte = i => i < 11 ? 'Datasul' : 'Datasul + LogHub'; }
    else { const C = carteira(); bp = MES.map((_, i) => sum(BP.linhas.map(l => l.rev[i]))); fc = MES.map((_, i) => sum(BP.linhas.map(l => cartL(l, C)[i]))); real = MES.map(() => 0); fsem = Array(12).fill('carteira'); fonte = () => 'carteira'; }
    const ytd = a => sum(a.slice(0, ate + 1).map(v => v || 0));
    const ebMes = ebR.map(v => v != null); const ultEb = ebMes.lastIndexOf(true);
    const ebYb = sum(ebB.slice(0, Math.min(ate, ultEb) + 1).map(v => v || 0)), ebYr = sum(ebR.slice(0, Math.min(ate, ultEb) + 1).map(v => v || 0)), rYeb = sum(real.slice(0, Math.min(ate, ultEb) + 1).map(v => v || 0)), bYeb = sum(bp.slice(0, Math.min(ate, ultEb) + 1));
    const W = 1040, H = 230, pad = 44, top = 10, bot = 28, mx = Math.max(...bp, ...fc.map(v => v || 0), ...real.map(v => v || 0)) * 1.1, gw = (W - pad) / 12, y = v => top + (H - top - bot) * (1 - v / mx);
    let g = ''; for (let v = 0; v <= mx; v += 1e7) g += `<line x1="${pad}" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="#eee"/><text x="${pad - 6}" y="${y(v) + 4}" text-anchor="end" font-size="11" fill="#888">${v / 1e6} mi</text>`;
    MES.forEach((m, i) => { const x0 = pad + gw * i + gw * .2, bw = gw * .28; g += `<rect class="${i === ate ? 'on' : ''}" data-act="fc-ate" data-i="${i}" x="${pad + gw * i + 2}" y="${top}" width="${gw - 4}" height="${H - top - bot}" fill="${i === ate ? '#eef5fb' : 'transparent'}" style="cursor:pointer"/>`;
      g += `<rect x="${x0}" y="${y(bp[i])}" width="${bw}" height="${y(0) - y(bp[i])}" fill="#9aa3ad" rx="2" pointer-events="none"/>`;
      if (real[i]) g += `<rect x="${x0 + bw + 3}" y="${y(real[i])}" width="${bw}" height="${y(0) - y(real[i])}" fill="#2e9e5b" rx="2" pointer-events="none"/>`;
      g += `<text x="${pad + gw * i + gw / 2}" y="${H - 8}" text-anchor="middle" font-size="12" fill="#666" pointer-events="none">${m[0].toUpperCase() + m.slice(1)}</text>`; });
    const pts = fc.map((v, i) => v == null ? null : `${pad + gw * i + gw / 2},${y(v)}`).filter(Boolean).join(' ');
    g += `<polyline points="${pts}" fill="none" stroke="#1d6fb8" stroke-width="2.5" pointer-events="none"/>` + fc.map((v, i) => v == null ? '' : `<circle cx="${pad + gw * i + gw / 2}" cy="${y(v)}" r="3.5" fill="#1d6fb8" pointer-events="none"/>`).join('');
    const rows = MES.map((m, i) => `<tr class="${i === ate ? 'cur-row' : ''}"><td><b>${MESL[i][0].toUpperCase() + MESL[i].slice(1)}</b></td><td class="num">${r0(bp[i])}</td><td class="num">${ebB[i] != null ? `${r0(ebB[i])}<div class="sm muted">margem ${nf(ebB[i] / bp[i] * 100, 1)}%</div>` : '–'}</td><td class="num">${fc[i] != null ? r0(fc[i]) : '–'}${fsem[i] ? `<span class="sm muted"> ${fsem[i] === 'carteira' ? '' : fsem[i]}</span>` : ''}</td><td class="num">${real[i] ? r0(real[i]) : '–'}</td><td class="num">${ebR[i] != null ? `${r0(ebR[i])}<div class="sm muted">margem ${nf(ebR[i] / real[i] * 100, 1)}%</div>` : (real[i] ? '<span class="sm muted">aguardando Financeiro</span>' : '–')}</td><td class="num">${ebR[i] != null && ebB[i] ? pct(ebR[i], ebB[i]) : '–'}</td><td class="num">${real[i] ? pct(real[i], bp[i]) : '–'}</td><td class="num">${real[i] && fc[i] ? pct(real[i], fc[i]) : '–'}</td><td class="num">${real[i] ? r0(sum(real.slice(0, i + 1).map(v => v || 0))) : '–'}</td></tr>`);
    return fcTabs('forecast-ano') + head('Forecast', `${ano} · BP, forecast publicado e realizado, mês a mês e acumulado`, `<select class="input" data-fcano style="width:110px"><option ${ano === 2026 ? 'selected' : ''}>2026</option><option ${ano === 2027 ? 'selected' : ''}>2027</option></select><select class="input" data-fcate style="width:170px">${MESL.map((m, i) => `<option value="${i}" ${i === ate ? 'selected' : ''}>até ${m}</option>`).join('')}</select><button class="btn">Exportar</button>`) +
      note(`<b>Muda:</b> o <b>BP</b> vem da tela BP (${ano === 2027 ? 'revisado de 2027' : 'plano de 2026'}); o <b>forecast</b> de cada mês é a última semana publicada no mês (${ano === 2027 ? 'em 2027, por enquanto, a carteira já no LogHub' : 'dezembro é a semana atual'}); o <b>realizado</b> é o faturamento do Datasul; o <b>EBITDA realizado</b> vem do fechamento do Financeiro, sem digitação: enquanto a controladoria não fecha o mês, fica "aguardando".`) +
      `<div class="grid fc-box" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr)"><div class="card"><div class="sm muted" style="text-transform:uppercase;letter-spacing:.04em">${MESL[ate]} · ${ano === 2026 && ate === 11 ? 'forecast de agora' : 'mês'}</div><div class="grid" style="grid-template-columns:repeat(3,1fr);margin-top:8px">${kpi('BP', r0(bp[ate]))}${kpi('Forecast', fc[ate] != null ? r0(fc[ate]) : '–', fc[ate] != null ? pct(fc[ate], bp[ate]) + ' do BP' : '', 'c-blue')}${kpi('Realizado', real[ate] ? r0(real[ate]) : '–', real[ate] ? `${pct(real[ate], bp[ate])} do BP · ${pct(real[ate], fc[ate])} do forecast` : '', 'c-good')}</div></div>
        <div class="card"><div class="sm muted" style="text-transform:uppercase;letter-spacing:.04em">YTD · janeiro a ${MESL[ate]}</div><div class="grid" style="grid-template-columns:repeat(3,1fr);margin-top:8px">${kpi('BP', r0(ytd(bp)))}${kpi('Forecast', r0(ytd(fc)), pct(ytd(fc), ytd(bp)) + ' do BP', 'c-blue')}${kpi('Realizado', r0(ytd(real)), ytd(real) ? `${pct(ytd(real), ytd(bp))} do BP · ${pct(ytd(real), ytd(fc))} do forecast` : '', 'c-good')}</div></div></div>` +
      (ano === 2026 ? kpis([kpi('Realizado YTD (com EBITDA)', r0(rYeb), `${pct(rYeb, bYeb)} do BP · até ${MESL[Math.min(ate, ultEb)]}`), kpi('EBITDA realizado YTD', r0(ebYr), `margem ${nf(ebYr / rYeb * 100, 1)}% · Financeiro`, 'c-good'), kpi('EBITDA do BP YTD', r0(ebYb), `margem ${nf(ebYb / bYeb * 100, 1)}% · mesmo período`), kpi('EBITDA × BP YTD', pct(ebYr, ebYb), `${ebYr >= ebYb ? '+' : '-'}${r0(Math.abs(ebYr - ebYb))} em relação ao BP`, 'c-blue')]) : '') +
      `<div class="card"><div class="card-head"><h2>${ano} mês a mês <span class="sm muted" style="font-weight:400">clique no mês para mudar o acumulado</span></h2><span class="sm muted">BP ano ${r0(sum(bp))} · forecast ${r0(sum(fc.map(v => v || 0)))} · realizado ${r0(sum(real.map(v => v || 0)))}</span></div><svg viewBox="0 0 ${W} ${H}" class="chart" style="width:100%;height:auto">${g}</svg><div class="legend-dots" style="justify-content:center"><span><i class="sd" style="background:#9aa3ad"></i>BP</span><span><i class="sd" style="background:#1d6fb8"></i>Forecast publicado</span><span><i class="sd" style="background:#2e9e5b"></i>Realizado</span></div></div>
      <div class="card" id="fc-ano-tbl"><h2>Tabela do ano</h2>${table(['Mês', { t: 'BP', num: 1 }, { t: 'EBITDA do BP', num: 1 }, { t: 'Forecast', num: 1 }, { t: 'Realizado', num: 1 }, { t: 'EBITDA realizado', num: 1 }, { t: 'EBITDA × BP', num: 1 }, { t: 'Real. × BP', num: 1 }, { t: 'Real. × Fcst', num: 1 }, { t: 'YTD realizado', num: 1 }], rows)}
        ${ano === 2026 ? `<p class="sm muted" style="margin:8px 0 0">Dezembro lê a <a href="#/planejamento/forecast">semana atual</a>. Na migração, janeiro a novembro entram como histórico (forecasts publicados no Integrador e NFs do Datasul).</p>` : `<p class="sm muted" style="margin:8px 0 0">BP de 2027 da <a href="#/planejamento/bp">tela BP</a>; o forecast publicado de cada mês passa a existir quando as semanas de 2027 forem publicadas.</p>`}</div>` +
      regra('Regra de cálculo (para o desenvolvimento)', [
        '<b>BP do mês</b> = Σ revisado das linhas do BP no mês (ano corrente: BP aprovado do ano).',
        '<b>Forecast do mês</b> = total da última semana publicada dentro do mês; mês corrente sem semana publicada usa o rascunho ao vivo.',
        '<b>Realizado</b> = Σ NFs do Datasul com emissão no mês (o mesmo "Faturado no mês" da Semana).',
        '<b>EBITDA realizado</b> = fechamento do Financeiro (data lake mg1/controladoria) por mês; mês sem fechamento fica pendente e fora do YTD de EBITDA.',
        '<b>YTD</b> soma de janeiro até o mês escolhido; o YTD de EBITDA vai até o último mês com EBITDA realizado.',
        '<b>Migração</b>: 2026 de janeiro a novembro entra como carga histórica (forecasts publicados e EBITDA informados no Integrador); a partir daí tudo é calculado.']);
  }
  // totais de dezembro usados pelo Ano (mesma conta da Semana)
  function forecastSemanaTotais() { const sem = FC_PUB.S51 ? 'S51' : 'S51'; const vivo = fcMapa(FC_MES); const atual = FC_PUB.S51 ? FC_PUB.S51.mapa : Object.fromEntries(Object.entries(vivo).map(([k, x]) => [k, x.f])); return { f: sum(Object.values(atual)), fat: sum(Object.values(vivo).map(x => x.fat)) + FC_REF.SEM_LINHA, sem: FC_PUB.S51 ? 'S51' : 'S51 (rascunho)' }; }

  function clientes(q, sub) {
    if (sub && CLIENTES.some(c => c.cod === sub)) return clienteDet(sub);
    return head('Lista de clientes', 'Clientes cadastrados no Metrics, com busca por nome, código ou CNPJ/CPF.', '<button class="btn primary" data-act="cli-novo">+ Novo cliente</button>') +
      note('<b>Muda:</b> a <b>condição de pagamento</b> é cadastrada dentro do cliente. Ela decide onde o valor do cliente cai nos quadros: Pago ou A receber no Kanban, e o mês em Previsão e A performar. Use ▸ para ver a matriz, as filiais e as marcas do cliente. <b>Novo:</b> um cliente pode ser arquivado; ele sai da lista e dos seletores, mas o histórico fica guardado em Arquivados.') +
      `<div class="card"><div class="toolbar"><div class="input grow search">${ic('search')}<span>Buscar</span></div><div class="seg"><button data-act="cx-arq-tab" data-v="0" class="${!S.cArq ? 'on' : ''}">Ativos (${CLIENTES.filter(c => c.ativo !== false).length})</button><button data-act="cx-arq-tab" data-v="1" class="${S.cArq ? 'on' : ''}">Arquivados (${CLIENTES.filter(c => c.ativo === false).length})</button></div></div>${table(['', 'Código', 'Nome', 'CNPJ/CPF', `Condição de pagamento ${tag('novo')}`, `Estrutura ${tag('novo')}`, 'Situação'], CLIENTES.filter(c => (c.ativo === false) === S.cArq).map(c => { const x = info(c), op = S.cOpen[c.cod];
        const sub = op ? `<tr class="tree-row"><td></td><td colspan="6"><div class="tree-box"><div><div class="ksubh"><span>CNPJs</span><button class="btn sm" data-act="cx-filial" data-cod="${c.cod}">+ Filial</button></div><div class="tree-line">${badge('Matriz')} <b>${c.cnpj}</b> <span class="muted">${esc(c.nome)}</span></div>${x.filiais.map(f => `<div class="tree-line tl2"><span class="tree">└</span>${badge('Filial', 'gray')} ${f[0]} <span class="muted">${esc(f[1])}</span></div>`).join('') || '<div class="muted tl2">Nenhuma filial abaixo desta matriz.</div>'}</div><div><div class="ksubh"><span>Marcas</span><button class="btn sm" data-act="cx-marca" data-cod="${c.cod}">+ Marca</button></div><div class="row">${x.marcas.map(m => `<span class="chip">${esc(m)}</span>`).join('') || '<span class="muted">Nenhuma marca cadastrada.</span>'}</div></div></div></td></tr>` : '';
        return `<tr class="click" data-href="#/comercial/clientes/${c.cod}"><td style="width:36px"><button class="btn sm ghost xbtn" data-act="cx-open" data-cod="${c.cod}" title="Ver CNPJs e marcas">${op ? '▾' : '▸'}</button></td><td>${c.cod}</td><td><a class="id" href="#/comercial/clientes/${c.cod}">${esc(c.nome)}</a>${x.grupo ? `<div class="sm">${esc(x.grupo)}</div>` : ''}</td><td>${c.cnpj}</td><td>${CONDS[c.cond].nome}</td><td class="sm">${1 + x.filiais.length} CNPJ${x.filiais.length ? 's' : ''} · ${x.marcas.length} marca${x.marcas.length === 1 ? '' : 's'}</td><td>${c.ativo === false ? badge('Arquivado', 'gray') : badge('Ativo', 'good')}</td></tr>${sub}`; }).concat(S.cArq && !CLIENTES.some(c => c.ativo === false) ? ['<tr><td colspan="7" class="muted" style="text-align:center;padding:24px">Nenhum cliente arquivado.</td></tr>'] : []))}</div>`;
  }

  function clienteDet(cod) {
    const i = CLIENTES.findIndex(c => c.cod === cod), c = CLIENTES[i], x = info(c), t = S.cTab; S.cCod = cod;
    const negs = allSkus().map(x => x.s).filter(n => n.cliente === c.nome && n.etapa !== 'perdido');
    const kv = arr => `<div class="kv">${arr.map(([k, v]) => `<div><div class="k">${k}</div><div class="v">${v}</div></div>`).join('')}</div>`;
    const inp = (f, w = '100%') => `<input class="input" style="width:${w}" data-cx="${f}" value="${esc(x[f])}">`;
    const sel = (f, opts) => `<select class="input" data-cx="${f}">${opts.map(o => `<option ${o === x[f] ? 'selected' : ''}>${o}</option>`).join('')}</select>`;
    const tabs = [['comercial', 'Comercial'], ['geral', 'Geral'], ['contatos', 'Contatos'], ['estrutura', 'CNPJs e marcas'], ['docs', 'Documentos']];
    const fiscalBadge = x.fiscal === 'Regular' ? badge('Regular', 'good') : badge(x.fiscal, 'bad');
    let body = '';
    if (t === 'geral') {
      body = `<div class="card"><h2>Identificação</h2><p class="sub">Dados gerais do cliente.</p>${kv([['Razão social', esc(c.nome)], ['CNPJ da matriz', c.cnpj], ['Grupo econômico', esc(x.grupo) || '<span class="muted">sem grupo</span>'], ['Situação', `<select class="input" data-sit="${i}"><option value="1">Ativo</option><option value="0" ${c.ativo === false ? 'selected' : ''}>Arquivado</option></select>`]])}</div>
        <div class="card"><h2>Códigos do cliente ${tag('novo')}</h2><p class="sub">Um só cliente no LogHub, ligado ao código de cada sistema.</p>${kv([['ID LogHub', c.cod], ['Código Datasul', inp('datasul')], ['Código Metrics', inp('metrics')], ['CNPJs ligados', 1 + x.filiais.length]])}</div>
                <div class="card"><h2>Pagamento e fiscal ${tag('novo')}</h2><p class="sub">A condição de pagamento define Pago e A receber no Kanban e a data A performar.</p>${kv([['Condição de pagamento', `<select class="input" data-cond="${i}">${Object.entries(CONDS).map(([k, v]) => `<option value="${k}" ${k === c.cond ? 'selected' : ''}>${v.nome}</option>`).join('')}</select>`], ['Regime tributário', sel('regime', REGIMES)], ['Regularidade fiscal', sel('fiscal', ['Regular', 'Com pendência'])], ['Certidão negativa válida até', inp('cnd')]])}<div class="aperf" style="margin-top:14px">${ic('calendar')} Exemplo: previsto em ${fd(HOJE)} → a performar em ${parcelas(1, HOJE, c.cond).map(p => `<b>${fd(p.data)}</b>`).join(' · ')}. Mudar a condição aqui muda o Kanban, a Previsão e o A performar deste cliente.</div><p class="muted" style="margin:12px 0 0">Situação hoje: ${fiscalBadge}</p></div>`;
    } else if (t === 'estrutura') {
      const irmaos = x.grupo ? CLIENTES.filter(o => o !== c && info(o).grupo === x.grupo) : [];
      body = `<div class="card"><div class="card-head"><div><h2>Guarda-chuva ${tag('novo')}</h2><p class="sub" style="margin:0">Grupo econômico, matriz e filiais. Os valores das filiais somam no cliente.</p></div><div class="actions"><button class="btn" data-act="cx-filial">+ Filial</button></div></div>
        <div class="field" style="max-width:360px"><label>Grupo econômico</label>${inp('grupo')}</div>
        ${table(['CNPJ', 'Tipo', 'Descrição'], [`<tr><td><b>${c.cnpj}</b></td><td>${badge('Matriz')}</td><td>${esc(c.nome)}</td></tr>`].concat(x.filiais.map(f => `<tr><td><span class="tree" style="color:#bbb">└</span> ${f[0]}</td><td>${badge('Filial', 'gray')}</td><td>${esc(f[1])}</td></tr>`)))}
        ${irmaos.length ? `<p class="muted" style="margin:12px 0 0">Outros clientes do ${esc(x.grupo)}: ${irmaos.map(o => `<a href="#/comercial/clientes/${o.cod}">${esc(o.nome)}</a>`).join(', ')}</p>` : ''}</div>
        <div class="card"><div class="card-head"><div><h2>Marcas ${tag('novo')}</h2><p class="sub" style="margin:0">Marcas e selos do cliente, para separar orçamentos e relatórios.</p></div><div class="actions"><button class="btn" data-act="cx-marca">+ Marca</button></div></div>
        <div class="row">${x.marcas.map(m => `<span class="chip">${esc(m)}</span>`).join('') || '<span class="muted">Nenhuma marca cadastrada.</span>'}</div></div>`;
    } else if (t === 'contatos') {
      const livres = REPS.filter(r => !x.reps.includes(r.cod));
      body = `<div class="card"><div class="card-head"><div><h2>Contatos ${tag('novo')}</h2><p class="sub" style="margin:0">Quem é quem no cliente. Ao montar uma proposta, você escolhe daqui o contato que a recebe.</p></div><div class="actions"><button class="btn primary" data-act="ct-novo">+ Contato</button></div></div>
        ${x.contatos.length ? table(['Nome', 'Cargo', 'Papel na organização', 'E-mail', 'Telefone', ''], x.contatos.map((ct, j) => `<tr><td><b>${esc(ct.nome)}</b>${ct.principal ? ' ' + badge('Principal') : ''}</td><td>${esc(ct.cargo)}</td><td>${badge(ct.papel, 'gray')}</td><td class="sm">${esc(ct.email)}</td><td class="sm">${esc(ct.tel)}</td><td style="text-align:right;white-space:nowrap">${ct.principal ? '' : `<button class="btn sm ghost" data-act="ct-princ" data-j="${j}">Tornar principal</button>`}<button class="btn sm danger" data-act="ct-del" data-j="${j}">Remover</button></td></tr>`)) : '<div class="stub">Nenhum contato ainda.</div>'}</div>
        <div class="card"><div class="card-head"><div><h2>Representantes ${tag('novo')}</h2><p class="sub" style="margin:0">Representantes comerciais desta conta, escolhidos da base do Metrics.</p></div><div class="actions">${livres.length ? `<select class="input" data-rep-add><option value="">+ Vincular representante</option>${livres.map(r => `<option value="${r.cod}">${esc(r.nome)} · ${esc(r.regiao)}</option>`).join('')}</select>` : ''}</div></div>
        ${x.reps.length ? table(['Código Metrics', 'Representante', 'Região', 'E-mail', ''], x.reps.map(cod => { const r = REPS.find(o => o.cod === cod); return `<tr><td>${r.cod}</td><td><b>${esc(r.nome)}</b></td><td>${esc(r.regiao)}</td><td class="sm">${esc(r.email)}</td><td style="text-align:right"><button class="btn sm danger" data-act="rep-del" data-r="${r.cod}">Desvincular</button></td></tr>`; })) : '<div class="muted">Conta atendida direto, sem representante.</div>'}</div>`;
    } else if (t === 'docs') {
      body = `<div class="card"><div class="card-head"><div><h2>Documentos ${tag('novo')}</h2><p class="sub" style="margin:0">Contratos, aditivos, cartão CNPJ e certidões do cliente.</p></div><div class="actions"><button class="btn primary" data-act="cx-doc">+ Documento</button></div></div>
        <div class="drop" style="margin-bottom:14px">${ic('upload')} <b>Arraste arquivos aqui</b> ou use + Documento</div>
        ${x.docs.length ? table(['Documento', 'Tipo', 'Enviado em'], x.docs.map(dc => `<tr><td>${ic('file')} <b>${esc(dc[0])}</b></td><td>${badge(dc[1], dc[1] === 'Contrato' ? '' : 'gray')}</td><td class="sm">${dc[2]}</td></tr>`)) : '<div class="stub">Nenhum documento ainda.</div>'}</div>`;
    } else {
      const ganhos = negs.filter(n => n.etapa !== 'orcado').length, fat = negs.filter(n => n.etapa === 'faturado');
      const aRec = sum(fat.map(n => situFat(n).aberto)), tick = negs.length ? sum(negs.map(n => n.valor)) / negs.length : 0;
      const etq = { orcado: 'Orçado', executivo: 'Executivo', confirmado: 'Confirmado', faturado: 'Faturado' };
      body = note('Resumo comercial só deste cliente, lido dos orçamentos e do Datasul. Comparar clientes entre si continua nos relatórios do Financeiro.') +
        kpis([kpi('Orçamentos', negs.length, ''), kpi('Conversão', negs.length ? Math.round(ganhos / negs.length * 100) + '%' : '—', `${ganhos} ganhos`, 'c-blue'), kpi('Ticket médio', brl(tick), ''), kpi('Faturado', brl(sum(fat.map(n => n.valor))), '', 'c-good'), kpi('A receber', brl(aRec), '', 'c-warn')]) +
        kpis([kpi('Preço por página', '—', 'a ligar: calculadora do LogHub'), kpi('Margem de contribuição', '—', 'a ligar: MG1'), kpi('EBITDA do cliente', '—', 'a ligar: Financeiro')]) +
        `<div class="card"><h2>Negócios do cliente</h2><p class="sub">Do orçado ao faturado.</p>${negs.length ? table(['Orçamento', 'Descrição', { t: 'Valor', num: 1 }, 'Etapa', 'Desde'], negs.map(n => `<tr><td><a class="id">${n.orc}</a><div class="sm">${n.grupo}</div></td><td>${esc(n.desc)}</td><td class="num">${brl(n.valor)}</td><td>${badge(etq[n.etapa], n.etapa === 'faturado' ? 'good' : n.etapa === 'orcado' ? 'gray' : '')}</td><td class="sm">${n.desde}</td></tr>`)) : '<div class="stub">Nenhum orçamento deste cliente.</div>'}</div>`;
    }
    return head(esc(c.nome), `Código ${c.cod} · ${c.cnpj}${x.grupo ? ' · ' + esc(x.grupo) : ''}`, `${c.ativo === false ? badge('Arquivado', 'gray') : ''}<span class="chip">${CONDS[c.cond].nome}</span><span class="chip">${x.regime}</span>${fiscalBadge}<button class="btn sm" data-act="cx-arq" data-cod="${c.cod}">${c.ativo === false ? 'Reativar cliente' : 'Arquivar cliente'}</button>`, `<div class="crumbs"><a href="#/comercial/clientes">← Lista de clientes</a></div>`) +
      `<div class="ul-tabs">${tabs.map(([k, l]) => `<a class="${k === t ? 'on' : ''}" style="cursor:pointer" data-act="cx-tab" data-t="${k}">${l}</a>`).join('')}</div>` + body;
  }

  const novoCliCampos = () => `<div class="field"><label>Nome do cliente</label><input class="input" id="nc-nome" placeholder="ex.: Vivo S.A."></div><div class="field"><label>CNPJ/CPF</label><input class="input" id="nc-cnpj" placeholder="00.000.000/0000-00"></div><div class="field"><label>Condição de pagamento</label><select class="input" id="nc-cond">${Object.entries(CONDS).map(([k, v]) => `<option value="${k}" ${k === 'd30' ? 'selected' : ''}>${v.nome}</option>`).join('')}</select></div>`;
  const criaCli = () => { const nome = ($('#nc-nome')?.value || '').trim(); if (!nome) { toast('Informe o nome do cliente'); return null; } const ex = CLIENTES.find(c => c.nome.toLowerCase() === nome.toLowerCase()); if (ex) return ex.nome; CLIENTES.push({ cod: String(Math.max(...CLIENTES.map(c => +c.cod)) + 1), nome, cnpj: $('#nc-cnpj').value.trim() || '—', cond: $('#nc-cond').value }); return nome; };
  const stub = t => head(t, '') + '<div class="stub">Tela do LogHub de hoje, sem mudança nesta etapa.</div>';
  const planVazia = t => head(esc(t), '') + '<div class="stub">Tela em branco. Vamos desenhar juntos.</div>';

  // ---------- roteador ----------
  function render() {
    const raw = location.hash.replace(/^#/, '') || '/';
    const [path, qs] = raw.split('?'); const q = new URLSearchParams(qs || '');
    const [mod, page, sub] = path.split('/').filter(Boolean);
    const app = $('#app');
    if (!mod) { app.innerHTML = home() + protoBar(); return; }
    if (!MODS[mod]) { location.hash = '#/'; return; }
    const lista = e => q => { S.kv = 'lista'; S.kTab = e; return kanban(q); };
    const R = { comercial: { 'novo-orcamento': novoOrcamento, solicitacao: (q, sub) => sub ? pedidoDet(sub) : orcamentos(q), grupo: (q, sub) => sub ? pedidoDet(sub) : orcamentos(q), 'pedido-de-venda': (q, sub) => sub ? pedidoDet(sub) : pedidos(), faturados: lista('faturado'), orcamentos: (q, sub) => sub ? orcamentoDet(sub, q) : orcamentos(q), executivos: lista('executivo'), confirmados: lista('confirmado'), kanban, previsao, 'a-performar': aPerformar, contratos, clientes }, planejamento: { 'key-account': () => planVazia('Key Account'), bp: () => planVazia('BP'), sop: () => planVazia('S&OP'), conselho: () => planVazia('Conselho') } };
    const fn = (R[mod] || {})[page];
    const pk = ['executivos', 'confirmados', 'faturados'].includes(page) ? 'kanban' : page;
    const item = MODS[mod].nav.find(n => Array.isArray(n) && n[0] === page);
    app.innerHTML = layout(mod, pk, fn ? fn(q, sub) : stub(item ? item[1] : 'LogHub')) + protoBar();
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
      if (a === 'pv') { S.pv = act.dataset.v; render(); return; }
      if (a === 'perfil') { S.perfil = act.dataset.v; if (S.perfil === 'pcp') { S.kv = 'lista'; S.kTab = 'executivo'; } render(); return; }
      if (a === 'kview') { S.kv = act.dataset.v; render(); return; }
      if (a === 'ktab') { S.kTab = act.dataset.v; render(); return; }
      if (a === 'harea') { S.hArea = act.dataset.v; render(); return; }
      if (a === 'pcond-ok') { const p = ped(act.dataset.ped); p.cond = condDe(p); p.condOk = true; logPed(p, 'Comercial', `Condição de pagamento confirmada: ${CONDS[p.cond].nome}`); toast('Condição confirmada'); render(); return; }
      if (a === 'pfrete') { const p = ped(act.dataset.ped); if ((p.frete || 'FOB') !== act.dataset.v) { p.frete = act.dataset.v; logPed(p, 'Logística', `Frete alterado para ${p.frete}`); } render(); return; }
      if (a === 'oc-novo') { const p = ped(act.dataset.ped); modal(`<h3>Registrar ocorrência no pedido ${p.num}</h3><p class="muted">Fica no histórico do pedido. Se informar nova data, ela passa a valer para o SKU (data do PCP no executivo, data prevista no confirmado).</p>
        <div class="field"><label>Área</label><select class="input" id="oc-area">${AREAS.map(x => `<option>${x}</option>`).join('')}</select></div>
        <div class="field"><label>Tipo</label><select class="input" id="oc-tipo">${OCORR.map(x => `<option>${x}</option>`).join('')}</select></div>
        <div class="field"><label>SKU</label><select class="input" id="oc-sku"><option value="">Pedido inteiro</option>${ativos(p).map(s => `<option value="${s.orc}">${esc(s.desc)}</option>`).join('')}</select></div>
        <div class="field"><label>Nova data prevista (opcional)</label><input class="input" id="oc-data" placeholder="dd/mm/aaaa"></div>
        <div class="field"><label>Descrição</label><textarea class="input" id="oc-txt" rows="3"></textarea></div>
        <div class="foot"><button class="btn" data-close="x">Cancelar</button><button class="btn primary" data-act="oc-ok" data-ped="${p.num}">Registrar</button></div>`); return; }
      if (a === 'oc-ok') { const p = ped(act.dataset.ped); const area = $('#oc-area').value, tipo = $('#oc-tipo').value, txt = $('#oc-txt').value.trim(), dt = $('#oc-data').value.trim(), orc = $('#oc-sku').value; if (dt && !isDate(dt)) { toast('Use dd/mm/aaaa'); return; } const s = orc ? p.skus.find(x => x.orc === +orc) : null;
        let msg = `${tipo}${s ? ' · ' + s.desc : ''}${txt ? ': ' + txt : ''}`;
        if (dt) { (s ? [s] : ativos(p)).forEach(x => { if (x.etapa === 'confirmado') x.previsto = dt; else if (x.etapa === 'executivo' && x.pcp) x.pcp.data = dt; }); msg += ` · nova data ${dt}`; }
        if (tipo === 'Falta de papel' && s && s.pcp && s.etapa === 'executivo') s.pcp.papel = 'falta';
        logPed(p, area, msg, ['Atraso', 'Falta de papel', 'Problema na produção'].includes(tipo)); closeModal(); toast('Ocorrência registrada'); render(); return; }
      if (a === 'nsplit' || a === 'njoin') { const { p, s } = findSku(+act.dataset.orc); const tir = tirDe(s), cn = notasDe(p, s)[0].cnpj, h = Math.round(tir / 2); s.notas = a === 'nsplit' ? [{ cnpj: cn, qtd: h }, { cnpj: cn, qtd: tir - h }] : [{ cnpj: cn, qtd: tir }]; s.cnpj = cn; logPed(p, 'Financeiro', a === 'nsplit' ? `${s.desc}: faturamento dividido em 2 notas (${nf(h, 0)} + ${nf(tir - h, 0)} ex.)` : `${s.desc}: faturamento em uma nota`); render(); return; }
      if (a === 'fat-modo') { const p = ped(act.dataset.ped); p.fatModo = act.dataset.v; p.fatCnpjEdit = false; logPed(p, 'Financeiro', `Faturamento: ${{ total: 'nota única', sku: 'uma nota por SKU', dividir: 'dividido em 2 notas' }[p.fatModo]}`); render(); return; }
      if (a === 'fat-cnpj') { const p = ped(act.dataset.ped); p.fatCnpjEdit = !p.fatCnpjEdit; render(); return; }
      if (a === 'fat-edit') { const p = ped(act.dataset.ped); p.fatEdit = !p.fatEdit; render(); return; }
      if (a === 'perm') { S.perm = act.dataset.v; render(); return; }
      if (a === 'alt-novo') { const p = ped(act.dataset.ped); const vol = ativos(p).filter(s => ['executivo', 'confirmado'].includes(s.etapa)); if (!vol.length) { toast('Nenhum SKU em executivo ou confirmado para voltar'); return; } const gest = S.perm === 'gestor';
        modal(`<h3>Desfazer ou voltar etapa · ${p.num}</h3><p class="muted">Fica no histórico do pedido com o seu usuário e o motivo.${gest ? '' : ' Você não tem permissão: o pedido vai para o gestor aprovar.'}</p>
        <div class="field"><label>O que fazer</label><select class="input" id="alt-sku"><option value="">Desfazer o pedido de venda: todos os SKUs voltam para orçamento</option>${vol.map(s => `<option value="${s.orc}">Voltar para orçamento: ${esc(s.desc)} (${ETN[s.etapa]})</option>`).join('')}</select></div>
        <div class="field"><label>Usuário</label><input class="input" value="ricardo.mattos@logprint.com.br" disabled></div>
        <div class="field"><label>Por quê</label><textarea class="input" id="alt-mot" rows="3" placeholder="ex.: cliente pediu nova tiragem"></textarea></div>
        <p class="sm muted">SKUs já faturados não voltam: a NF do Datasul precisa ser cancelada antes.</p>
        <div class="foot"><button class="btn" data-close="x">Cancelar</button><button class="btn primary" data-act="alt-envia" data-ped="${p.num}">${gest ? 'Aplicar' : 'Enviar para o gestor'}</button></div>`); return; }
      if (a === 'alt-envia') { const p = ped(act.dataset.ped); const mot = $('#alt-mot').value.trim(); if (!mot) { toast('Informe o motivo'); return; } const orc = $('#alt-sku').value; const s = orc ? p.skus.find(x => x.orc === +orc) : null;
        const r = { dt: fd(HOJE), hr: new Date().toTimeString().slice(0, 5), quem: 'ricardo.mattos@logprint.com.br', orc: s ? s.orc : null, acao: s ? `Voltar para orçamento: ${s.desc}` : 'Desfazer o pedido de venda', motivo: mot, status: 'pendente' };
        (p.alts || (p.alts = [])).unshift(r);
        if (S.perm === 'gestor') { aplicaAlt(p, r); toast('Alteração aplicada'); } else { logPed(p, 'Comercial', `Enviado ao gestor: ${r.acao} · motivo: ${mot}`, true); toast('Enviado ao gestor para aprovação'); }
        closeModal(); render(); return; }
      if (a === 'alt-ok') { const p = ped(act.dataset.ped); aplicaAlt(p, p.alts[+act.dataset.i], 'gestor'); toast('Aprovado e aplicado'); render(); return; }
      if (a === 'alt-no') { const p = ped(act.dataset.ped); const r = p.alts[+act.dataset.i]; r.status = 'recusado'; r.aprov = 'recusado pelo gestor'; logPed(p, 'Comercial', `Gestor recusou: ${r.acao}`); toast('Recusado'); render(); return; }
      if (a === 'kf-limpa') { S.kCli = S.kDeM = S.kDeA = S.kAteM = S.kAteA = ''; render(); return; }
      if (a === 'novo-setor') { modal(`<h3>Novo setor</h3><div class="field"><label>Nome do setor</label><input class="input" id="ns" placeholder="ex.: Embalagens"></div><div class="foot"><button class="btn" data-close="x">Cancelar</button><button class="btn primary" data-act="ns-ok">Criar</button></div>`); return; }
      if (a === 'ns-ok') { const v = $('#ns').value.trim(); if (v && !CONTRATOS[v]) { CONTRATOS[v] = []; S.setor = v; } closeModal(); render(); return; }
      if (a === 'novo-cli') { const usados = (CONTRATOS[S.setor] || []).map(c => c.cliente); const livres = CLIENTES.filter(c => !usados.includes(c.nome) && c.ativo !== false); modal(`<h3>Cliente no setor ${esc(S.setor)}</h3><div class="field"><label>Cliente</label><select class="input" id="nc">${livres.map(c => `<option>${esc(c.nome)}</option>`).join('')}<option value="__novo" ${livres.length ? '' : 'selected'}>+ Cadastrar novo cliente</option></select></div><div id="nc-new" ${livres.length ? 'hidden' : ''}>${novoCliCampos()}</div><p class="muted">A condição de pagamento vem do cadastro do cliente.</p><div class="foot"><button class="btn" data-close="x">Cancelar</button><button class="btn primary" data-act="nc-ok">Adicionar</button></div>`); return; }
      if (a === 'nc-ok') { let nome = $('#nc').value; if (nome === '__novo') { nome = criaCli(); if (!nome) return; } if (!CONTRATOS[S.setor].some(c => c.cliente === nome)) CONTRATOS[S.setor].push({ cliente: nome, meses: {} }); closeModal(); render(); return; }
      if (a === 'cli-novo') { modal(`<h3>Novo cliente</h3>${novoCliCampos()}<div class="foot"><button class="btn" data-close="x">Cancelar</button><button class="btn primary" data-act="cli-ok">Cadastrar</button></div>`); return; }
      if (a === 'cx-arq-tab') { S.cArq = act.dataset.v === '1'; render(); return; }
      if (a === 'cx-arq') { const c = CLIENTES.find(o => o.cod === act.dataset.cod); c.ativo = c.ativo === false; toast(c.ativo ? 'Cliente reativado' : 'Cliente arquivado'); render(); return; }
      if (a === 'cx-open') { S.cOpen[act.dataset.cod] = !S.cOpen[act.dataset.cod]; render(); return; }
      if ((a === 'cx-filial' || a === 'cx-marca') && act.dataset.cod) S.cCod = act.dataset.cod;
      if (a === 'cx-tab') { S.cTab = act.dataset.t; render(); return; }
      if (a === 'cx-filial') { modal(`<h3>Nova filial</h3><div class="field"><label>CNPJ</label><input class="input" id="cf-cnpj" placeholder="00.000.000/0000-00"></div><div class="field"><label>Descrição</label><input class="input" id="cf-desc" placeholder="ex.: Depósito"></div><div class="foot"><button class="btn" data-close="x">Cancelar</button><button class="btn primary" data-act="cx-filial-ok">Adicionar</button></div>`); return; }
      if (a === 'cx-filial-ok') { const v = $('#cf-cnpj').value.trim(); if (!v) { toast('Informe o CNPJ'); return; } info(CLIENTES.find(c => c.cod === S.cCod)).filiais.push([v, $('#cf-desc').value.trim() || '—']); closeModal(); render(); return; }
      if (a === 'cx-marca') { modal(`<h3>Nova marca</h3><div class="field"><label>Nome da marca</label><input class="input" id="cm"></div><div class="foot"><button class="btn" data-close="x">Cancelar</button><button class="btn primary" data-act="cx-marca-ok">Adicionar</button></div>`); return; }
      if (a === 'cx-marca-ok') { const v = $('#cm').value.trim(); if (v) info(CLIENTES.find(c => c.cod === S.cCod)).marcas.push(v); closeModal(); render(); return; }
      if (a === 'cx-doc') { modal(`<h3>Novo documento</h3><div class="field"><label>Nome</label><input class="input" id="cd-nome" placeholder="ex.: Contrato 2027"></div><div class="field"><label>Tipo</label><select class="input" id="cd-tipo"><option>Contrato</option><option>Aditivo</option><option>Cadastro</option><option>Fiscal</option><option>Outro</option></select></div><div class="drop">${ic('upload')} <b>Escolha o arquivo</b></div><div class="foot"><button class="btn" data-close="x">Cancelar</button><button class="btn primary" data-act="cx-doc-ok">Enviar</button></div>`); return; }
      if (a === 'cx-doc-ok') { const v = $('#cd-nome').value.trim(); if (!v) { toast('Informe o nome'); return; } info(CLIENTES.find(c => c.cod === S.cCod)).docs.unshift([v, $('#cd-tipo').value, fd(HOJE)]); closeModal(); render(); return; }
      if (a === 'ct-novo') { modal(`<h3>Novo contato</h3><div class="field"><label>Nome</label><input class="input" id="ct-nome"></div><div class="field"><label>Cargo</label><input class="input" id="ct-cargo" placeholder="ex.: Gerente de compras"></div><div class="field"><label>Papel na organização</label><select class="input" id="ct-papel">${PAPEIS.map(p => `<option>${p}</option>`).join('')}</select></div><div class="field"><label>E-mail</label><input class="input" id="ct-email"></div><div class="field"><label>Telefone</label><input class="input" id="ct-tel"></div><label class="row" style="font-size:13px"><input type="checkbox" id="ct-princ"> Contato principal da conta</label><div class="foot"><button class="btn" data-close="x">Cancelar</button><button class="btn primary" data-act="ct-ok">Adicionar</button></div>`); return; }
      if (a === 'ct-ok') { const v = $('#ct-nome').value.trim(); if (!v) { toast('Informe o nome'); return; } const x = info(CLIENTES.find(c => c.cod === S.cCod)); const pr = $('#ct-princ').checked || !x.contatos.length; if (pr) x.contatos.forEach(o => o.principal = false); x.contatos.push({ nome: v, cargo: $('#ct-cargo').value.trim(), papel: $('#ct-papel').value, email: $('#ct-email').value.trim(), tel: $('#ct-tel').value.trim(), principal: pr }); closeModal(); render(); return; }
      if (a === 'ct-princ') { const x = info(CLIENTES.find(c => c.cod === S.cCod)); x.contatos.forEach((o, j) => o.principal = j === +act.dataset.j); render(); return; }
      if (a === 'ct-del') { const x = info(CLIENTES.find(c => c.cod === S.cCod)); x.contatos.splice(+act.dataset.j, 1); if (x.contatos.length && !x.contatos.some(o => o.principal)) x.contatos[0].principal = true; render(); return; }
      if (a === 'rep-del') { const x = info(CLIENTES.find(c => c.cod === S.cCod)); x.reps = x.reps.filter(r => r !== act.dataset.r); render(); return; }
      // pedido / SKU
      if (a === 'nova-sol') { modal(`<h3>Novo orçamento</h3><p class="muted">Como no LogHub de hoje: o orçamento já nasce num GRUPO novo (GRUPO-${SEQ.ped}). Outros orçamentos do mesmo pedido do cliente entram nesse GRUPO pelo + SKU.</p>
        <div class="field"><label>Cliente</label><select class="input" id="sol-cli">${CLIENTES.map(c => `<option>${esc(c.nome)}</option>`).join('')}</select></div>
        <div class="field"><label>Nº do pedido de compra do cliente (opcional)</label><input class="input" id="sol-pc" placeholder="ex.: PC 90012"></div>
        <p class="sm muted">A evidência não é pedida agora: ela é obrigatória na implantação do pedido de venda.</p>
        <div class="foot"><button class="btn" data-close="x">Cancelar</button><button class="btn primary" data-act="sol-ok">Criar GRUPO-${SEQ.ped}</button></div>`); return; }
      if (a === 'sol-ok') { const f = null; const num = `GRUPO-${SEQ.ped++}`; PEDIDOS.unshift({ num, cliente: $('#sol-cli').value, pc: $('#sol-pc').value.trim(), evid: f ? [{ nome: f.name }] : [], criado: fd(HOJE), skus: [], log: [] }); logPed(PEDIDOS[0], 'Comercial', `GRUPO criado${PEDIDOS[0].pc ? ' · ' + PEDIDOS[0].pc : ''}${f ? ' · evidência ' + f.name : ''}`); closeModal(); location.hash = `#/comercial/grupo/${num}`; toast(`GRUPO ${num} criado`); return; }
      if (a === 'add-sku') { const p = ped(act.dataset.ped); const ks = kitsDe(p); modal(`<h3>Novo SKU no pedido ${p.num}</h3><p class="muted">No sistema real o SKU vem da calculadora (digital ou plana) e gera um orçamento no Metrics.</p>
        <div class="field"><label>Descrição</label><input class="input" id="sku-desc" placeholder="ex.: Livro de Química"></div>
        <div class="field"><label>Valor (R$)</label><input class="input" id="sku-val" placeholder="ex.: 25000"></div>
        
        
        <div class="foot"><button class="btn" data-close="x">Cancelar</button><button class="btn primary" data-act="sku-ok" data-ped="${p.num}">Adicionar e orçar</button></div>`); return; }
      if (a === 'sku-ok') { const p = ped(act.dataset.ped); const desc = $('#sku-desc').value.trim() || 'Novo SKU'; const val = Number($('#sku-val').value.replace(/\./g, '').replace(',', '.')) || 0; const ns = linka(p, sk(SEQ.orc++, desc, val, 'orcado')); p.skus.push(ns); logPed(p, 'Comercial', `Orçamento ${ns.orc} (${desc}) incluído no pedido`); closeModal(); render(); toast('SKU adicionado e orçado'); return; }
      if (a === 'to-exec') { const { p, s } = findSku(+act.dataset.orc);
        logPed(p, 'Comercial', `Orçamento ${s.orc} (${s.desc}) enviado para executivo`); s.etapa = 'executivo'; s.pcp = { maq: s.maqOrc, data: '', papel: '', papelPrev: '' }; toast(`Orçamento ${s.orc} enviado para executivo: aguarda PCP`); render(); return; }
      if (a === 'apv-ok') { const p = ped(act.dataset.ped); const abertos = p.skus.filter(x => ['orcado', 'executivo'].includes(x.etapa)); const marc = [...document.querySelectorAll('[data-apv]')].filter(i => i.checked).map(i => +i.dataset.apv); if (!marc.length) { toast('Marque ao menos um item, ou use Perdido'); return; }
        const pend = abertos.filter(x => marc.includes(x.orc) && !pronto(x)); if (pend.length) { toast(`Sem resposta do PCP: ${pend.map(x => x.desc).join(', ')}. Desmarque ou aguarde o executivo.`); return; }
        abertos.forEach(x => { if (marc.includes(x.orc)) { x.etapa = 'confirmado'; x.op = SEQ.op++; x.previsto = x.pcp.data; logPed(p, 'Comercial', `Cliente aprovou ${x.desc}: pré-OP ${x.preop} virou OP ${x.op} · previsto ${x.previsto}`); } else { x.etapa = 'perdido'; logPed(p, 'Comercial', `Cliente tirou ${x.desc} (orç. ${x.orc}) na aprovação: perdido`, true); } });
        closeModal(); toast(`Pedido de venda ${p.num} gerado: ${marc.length} item(ns) com OP`); location.hash = `#/comercial/pedido-de-venda/${p.num}`; render(); return; }
      if (a === 'perder') { const { p, s } = findSku(+act.dataset.orc); s.etapa = 'perdido'; logPed(p, 'Comercial', `Orçamento ${s.orc} (${s.desc}) marcado como perdido`, true); toast(`Orçamento ${s.orc} perdido; o resto do pedido segue`); render(); return; }
      if (a === 'confirmar') { const { p, s } = findSku(+act.dataset.orc); if (act.disabled) return; if (!aprovado(p) && !p.evid.length) { modal(`<h3>Implantar pedido · ${p.num}</h3><p class="muted">Para o GRUPO virar pedido de venda, anexe a evidência da aprovação do cliente: o PDF do pedido de compra, o e-mail ou a planilha.</p><div class="field"><label>Evidência</label><input class="input" type="file" id="ev-file"></div><div class="foot"><button class="btn" data-close="x">Cancelar</button><button class="btn primary" data-act="ev-ok" data-ped="${p.num}" data-orc="${s.orc}">Anexar e seguir</button></div>`); return; } const abertos = p.skus.filter(x => ['orcado', 'executivo'].includes(x.etapa));
        if (!aprovado(p) && abertos.length > 1) { modal(`<h3>Aprovação do cliente · ${p.num}</h3><p class="muted">O pedido de venda nasce aqui, depois do executivo: o cliente aprovou tudo ou tirou alguns itens. Os marcados viram OP e os desmarcados ficam como perdidos. Nenhum item fica para trás dentro do pedido.</p><div class="evid-list">${abertos.map(x => `<label class="evid" style="cursor:pointer"><input type="checkbox" data-apv="${x.orc}" ${pronto(x) ? 'checked' : ''}> <b>${esc(x.desc)}</b> <span class="sm muted">orç. ${x.orc}${pronto(x) ? ` · ${esc(x.pcp.maq)} · ${x.pcp.data}` : ' · <span class="c-bad">sem resposta do PCP</span>'}</span><span class="right sm">${brl(x.valor)}</span></label>`).join('')}</div><div class="foot"><button class="btn" data-close="x">Cancelar</button><button class="btn primary" data-act="apv-ok" data-ped="${p.num}">Aprovar e gerar pedido de venda</button></div>`); return; } s.etapa = 'confirmado'; s.op = SEQ.op++; s.previsto = s.pcp.data; logPed(findSku(s.orc).p, 'Produção', `Pré-OP ${s.preop} virou OP ${s.op} (${s.desc}) · previsto ${s.previsto}`); toast(`Pré-OP ${s.preop} virou OP ${s.op}`); render(); return; }
      if (a === 'ev-ok') { const p = ped(act.dataset.ped); const f = $('#ev-file').files[0]; if (!f) { toast('Escolha o arquivo da evidência'); return; } p.evid.push({ nome: f.name }); logPed(p, 'Comercial', `Evidência anexada na implantação: ${f.name}`); closeModal(); const b = document.createElement('button'); b.dataset.act = 'confirmar'; b.dataset.orc = act.dataset.orc; b.style.display = 'none'; document.body.appendChild(b); b.click(); b.remove(); return; }
      if (a === 'goto') { const el = document.getElementById(act.dataset.id); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
      if (a === 'tl-all') { S.tlAll = !S.tlAll; render(); return; }
      if (a === 'exec-todos') { const p = ped(act.dataset.ped); ativos(p).filter(x => x.etapa === 'orcado').forEach(x => { x.etapa = 'executivo'; x.pcp = { maq: x.maqOrc, data: '', papel: '', papelPrev: '' }; logPed(p, 'Comercial', `Orçamento ${x.orc} (${x.desc}) enviado para executivo`); }); toast('Orçamentos enviados para executivo: aguardam o PCP'); render(); return; }
      if (a === 'implantar') { const p = ped(act.dataset.ped); const ab = p.skus.filter(x => ['orcado', 'executivo'].includes(x.etapa));
        modal(`<h3>Implantar pedido de venda · ${p.num}</h3><p class="muted">Marque o que o cliente aprovou. Os itens marcados viram OP; os desmarcados saem do pedido como perdidos. Só entra o que o PCP já respondeu.</p>
          <div class="evid-list">${ab.map(x => `<label class="evid" style="cursor:${pronto(x) ? 'pointer' : 'not-allowed'};${pronto(x) ? '' : 'opacity:.6'}"><input type="checkbox" data-impl="${x.orc}" ${pronto(x) ? 'checked' : 'disabled'}> <b>${esc(x.desc)}</b>${x.kit ? ' ' + kitTag(x.kit) : ''} <span class="sm muted">orç. ${x.orc} · ${pronto(x) ? `${esc(x.pcp.maq)} · ${x.pcp.data}` : x.etapa === 'orcado' ? 'ainda em orçamento' : 'sem resposta do PCP'}</span><span class="right sm">${brl(x.valor)}</span></label>`).join('')}</div>
          <div class="field" style="margin-top:14px"><label>Evidência da aprovação ${p.evid.length ? '<span class="muted">(já anexada: ' + p.evid.map(e => esc(e.nome)).join(', ') + ')</span>' : '<b class="c-bad">obrigatória</b>'}</label><input class="input" type="file" id="impl-ev"></div>
          <p class="sm muted">O número continua ${p.num}. Itens não marcados (inclusive os que ainda não têm resposta do PCP) viram perdidos; para esperar por eles, implante depois.</p>
          <div class="foot"><button class="btn" data-close="x">Cancelar</button><button class="btn primary" data-act="impl-ok" data-ped="${p.num}">Implantar pedido</button></div>`); return; }
      if (a === 'impl-ok') { const p = ped(act.dataset.ped); const ab = p.skus.filter(x => ['orcado', 'executivo'].includes(x.etapa)); const marc = [...document.querySelectorAll('[data-impl]')].filter(i => i.checked).map(i => +i.dataset.impl); const f = $('#impl-ev').files[0];
        if (!marc.length) { toast('Marque ao menos um item aprovado'); return; } if (!p.evid.length && !f) { toast('Anexe a evidência da aprovação do cliente'); return; }
        if (f) { p.evid.push({ nome: f.name }); logPed(p, 'Comercial', `Evidência anexada na implantação: ${f.name}`); }
        ab.forEach(x => { if (marc.includes(x.orc)) { x.etapa = 'confirmado'; x.op = SEQ.op++; x.previsto = x.pcp.data; logPed(p, 'Produção', `Pré-OP ${x.preop} virou OP ${x.op} (${x.desc}) · previsto ${x.previsto}`); } else { x.etapa = 'perdido'; logPed(p, 'Comercial', `Cliente tirou ${x.desc} (orç. ${x.orc}) na aprovação: perdido`, true); } });
        logPed(p, 'Comercial', `Pedido de venda implantado: ${marc.length} item(ns) aprovado(s)`); closeModal(); toast(`${p.num} implantado como pedido de venda`); location.hash = `#/comercial/pedido-de-venda/${p.num}`; render(); return; }
      if (a === 'faturar') { const { s } = findSku(+act.dataset.orc); s.etapa = 'faturado'; s.nf = String(SEQ.nf++); s.emissao = fd(HOJE); s.pago = []; logPed(findSku(s.orc).p, 'Financeiro', `NF ${s.nf} do Datasul cruzada com a OP ${s.op} (${s.desc})${s.cnpj ? ' · CNPJ ' + s.cnpj : ''}`); toast(`NF ${s.nf} cruzada com a OP ${s.op}`); render(); return; }
      if (a === 'bp-edit') { if (t.closest('a')) return; bpEdit(act.dataset.id); return; }
      if (a === 'bp-base') { bpWrite(BP.linhas.find(x => x.id === +$('[data-act="bp-ok"]').dataset.id).base); return; }
      if (a === 'bp-div') { const v = bpNum($('#bp-ano').value); if (!v) { toast('Informe o total do ano'); return; } const l = BP.linhas.find(x => x.id === +$('[data-act="bp-ok"]').dataset.id); bpWrite(spread(v, wOf(l.tec))); return; }
      if (a === 'bp-zero') { bpWrite(Array(12).fill(0)); return; }
      if (a === 'bp-ok') { const l = BP.linhas.find(x => x.id === +act.dataset.id); l.rev = bpRead(); l.status = $('#bp-st').value; l.com = $('#bp-com').value.trim(); closeModal(); toast('Linha do BP salva'); render(); return; }
      if (a === 'bp-meta') { modal(`<h3>Meta BP ${BP_ANO}</h3><div class="field"><label>Meta do ano (R$)</label><input class="input" id="bp-meta" value="${nf(BP.meta, 0)}"></div><div class="foot"><button class="btn" data-close="x">Cancelar</button><button class="btn primary" data-act="bp-meta-ok">Salvar</button></div>`); return; }
      if (a === 'bp-meta-ok') { const v = bpNum($('#bp-meta').value); if (v) BP.meta = v; closeModal(); render(); return; }
      if (a === 'bp-nova') { modal(`<h3>Incluir linha no BP ${BP_ANO}</h3><div class="field"><label>Cliente</label><select class="input" id="bpn-cli"><option value="">Desafio comercial (sem cliente)</option>${CLIENTES.filter(c => c.ativo !== false).map(c => `<option>${esc(c.nome)}</option>`).join('')}</select></div><div class="field"><label>Tecnologia</label><select class="input" id="bpn-tec">${BP_TECS.map(t => `<option>${t}</option>`).join('')}</select></div><div class="field"><label>Classificação</label><select class="input" id="bpn-cl">${BP_CLASSES.map(t => `<option>${t}</option>`).join('')}</select></div><p class="muted sm">A base vem do faturamento de ${BP_ANO - 1} no Datasul para esse cliente e tecnologia; o responsável vem do cadastro do cliente.</p><div class="foot"><button class="btn" data-close="x">Cancelar</button><button class="btn primary" data-act="bp-nova-ok">Incluir e revisar</button></div>`); return; }
      if (a === 'bp-nova-ok') { const c = $('#bpn-cli').value || null, t = $('#bpn-tec').value; if (BP.linhas.some(l => l.cliente === c && l.tec === t && c)) { toast('Essa linha já existe no BP'); return; } const l = L(c, t, $('#bpn-cl').value, 0, 0, 0, 'Pendente', '', c ? {} : { resp: 'Comercial' }); BP.linhas.push(l); closeModal(); render(); bpEdit(l.id); return; }
      if (a === 'bp-limpa') { S.bpF = { seg: '', tec: '', st: '', resp: '' }; render(); return; }
      if (a === 'bp-resp') { S.bpF = { seg: '', tec: '', st: '', resp: act.dataset.r }; render(); setTimeout(() => $('#bp-linhas') && $('#bp-linhas').scrollIntoView({ behavior: 'smooth' }), 50); return; }
      if (a === 'fc-pub') { const sem = act.dataset.s; const vivo = fcMapa(FC_MES); FC_PUB[sem] = { em: `${fd(new Date())} ${new Date().toTimeString().slice(0, 5)}`, por: 'Ricardo Mattos', mapa: Object.fromEntries(Object.entries(vivo).map(([k, x]) => [k, x.f])) }; toast(`${sem} publicada: o forecast da semana ficou congelado`); render(); return; }
      if (a === 'fc-seg') { S.fcSeg = act.dataset.t ? { t: act.dataset.t } : { s: act.dataset.s }; render(); return; }
      if (a === 'fc-seg-x') { S.fcSeg = null; render(); return; }
      if (a === 'fc-ate') { S.fcAte = +act.dataset.i; render(); return; }
      if (a === 'fc-lanc') { modal(`<h3>Lançamento à mão no forecast</h3><p class="muted">Só para o que ainda não entrou como orçamento ou contrato. Fica marcado como "lançado à mão" e com o motivo.</p><div class="field"><label>Cliente</label><select class="input" id="fl-cli">${CLIENTES.filter(c => c.ativo !== false).map(c => `<option>${esc(c.nome)}</option>`).join('')}</select></div><div class="field"><label>Tecnologia</label><select class="input" id="fl-tec">${BP_TECS.map(t => `<option>${t}</option>`).join('')}</select></div><div class="field"><label>Mês</label><select class="input" id="fl-mes"><option value="2026-12">dezembro de 2026</option><option value="2027-01">janeiro de 2027</option></select></div><div class="field"><label>Valor (R$)</label><input class="input" id="fl-val"></div><div class="field"><label>Motivo</label><input class="input" id="fl-mot" placeholder="ex.: pedido por e-mail, orçamento ainda não lançado"></div><div class="foot"><button class="btn" data-close="x">Cancelar</button><button class="btn primary" data-act="fc-lanc-ok">Lançar</button></div>`); return; }
      if (a === 'fc-lanc-ok') { const v = bpNum($('#fl-val').value), mo = $('#fl-mot').value.trim(); if (!v || !mo) { toast('Valor e motivo são obrigatórios'); return; } LANC.push({ id: Date.now(), cliente: $('#fl-cli').value, tec: $('#fl-tec').value, mes: $('#fl-mes').value, valor: v, motivo: mo, quem: 'Ricardo Mattos', em: fd(new Date()) }); closeModal(); toast('Lançado no forecast'); render(); return; }
      if (a === 'fc-lanc-del') { const i = LANC.findIndex(l => l.id === +act.dataset.id); if (i >= 0) LANC.splice(i, 1); render(); return; }
      if (a === 'cli-ok') { if (!criaCli()) return; closeModal(); toast('Cliente cadastrado'); render(); return; }
    }
    const row = t.closest('tr[data-href]'); if (row && !t.closest('a,button,input,select')) { location.hash = row.dataset.href; }
  });
  document.addEventListener('change', e => {
    const t = e.target;
    if (t.id === 'nc') { $('#nc-new').hidden = t.value !== '__novo'; }
    if (t.matches('input.cell')) { const c = CONTRATOS[S.setor][+t.dataset.ci]; const v = Number(t.value.replace(/[^\d,]/g, '').replace(',', '.')); if (v) c.meses[t.dataset.k] = v; else delete c.meses[t.dataset.k]; toast('Gravado'); render(); }
    if (t.matches('[data-pcond]')) { const p = ped(t.dataset.pcond); p.cond = t.value; p.condOk = true; logPed(p, 'Comercial', `Condição de pagamento alterada para ${CONDS[p.cond].nome} (cadastro: ${CONDS[cli(p.cliente).cond].nome})`); toast('Condição gravada no pedido'); render(); return; }
    if (t.matches('[data-pend]')) { const p = ped(t.dataset.pend); p.end = +t.value; logPed(p, 'Logística', `Entrega definida: ${endsDe(p)[p.end][0]}`); toast('Endereço de entrega gravado'); render(); return; }
    if (t.matches('[data-fcnpj]')) { const { p, s } = findSku(+t.dataset.fcnpj); s.cnpj = t.value; logPed(p, 'Financeiro', `${s.desc} vai faturar no CNPJ ${t.value}`); toast('CNPJ de faturamento gravado'); render(); return; }
    if (t.matches('[data-ncnpj]')) { const { p, s } = findSku(+t.dataset.ncnpj); const i = +t.dataset.i; if (s.entregas && s.entregas.length > 1) s.entregas[i].cnpj = t.value; else { s.notas = notasDe(p, s); s.notas[i].cnpj = t.value; } s.cnpj = notasDe(p, s)[0].cnpj; logPed(p, 'Financeiro', `${s.desc}: nota ${i + 1} vai faturar no CNPJ ${t.value}`); toast('CNPJ da nota gravado'); render(); return; }
    if (t.matches('[data-nqtd]')) { const { p, s } = findSku(+t.dataset.nqtd); const tir = tirDe(s); const v = Number(t.value.replace(/\D/g, '')); if (!v || v >= tir) { toast(`Use de 1 a ${nf(tir - 1, 0)} exemplares`); render(); return; } s.notas[0].qtd = v; s.notas[1].qtd = tir - v; logPed(p, 'Financeiro', `${s.desc}: notas com ${nf(v, 0)} + ${nf(tir - v, 0)} ex.`); toast('Quantidades gravadas'); render(); return; }
    if (t.matches('[data-fcnpjp]')) { const p = ped(t.dataset.fcnpjp); p.fatCnpj = t.value; p.fatCnpjEdit = false; logPed(p, 'Financeiro', `Nota única vai faturar no CNPJ ${t.value}`); toast('CNPJ da nota gravado'); render(); return; }
    if (t.matches('[data-fgcnpj]')) { const p = ped(t.dataset.fgcnpj); p.fatCnpjs = p.fatCnpjs || [p.fatCnpj || cli(p.cliente).cnpj, p.fatCnpj || cli(p.cliente).cnpj]; p.fatCnpjs[+t.dataset.i] = t.value; logPed(p, 'Financeiro', `Nota ${+t.dataset.i + 1} vai faturar no CNPJ ${t.value}`); toast('CNPJ da nota gravado'); render(); return; }
    if (t.matches('[data-fdiv]')) { const p = ped(t.dataset.fdiv); const s = p.skus.find(x => x.orc === +t.dataset.orc); const tir = tirDe(s); const v = Number(t.value.replace(/\D/g, '')); if (isNaN(v) || v > tir) { toast(`Use de 0 a ${nf(tir, 0)} exemplares`); render(); return; } (p.fatDiv || (p.fatDiv = {}))[s.orc] = v; logPed(p, 'Financeiro', `${s.desc}: ${nf(v, 0)} ex. na nota 1 e ${nf(tir - v, 0)} ex. na nota 2`); toast('Quantidades gravadas'); render(); return; }
    if (t.matches('[data-fgrp]')) { const p = ped(t.dataset.fgrp); const s = p.skus.find(x => x.orc === +t.dataset.orc); (p.fatGrp || (p.fatGrp = {}))[s.orc] = +t.value; logPed(p, 'Financeiro', `${s.desc} vai na nota ${t.value}`); render(); return; }
    if (t.matches('[data-kf]')) { S[t.dataset.kf] = t.value; render(); return; }
    if (t.matches('[data-fcsem]')) { S.fcSem = t.value; S.fcSeg = null; render(); return; }
    if (t.matches('[data-fcano]')) { S.fcAno = +t.value; render(); return; }
    if (t.matches('[data-fcate]')) { S.fcAte = +t.value; render(); return; }
    if (t.matches('[data-bpf]')) { S.bpF[t.dataset.bpf] = t.value; render(); setTimeout(() => $('#bp-linhas') && $('#bp-linhas').scrollIntoView(), 0); return; }
    if (t.matches('[data-bpm]')) { $('#bp-tot').textContent = r0(sum(bpRead())); return; }
    if (t.matches('[data-bpresp]')) { CLI_BP[t.dataset.bpresp] = t.value; toast('Responsável da conta gravado'); render(); return; }
    if (t.matches('[data-cond]')) { CLIENTES[+t.dataset.cond].cond = t.value; toast('Condição de pagamento gravada'); if (location.hash.split('/').length > 3) render(); }
    if (t.matches('[data-sit]')) { CLIENTES[+t.dataset.sit].ativo = t.value === '1'; toast(t.value === '1' ? 'Cliente reativado' : 'Cliente arquivado'); render(); return; }
    if (t.matches('[data-rep-add]') && t.value) { info(CLIENTES.find(c => c.cod === S.cCod)).reps.push(t.value); toast('Representante vinculado'); render(); return; }
    if (t.matches('[data-cx]')) { info(CLIENTES.find(c => c.cod === S.cCod))[t.dataset.cx] = t.value.trim(); toast('Gravado'); render(); }
    if (t.matches('[data-prev]')) { const { p, s } = findSku(+t.dataset.prev); if (isDate(t.value)) { s.previsto = t.value; logPed(p, 'PCP', `${s.desc}: data prevista alterada para ${t.value}`); toast('Data prevista gravada'); } else toast('Use dd/mm/aaaa'); }
    if (t.matches('[data-pcp]')) { if (S.perfil !== 'pcp') return; const { s } = findSku(+t.dataset.orc); if (t.dataset.pcp === 'papelPrev' && t.value && !isDate(t.value)) { toast('Use dd/mm/aaaa'); return; } s.pcp[t.dataset.pcp] = t.value; logPed(findSku(s.orc).p, 'PCP', `${s.desc}: ${({ data: 'data prevista', papel: 'papel na data', papelPrev: 'previsão do papel' })[t.dataset.pcp]} ${t.dataset.pcp === 'papel' ? (t.value === 'ok' ? 'tem' : t.value === 'falta' ? 'falta' : '—') : t.value || '—'}`, t.dataset.pcp === 'papel' && t.value === 'falta'); if (!s.preop && s.pcp.maq && isDate(s.pcp.data)) { s.preop = SEQ.preop++; toast(`PCP respondeu: pré-OP ${s.preop} aberta no Metrics`); } render(); }
    if (t.matches('[data-evid]')) { const f = t.files[0]; if (f) { ped(t.dataset.evid).evid.push({ nome: f.name }); logPed(ped(t.dataset.evid), 'Comercial', `Evidência anexada: ${f.name}`); toast('Evidência anexada'); render(); } }
  });
  document.addEventListener('toggle', e => { const t = e.target; if (t.matches && t.matches('[data-hist]')) { const p = ped(t.dataset.hist); if (p) p.histOpen = t.open; } }, true);
  window.addEventListener('hashchange', () => { S.modMenu = false; S.cTab = 'comercial'; render(); });
  render();
})();
