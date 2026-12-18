# LogHub · protótipo em etapas

Protótipo navegável do LogHub como ele é hoje, com as mudanças propostas aplicadas em etapas. **Dados de exemplo.**

## Etapa 1 (Comercial)

- **Kanban:** Orçado | Executivo | Confirmado | Faturado; Faturado dividido em Pago | A receber pela condição de pagamento do cliente.
- **Previsão** (abaixo do Kanban no menu): confirmados no mês da data prevista e contratos no mês do contrato; a condição de pagamento do cliente dá a coluna **A performar** (data efetiva do pagamento).
- **Contratos:** entrada manual de receita sem orçamento — setor → cliente → mês e valor.
- **Clientes:** condição de pagamento no cadastro. **Confirmados:** data prevista.

## Etapa 2 (hierarquia do pedido)

- **Pedido de venda**: número mãe criado na solicitação, com a evidência (PDF do PC) e os kits e SKUs.
- Cada SKU = 1 orçamento no Metrics; no executivo o PCP informa máquina, data e papel (pré-OP); no confirmado abre a OP.
- **Faturados**: NF do Datasul cruzada com a OP, com Pago ou A receber.
- Kanban: o cartão é o pedido, na etapa do SKU mais atrasado. Previsão: kits entram juntos, na data do último SKU.

## Rodar

```
npm start
```
