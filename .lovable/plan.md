# Chat directo entre clientes e vendedores

## O que será criado
- Um botão de chat na loja, onde o cliente inicia uma conversa e envia mensagens ao vendedor.
- Uma caixa de entrada no painel administrativo para consultar conversas e responder.
- O histórico fica guardado para o cliente poder voltar à conversa no mesmo dispositivo.

## Proteção e funcionamento
- Clientes só acedem à própria conversa; apenas administradores autenticados podem consultar e responder no painel.
- As mensagens ficam guardadas e a loja actualiza a conversa automaticamente enquanto está aberta.
- Vou validar os campos e o acesso antes de testar uma mensagem do cliente e a resposta do vendedor.

## Detalhes técnicos
- Criar tabelas próprias para conversas e mensagens, com políticas de acesso por função.
- Expor operações públicas limitadas para criar, consultar e enviar mensagens da conversa do cliente, sem acesso directo às tabelas.
- Usar a sessão autenticada existente e a verificação de função de administrador para a caixa de entrada e respostas.