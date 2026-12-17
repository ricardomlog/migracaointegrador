# LogHub · protótipo da migração do Integrador

Protótipo navegável que reproduz o visual e a navegação do LogHub com as telas da proposta de migração das Key Accounts (Arco, Somos e Moderna). **Todos os dados são de exemplo.**

As telas marcadas com **novo** são a proposta; as demais seguem o LogHub de hoje. O botão no canto inferior direito esconde as marcas para ver o sistema como ficaria.

## Por onde começar

- `#/comercial/mesa` — Mesa do dia (substitui a tela inicial do Integrador)
- `#/comercial/entrada` — Caixa de entrada do cliente (chamados, Cotarys, pedidos por e-mail)
- `#/comercial/orcamentos/novo` — caminhos do orçamento: calculadora do LogHub, planilha do cliente, calculadora do cliente, tabela do cliente, sem preço ainda
- `#/comercial/orcamentos/61` — item da Arco com preço da calculadora do cliente, versões e validação
- `#/comercial/orcamentos/58` — item da Moderna com rodadas de negociação
- `#/comercial/orcamentos/59` — item do Cotarys com prazo no PCP, doação e risco sacado
- `#/comercial/orcamentos/grupos/GRUPO-27` — fechamento em lote da Moderna
- `#/comercial/pedidos` — pedidos do cliente com linhas, saldo e NF do Datasul
- `#/key-accounts/visao` — visão da conta
- `#/key-accounts/pcp-cliente` — PCP da Arco (fotos, baseline × real, previsão)
- `#/financeiro/forecast?aba=fontes` — fontes do forecast lidas no LogHub

## Rodar

```
npm start
```

Sem dependências: `server.js` serve a pasta `public/` (porta em `PORT`, padrão 3000).
