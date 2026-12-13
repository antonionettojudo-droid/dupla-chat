# Dupla: chat com ligações para duas pessoas

## Testar no computador (precisa do Node.js 18+)
    npm install
    npm start
Abra http://localhost:3000 em duas janelas (uma anônima), com nomes diferentes.

## Colocar na internet (para o colega acessar)
1. Crie um repositório no GitHub e envie estes arquivos.
2. Em render.com: New > Web Service > escolha o repositório.
3. Build: `npm install`. Start: `npm start`. 
4. Mande o link (https) ao colega.

## Notificações
Toque no sino 🔔. No iPhone, antes: Compartilhar > Adicionar à Tela de Início, e abra pelo ícone.

## Limites
- Sem senha: quem tiver o link pode entrar e ler o histórico.
- No plano gratuito, o servidor dorme sem uso e perde o histórico e o registro de notificações. Abra o app de novo para reativar, ou use um plano com disco.
- Em algumas redes (principalmente 4G/5G) a ligação pode falhar; a solução é adicionar um servidor TURN em `iceServers`.
- Com o app fechado, a chamada chega como notificação comum, não toca como telefone.
