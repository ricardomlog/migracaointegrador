# LogHub · protótipo da migração do Integrador

Protótipo navegável do LogHub com as telas do Integrador trazidas para dentro dele. **Todos os dados são de exemplo.**

Regra da migração:

- **Do Integrador:** a tela entra como está (Key Accounts › Carteira, Validações, Pedidos, Previsão, Financeiro, Expedição, Triangulação, E-mails; Forecast, Contratos, Números para sócios, Indicadores, Uso do sistema).
- **Já existe no LogHub:** usa a tela dele (centralização das propostas em Orçamentos e Kanban, calculadora, logística, programação, integrações, relatório de faturamento).
- **Entrada nova:** só para alimentar o que o LogHub não recebe sozinho (Entradas e Cadastro da conta).
- **Visão da conta:** segue o painel de Key Account (Arco, Somos, Moderna), com o admin dele no Cadastro da conta.

A tela inicial traz o mapa "onde cada tela do Integrador fica no LogHub" e o que deixa de existir.

## Rodar

```
npm start
```

Sem dependências: `server.js` serve a pasta `public/` (porta em `PORT`, padrão 3000).
