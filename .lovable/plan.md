# OKOmais Angola: nova loja e alertas WhatsApp

## Objetivo
Transformar a loja numa experiência editorial branca e violeta, reforçar a descoberta de produtos e avisar a equipa quando uma encomenda for registada.

## Experiência da loja
- Atualizar a marca para **OKOmais**, com **Angola** abaixo do nome.
- Trocar os tons azuis e verdes da identidade por violeta elétrico, branco e preto.
- Reorganizar a página inicial: banner, Novidades, categorias com fotografias, Mais vendidos na semana e restante vitrine.
- Aumentar a presença das fotografias e alargar os cartões de produto em telemóveis e computadores.
- Preservar pesquisa, filtros, carrinho, favoritos e compra por WhatsApp.
- Na página do produto, mostrar a descrição completa somente após o cliente abrir “Sobre este produto”.

## Avisos de encomenda
- Mover o registo de encomendas para uma operação segura no servidor.
- Depois de guardar cada nova encomenda, enviar ao número +244 935 001 937 uma mensagem com código, cliente, itens, entrega e total.
- Evitar que uma falha temporária do WhatsApp duplique a encomenda.
- Usar a API oficial do WhatsApp; as credenciais serão guardadas de forma protegida e nunca no navegador.

## Validação
- Confirmar o fluxo de compra e o registo da encomenda.
- Testar a nova página inicial e a descrição expansível em telemóvel e computador.
- Confirmar ausência de erros e preservar o painel administrativo atual.

## Nota técnica
A notificação totalmente automática exige uma conta WhatsApp Business/Cloud API aprovada, um token e o identificador do número remetente. Sem essas credenciais, a loja continuará a abrir a confirmação manual já existente sem perder a encomenda.
