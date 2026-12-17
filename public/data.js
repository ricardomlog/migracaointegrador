// Dados de exemplo do protótipo. Nada aqui vem do LogHub real.
window.D = {
  hoje: '17/12/2026',
  usuario: 'ricardo.mattos@logprint.com.br',

  contas: [
    {
      id: 'arco', nome: 'Arco', chip: 'arco', executivo: 'Mateus', segmento: 'Editorial',
      modelo: 'Ciclos V1–V4 negociados em BID; preço pela calculadora do cliente (Excel)',
      empresas: [
        { nome: 'Arco Editorial Eireli', cnpj: '68.941.590/0001-90', cod: '5184', papel: 'Faturamento principal' },
        { nome: 'Arco Educação (SAP)', cnpj: '22.415.009/0001-31', cod: '5190', papel: 'Emissor de pedido' },
        { nome: 'Escola da Inteligência', cnpj: '10.552.338/0001-07', cod: '5203', papel: 'Marca' },
        { nome: 'Raízes', cnpj: '31.884.260/0001-55', cod: '5211', papel: 'Marca' },
      ],
      destinos: [
        { nome: 'CD Cajamar', tipo: 'CD', cnpj: '22.415.009/0004-84', cod: '5190-04' },
        { nome: 'CD Fortaleza', tipo: 'CD', cnpj: '22.415.009/0007-27', cod: '5190-07' },
        { nome: 'Embalarte', tipo: 'Acabadora', cnpj: '05.118.442/0001-60', cod: '7701' },
        { nome: 'Felk', tipo: 'Acabadora', cnpj: '09.331.705/0001-12', cod: '7702' },
        { nome: 'Posigraf', tipo: 'Gráfica parceira', cnpj: '76.493.418/0001-09', cod: '7710' },
      ],
      ciclos: [
        { nome: 'V1 2027', status: 'Encerrado', congelado: '80/20', bid: 'R$ 9,8 mi' },
        { nome: 'V2 2027', status: 'Em produção', congelado: '80/20', bid: 'R$ 6,1 mi' },
        { nome: 'V3 2027', status: 'Preço em validação', congelado: '80/20', bid: 'R$ 3,0 mi' },
        { nome: 'V4 2027', status: 'Previsto', congelado: '—', bid: 'R$ 2,4 mi' },
      ],
      apelidos: ['ARCO EDUCACAO', 'ARCO ED.', 'SAE ARCO'],
      bpMes: 4200000, fcMes: 5150000, fatMes: 2480000, bpAno: 41000000, fcAno: 44300000, fatAno: 38900000,
    },
    {
      id: 'somos', nome: 'Somos', chip: 'somos', executivo: 'Marcos', segmento: 'Editorial',
      modelo: 'Cotarys (preço de tabela) e Spot (CSC da Cogna) nas calculadoras',
      empresas: [
        { nome: 'Somos Educação - Saraiva', cnpj: '02.541.982/0001-54', cod: '3302', papel: 'Faturamento principal' },
        { nome: 'Somos Cotarys', cnpj: '02.541.982/0010-45', cod: '3309', papel: 'Portal Cotarys' },
        { nome: 'Ática', cnpj: '61.259.958/0001-96', cod: '3315', papel: 'Marca' },
      ],
      destinos: [
        { nome: 'CD Barueri', tipo: 'CD', cnpj: '02.541.982/0012-07', cod: '3302-12' },
        { nome: 'CD Recife', tipo: 'CD', cnpj: '02.541.982/0018-00', cod: '3302-18' },
      ],
      ciclos: [],
      apelidos: ['SOMOS COTARYS', 'SOMOS / ATICA', 'SARAIVA EDUCACAO'],
      bpMes: 2100000, fcMes: 2380000, fatMes: 1620000, bpAno: 23500000, fcAno: 24100000, fatAno: 21300000,
    },
    {
      id: 'moderna', nome: 'Moderna', chip: 'moderna', executivo: 'Ricardo', segmento: 'Editorial',
      modelo: 'Cotações de 300 a 700 títulos pela planilha padrão; fechamento parcial',
      empresas: [
        { nome: 'Editora Moderna', cnpj: '62.136.304/0001-15', cod: '2410', papel: 'Faturamento principal' },
        { nome: 'Santillana', cnpj: '61.142.416/0001-63', cod: '2418', papel: 'Marca' },
        { nome: 'Edições SM', cnpj: '05.307.016/0001-03', cod: '2425', papel: 'Marca' },
      ],
      destinos: [
        { nome: 'CD Jundiaí', tipo: 'CD', cnpj: '62.136.304/0003-87', cod: '2410-03' },
        { nome: 'Depósito Bahia', tipo: 'CD', cnpj: '62.136.304/0009-72', cod: '2410-09' },
      ],
      ciclos: [],
      apelidos: ['MODERNA', 'ED MODERNA', 'SANTILLANA EDUCACAO'],
      bpMes: 1800000, fcMes: 1650000, fatMes: 1210000, bpAno: 19800000, fcAno: 18700000, fatAno: 17400000,
    },
  ],

  caminhos: {
    esp: { nome: 'Especificar produto', desc: 'Calculadora do LogHub (plana ou digital).' },
    plan: { nome: 'Planilha do cliente', desc: 'Planilha padrão da Moderna lida item a item, preço pelas calculadoras.' },
    calc: { nome: 'Calculadora do cliente', desc: 'Excel da Arco importado por ciclo e versão; o preço vem dele.' },
    tab: { nome: 'Tabela do cliente', desc: 'Preço da tabela vigente do Cotarys; a decisão é de prazo.' },
    sem: { nome: 'Sem preço ainda', desc: 'Ciclo ou chamado aberto antes do preço; SKUs chegam depois.' },
  },

  orcamentos: [
    { id: 61, grupo: 'GRUPO-29', item: 14, cliente: 'Arco Editorial Eireli', conta: 'arco', desc: 'LP 6º ano Matemática V3 · vol. 2', numCli: 'V3 · SKU 7718204', tiragem: '18.400', xl: null, dig: null, preco: 'R$ 129.464,00', caminho: 'calc', status: 'Em validação', atual: '17/12/2026 08:12' },
    { id: 60, grupo: 'GRUPO-29', item: 13, cliente: 'Arco Editorial Eireli', conta: 'arco', desc: 'LP 6º ano Matemática V3 · vol. 1', numCli: 'V3 · SKU 7718203', tiragem: '18.400', xl: null, dig: null, preco: 'R$ 131.120,00', caminho: 'calc', status: 'Validado', atual: '16/12/2026 17:40' },
    { id: 59, grupo: 'GRUPO-28', item: 1, cliente: 'Somos Educação - Saraiva', conta: 'somos', desc: 'Cotarys 2254.58 · Kit Ensino Médio Bio', numCli: 'Cotarys 2254.58', tiragem: '6.200', xl: null, dig: null, preco: 'R$ 58.900,00', caminho: 'tab', status: 'Aguardando PCP', atual: '16/12/2026 16:05' },
    { id: 58, grupo: 'GRUPO-27', item: 212, cliente: 'Editora Moderna', conta: 'moderna', desc: 'Araribá Mais Ciências 8º ano', numCli: '400871', tiragem: '12.000', xl: 'R$ 88.410,00', dig: null, caminho: 'plan', status: 'Proposta enviada', atual: '16/12/2026 11:20' },
    { id: 57, grupo: 'GRUPO-27', item: 211, cliente: 'Editora Moderna', conta: 'moderna', desc: 'Araribá Mais Ciências 7º ano', numCli: '400871', tiragem: '11.500', xl: 'R$ 85.760,00', dig: null, caminho: 'plan', status: 'Proposta enviada', atual: '16/12/2026 11:20' },
    { id: 56, grupo: 'GRUPO-26', item: 1, cliente: 'Arco Editorial Eireli', conta: 'arco', desc: 'Chamado 1287 · Avaliação diagnóstica 9º ano', numCli: 'Chamado 1287', tiragem: '3.200', xl: null, dig: null, preco: null, caminho: 'sem', status: 'Aguardando preço', atual: '17/12/2026 07:58' },
    { id: 55, grupo: 'GRUPO-25', item: 3, cliente: 'Somos Educação - Saraiva', conta: 'somos', desc: 'CSC 88412 · Caderno de atividades 5º ano', numCli: 'CSC 88412', tiragem: '4.000', xl: 'R$ 19.820,00', dig: 'R$ 21.140,00', caminho: 'esp', status: 'Aberto', atual: '15/12/2026 15:10' },
    { id: 42, grupo: 'GRUPO-18', item: 1, cliente: 'Panini Brasil Ltda', conta: null, desc: 'Homem-Aranha', numCli: '', tiragem: '1.500', xl: 'R$ 16.475,40', dig: 'R$ 15.435,00', caminho: 'esp', status: 'Aberto', atual: '14/12/2026 14:03' },
    { id: 41, grupo: 'GRUPO-17', item: 1, cliente: 'J. A. Balbino Serviços Gráficos', conta: null, desc: 'Catálogo', numCli: '', tiragem: '1.500', xl: 'R$ 15.706,20', dig: 'R$ 14.550,00', caminho: 'esp', status: 'Aberto', atual: '14/12/2026 11:38' },
    { id: 37, grupo: 'GRUPO-13', item: 1, cliente: 'ABRO', conta: null, desc: 'Revista institucional', numCli: '', tiragem: '200 / 500 / 8.010', xl: 'falha', dig: 'R$ 3.122,00', caminho: 'esp', status: 'Aberto', atual: '10/12/2026 18:16' },
  ],

  grupos: {
    'GRUPO-29': { conta: 'arco', cliente: 'Arco Editorial Eireli', titulo: 'Ciclo V3 2027 · produção principal', caminho: 'calc', criado: '02/12/2026', itens: 86, semPreco: 12, previaBid: 'R$ 3.000.000,00' },
    'GRUPO-27': { conta: 'moderna', cliente: 'Editora Moderna', titulo: 'Cotação 400871 · PNLD reposição', caminho: 'plan', criado: '09/12/2026', itens: 312, retornarAte: '19/12/2026' },
    'GRUPO-26': { conta: 'arco', cliente: 'Arco Editorial Eireli', titulo: 'Chamado 1287 · Spot', caminho: 'sem', criado: '17/12/2026', itens: 1 },
    'GRUPO-28': { conta: 'somos', cliente: 'Somos Educação - Saraiva', titulo: 'Lote Cotarys 2254', caminho: 'tab', criado: '16/12/2026', itens: 9 },
  },

  entrada: [
    { id: 1, de: 'chamados@arco.com.br', conta: 'arco', assunto: 'Solicitação de prazo: Chamado 1291 - SAE - V3', recebido: '08:41', tipo: 'Chamado novo', conf: 'alta',
      corpo: 'Prezados,\n\nSolicitamos prazo para o chamado 1291.\nMarca: SAE\nCiclo: V3\nColeta desejada: 22/01/2027\nPPG em anexo (PPG_1291.xlsx), 4 SKUs.\n\nAtt,\nPlanejamento Arco',
      grava: [['Grupo novo', 'Chamado 1291 · Spot (sem preço)'], ['Conta', 'Arco · marca SAE'], ['Ciclo', 'V3 2027'], ['Coleta desejada', '22/01/2027'], ['SKUs lidos da PPG', '4 (tiragem total 9.600)']] },
    { id: 2, de: 'cotarys@somoseducacao.com.br', conta: 'somos', assunto: 'Cotarys 2254 — liberação parcial', recebido: '08:12', tipo: 'Liberação Cotarys', conf: 'alta',
      corpo: 'Itens liberados para produção:\n2254.58, 2254.61, 2254.63\n\nItens declinados:\n2254.70 (prazo)\n\nSomos Educação',
      grava: [['Itens liberados', '3 de 9 (2254.58, .61, .63)'], ['Itens declinados', '1 · motivo: prazo'], ['Grupo', 'GRUPO-28 · Lote Cotarys 2254']] },
    { id: 3, de: 'no-reply@ansmtp.ariba.com', conta: 'somos', assunto: 'Pedido 4501882391 (New) — Somos Educação', recebido: '07:55', tipo: 'Pedido de compra', conf: 'alta',
      corpo: 'SAP Business Network\nPedido: 4501882391 · versão New\nComprador: Somos Educação\nExpedição para: CD Barueri\n3 linhas · ordens de produção com ficha técnica (XML)',
      grava: [['Pedido do cliente', '4501882391 (New)'], ['Linhas', '3, ligadas a 3 itens da cotação'], ['Destino', 'CD Barueri · 02.541.982/0012-07'], ['Valor do pedido', 'R$ 211.430,00 (orçado R$ 205.900,00)']] },
    { id: 4, de: 'vitor@moderna.com.br', conta: 'moderna', assunto: 'Cotação 1082 - Santillana - retorno até 22/12', recebido: 'ontem', tipo: 'Cotação nova', conf: 'média',
      corpo: 'Bom dia,\n\nSegue a cotação 1082 (Santillana), 214 títulos. Retorno até 22/12.\n\nVitor',
      grava: [['Grupo novo', 'Cotação 1082 · 214 itens (planilha anexa)'], ['Conta', 'Moderna · marca Santillana'], ['Retornar até', '22/12/2026']] },
    { id: 5, de: 'validacao.custos@arco.com.br', conta: 'arco', assunto: 'RE: Validação de Custos V3 - Matemática 6º ano', recebido: 'ontem', tipo: 'Validação', conf: 'média',
      corpo: 'Validado o lote V3 · Matemática · série 6º ano, exceto SKU 7718204 (ajustar manuseio).\n\nEquipe de custos',
      grava: [['Lote', 'V3 · SAE · Matemática 6º ano'], ['Validados', '11 SKUs'], ['Em correção', 'SKU 7718204 · ajustar manuseio']] },
    { id: 6, de: 'compras@escoladainteligencia.com.br', conta: 'arco', assunto: 'PO 88231 - Escola da Inteligência', recebido: '15/12', tipo: 'Pedido de compra', conf: 'baixa',
      corpo: 'Segue em anexo o pedido 88231 (PDF).',
      grava: [['Pedido do cliente', '88231 (PDF)'], ['Linhas lidas', '6 de 7 — 1 linha com SKU não encontrado'], ['Precisa de você', 'vincular a linha 4 a um item']] },
  ],

  pedidos: [
    { num: '4501882391', conta: 'somos', emissor: 'SAP Cogna', origem: 'XML (SAP Business Network)', destino: 'CD Barueri', cnpj: '02.541.982/0012-07', linhas: 3, valor: 'R$ 211.430,00', faturado: 'R$ 0,00', saldo: 'R$ 211.430,00', status: 'Aberto', data: '17/12/2026' },
    { num: '4501877120', conta: 'somos', emissor: 'SAP Cogna', origem: 'XML (SAP Business Network)', destino: 'CD Recife', cnpj: '02.541.982/0018-00', linhas: 5, valor: 'R$ 98.210,00', faturado: 'R$ 61.400,00', saldo: 'R$ 36.810,00', status: 'Parcial', data: '09/12/2026' },
    { num: '267431', conta: 'moderna', emissor: 'Moderna', origem: 'Planilha', destino: 'CD Jundiaí', cnpj: '62.136.304/0003-87', linhas: 41, valor: 'R$ 1.284.900,00', faturado: 'R$ 902.110,00', saldo: 'R$ 382.790,00', status: 'Parcial', data: '02/12/2026' },
    { num: '267432', conta: 'moderna', emissor: 'Moderna', origem: 'Planilha', destino: 'Depósito Bahia', cnpj: '62.136.304/0009-72', linhas: 41, valor: 'R$ 214.150,00', faturado: 'R$ 0,00', saldo: 'R$ 214.150,00', status: 'Aberto', data: '02/12/2026' },
    { num: '4700912', conta: 'arco', emissor: 'SAP Arco', origem: 'PDF conferido', destino: 'CD Cajamar', cnpj: '22.415.009/0004-84', linhas: 12, valor: 'R$ 1.538.220,00', faturado: 'R$ 1.538.220,00', saldo: 'R$ 0,00', status: 'Faturado', data: '18/11/2026' },
    { num: '88231', conta: 'arco', emissor: 'Escola da Inteligência', origem: 'PDF — 1 linha pendente', destino: 'CD Fortaleza', cnpj: '22.415.009/0007-27', linhas: 7, valor: 'R$ 74.880,00', faturado: 'R$ 0,00', saldo: 'R$ 74.880,00', status: 'Conferir', data: '15/12/2026' },
  ],

  lotes: [
    { id: 'V3-SAE-MAT6', ciclo: 'V3 2027', marca: 'SAE', serie: 'Matemática 6º ano', skus: 12, valor: 'R$ 1.402.800,00', enviado: '05/12/2026', coleta: '08/01/2027', du: 14, status: 'Em correção' },
    { id: 'V3-SAE-POR6', ciclo: 'V3 2027', marca: 'SAE', serie: 'Português 6º ano', skus: 10, valor: 'R$ 1.120.300,00', enviado: '05/12/2026', coleta: '08/01/2027', du: 14, status: 'Validado' },
    { id: 'V3-EI-FUND1', ciclo: 'V3 2027', marca: 'Escola da Inteligência', serie: 'Fundamental 1', skus: 18, valor: 'R$ 640.500,00', enviado: '—', coleta: '28/12/2026', du: 6, status: 'Não enviado' },
    { id: 'CH-1281', ciclo: 'Chamado 1281', marca: 'Raízes', serie: 'Chamado inteiro', skus: 3, valor: 'R$ 48.300,00', enviado: '11/12/2026', coleta: '07/01/2027', du: 13, status: 'Enviado' },
  ],

  pcp: [
    { sku: '7718203', titulo: 'Matemática 6º · vol. 1', kit: 'KIT-6M-01', cd: 'CD Cajamar', base: '18/12', repl: '18/12', real: '—', ant: '18/12', status: 'No prazo', valor: 'R$ 131.120,00' },
    { sku: '7718204', titulo: 'Matemática 6º · vol. 2', kit: 'KIT-6M-01', cd: 'CD Cajamar', base: '18/12', repl: '23/12', real: '—', ant: '19/12', status: 'Atrasou 5 d', valor: 'R$ 129.464,00' },
    { sku: '7718310', titulo: 'Português 6º · vol. 1', kit: 'KIT-6P-01', cd: 'CD Fortaleza', base: '20/12', repl: '20/12', real: '—', ant: '20/12', status: 'No prazo', valor: 'R$ 118.800,00' },
    { sku: '7718311', titulo: 'Português 6º · vol. 2', kit: 'KIT-6P-01', cd: 'CD Fortaleza', base: '20/12', repl: '06/01', real: '—', ant: '20/12', status: 'Atrasou 17 d', valor: 'R$ 117.950,00' },
    { sku: '7717001', titulo: 'Ciências 7º · vol. 1', kit: '—', cd: 'Embalarte', base: '12/12', repl: '12/12', real: '12/12', ant: '12/12', status: 'Entregue', valor: 'R$ 96.400,00' },
    { sku: '7717002', titulo: 'Ciências 7º · vol. 2', kit: '—', cd: 'Embalarte', base: '12/12', repl: '15/12', real: '16/12', ant: '15/12', status: 'Entregue com atraso', valor: 'R$ 95.180,00' },
  ],

  kits: [
    { cod: 'KIT-6M-01', nome: 'Kit Matemática 6º ano', conta: 'arco', preco: 'soma dos componentes', comps: [['7718203', 'Matemática 6º · vol. 1', 1, 'R$ 7,13'], ['7718204', 'Matemática 6º · vol. 2', 1, 'R$ 7,04'], ['7718209', 'Caderno de atividades 6º', 2, 'R$ 2,10']], faturado: '12.400 kits', saldo: '6.000 kits' },
    { cod: 'KIT-6P-01', nome: 'Kit Português 6º ano', conta: 'arco', preco: 'soma dos componentes', comps: [['7718310', 'Português 6º · vol. 1', 1, 'R$ 6,46'], ['7718311', 'Português 6º · vol. 2', 1, 'R$ 6,41']], faturado: '0', saldo: '18.400 kits' },
    { cod: 'KIT-EM-BIO', nome: 'Kit Ensino Médio Biologia', conta: 'somos', preco: 'R$ 0,10 (simbólico, processo sem físico)', comps: [['2254.58', 'Biologia vol. 1', 1, 'R$ 9,40'], ['2254.59', 'Biologia vol. 2', 1, 'R$ 9,12']], faturado: '0', saldo: '6.200 kits' },
  ],
};
