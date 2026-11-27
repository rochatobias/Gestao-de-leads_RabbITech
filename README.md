# RabbITech · Gestão de leads

Teste técnico da Semana 2. A tela permite cadastrar contatos comerciais, consultar os leads existentes e filtrar a lista por status.

## Executar localmente

Use Node.js 20.19+ na linha 20 ou 22.12+ nas linhas mais recentes. O ambiente de desenvolvimento foi preparado com Node 24 e pnpm.

Em um terminal, na raiz do repositório, inicie a API fornecida:

```powershell
cd desafio/rabbitech-api
node src/server.js
```

Em outro terminal, a partir da raiz:

```powershell
cd frontend
pnpm install --frozen-lockfile
pnpm dev
```

Abra o endereço que o Vite imprimir (normalmente `http://localhost:5173`). Com npm, os comandos equivalentes são `npm install` e `npm run dev`.

O frontend acessa `http://localhost:3001` por padrão. Para usar outra porta ou outro host, defina `VITE_API_URL` no ambiente do frontend e reinicie o Vite. A rota `http://localhost:3001/health` ajuda a confirmar que a API está respondendo.

## Decisões técnicas

- **React 19, TypeScript e CSS Modules.** A tela tem componentes separados para formulário e listagem. As consultas usam `fetch`, e a API é a fonte de verdade para dados, página e total.
- **Paginação e filtro no servidor.** Toda consulta pede 10 itens. Trocar o filtro envolve pedir a página 1. O hook aborta a consulta anterior e confere se a resposta ainda pertence à consulta ativa. Durante troca de página, a tabela anterior fica visível com a indicação de carregamento.
- **Cadastro com estado próprio.** Campos obrigatórios e formato do e-mail são verificados no navegador. Erros da API aparecem no formulário e preservam o que foi digitado. Após o cadastro, a lista volta para **Todos**, na página 1. A confirmação continua visível se essa atualização falhar.
- **Feedback de falhas.** A lista e o cadastro permitem nova tentativa por ação do usuário. A API guarda os cadastros em memória e volta aos 42 registros iniciais a cada reinício.

## Verificar a entrega

Na pasta `frontend`:

```powershell
pnpm typecheck
pnpm build
```

Para forçar falhas HTTP 500, desligue a API e suba com a variável abaixo no terminal do backend. Use `0` para desativar as falhas e remova a variável com `Remove-Item Env:FAIL_RATE` para voltar à configuração padrão, que falha em aproximadamente 10% das chamadas de leads.

```powershell
$env:FAIL_RATE = '1'
node src/server.js
```

1. Com a base inicial, navegue até a página 5 e confira os dois últimos leads. Troque o filtro na página 2 e confira o retorno à página 1.
2. Troque o status várias vezes seguidas. A tabela deve terminar no último filtro selecionado. Ao trocar apenas de página, confira a permanência das linhas enquanto carrega.
3. Tente cadastrar com campos vazios, e-mail inválido e um e-mail já listado. Em seguida, cadastre um lead com e-mail novo e confira a confirmação e a primeira linha de **Todos**.
4. Com a API no modo de falha, teste a nova tentativa da lista e o cadastro. Os campos preenchidos devem permanecer disponíveis para reenvio. Repita os fluxos também com a API no modo padrão.

### Resultados do Playwright

O Playwright foi executado em um ambiente de QA separado, sem adicionar dependências ao projeto. Os cenários com a API fornecida passaram para paginação, filtro, cadastro, bloqueio de envio duplo, e-mail duplicado e recuperação de falhas HTTP 500 e de conexão. A tipagem e o build também passaram.

A rodada de acessibilidade durou 5 min e 3 s, com 37 rodadas em cada navegador, Chrome e Edge. Foram verificados a navegação por teclado, o layout móvel e os títulos, campos, cabeçalhos da tabela e avisos expostos na árvore de acessibilidade. A fala de leitores de tela dedicados ficou fora desta rodada.

A revisão identificou dois pontos de foco em ambos os navegadores.

- Ao acionar **Próxima** com Enter, o botão perde o foco durante o carregamento. Após a resposta, o foco permanece no corpo da página.
- Ao enviar o formulário vazio, o primeiro campo inválido recebe foco antes de a descrição do erro ser associada a ele. Isso pode afetar o anúncio inicial da mensagem por um leitor de tela.

## Uso de IA

O ChatGPT (Codex) foi usado para ler o enunciado e o contrato da API, comparar abordagens, implementar o frontend, preparar a documentação e verificar os fluxos. Uma alternativa considerada foi adicionar TanStack Query. A escolha foi seguir com `fetch` e um hook de listagem, pois duas operações HTTP são suficientes e o cancelamento e a nova tentativa podem ser explicados diretamente no código.
