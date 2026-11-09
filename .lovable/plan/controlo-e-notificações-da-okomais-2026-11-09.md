# Controlo e notificações da OKOmais

## O que será acrescentado
- Administração de stock com limite de alerta, aviso de stock baixo e histórico das alterações.
- Acompanhamento logístico por encomenda, com estado de entrega, transportadora e código de rastreio.
- Contador de visitantes activos, sem guardar nomes nem identificar clientes.
- Avisos persistentes no painel para cada nova encomenda, com contador junto à entrada administrativa e actualização imediata.

## Implementação
- Acrescentar colunas logísticas às encomendas e limite de alerta aos produtos; criar tabelas protegidas para movimentos de stock e avisos administrativos, com permissões só para administradores e registo de alterações por gatilhos.
- Usar presença temporária em tempo real para contar sessões públicas activas; excluir páginas administrativas e de autenticação.
- Integrar os avisos e dados de logística no painel existente, e uma área de inventário com ajustes e histórico.
- Preservar o fluxo actual de compra, estados de pagamento, produtos, preços e identidade visual.

## Validação
- Confirmar stock baixo e movimentos registados, edição logística, aviso de encomenda por administrador e presença anónima em tempo real.
