# RabbITech · Gestão de leads

Teste técnico da Semana 2. A tela permite cadastrar contatos comerciais, consultar os leads existentes e filtrar a lista por status.

## Tema escuro

Por padrão, a tela segue o tema do sistema. Use o botão de lua ou sol no canto superior direito para alternar entre claro e escuro. O navegador guarda sua escolha.

## Executar localmente

Use **Node.js LTS 22.13 ou superior** com o **pnpm 11.25.0**, fixado pelo projeto. A API fornecida roda separadamente e usa apenas o Node.js.

### Windows (PowerShell)

Se precisar instalar o Node.js, use o WinGet. Depois, abra uma nova janela do PowerShell. Se estiver usando o terminal integrado, reinicie o VS Code para que ele carregue o `PATH` atualizado.

```powershell
winget install --id OpenJS.NodeJS.LTS --exact
```

Verifique o Node.js e instale o pnpm, se necessário.

```powershell
node --version
npm.cmd install --global pnpm@11.25.0
pnpm.cmd --version
```

Em um terminal, a partir da raiz do repositório, inicie a API.

```powershell
cd desafio/rabbitech-api
node src/server.js
```

Em outro terminal, também a partir da raiz, inicie o frontend.

```powershell
cd frontend
pnpm.cmd install --frozen-lockfile
pnpm.cmd dev
```

- Se o PowerShell bloquear `pnpm.ps1` com `PSSecurityException`, use `pnpm.cmd`. Isso dispensa alterar a política de execução.
- Se `pnpm.cmd` ainda aparecer como comando desconhecido após a instalação, reabra o terminal para carregar o `PATH`.
- Se a instalação falhar com `ENOENT` ao criar arquivos temporários no OneDrive, clone ou copie o repositório para uma pasta local fora da sincronização e repita os passos ali.

### Linux (Bash)

Se precisar instalar o Node.js, siga as instruções do [site oficial para Linux](https://nodejs.org/en/download). Com Node.js e npm disponíveis, instale a versão do pnpm usada pelo projeto. Se o npm negar permissão global, use uma instalação de Node.js no seu usuário.

```bash
node --version
npm install --global pnpm@11.25.0
pnpm --version
```

Em um terminal, a partir da raiz do repositório, inicie a API.

```bash
cd desafio/rabbitech-api
node src/server.js
```

Em outro terminal, também a partir da raiz, inicie o frontend.

```bash
cd frontend
pnpm install --frozen-lockfile
pnpm dev
```

Deixe os dois terminais abertos e acesse o endereço que o Vite imprimir, normalmente `http://localhost:5173`.

O frontend acessa `http://localhost:3001` por padrão. Para usar outra porta ou outro host, defina `VITE_API_URL` no ambiente do frontend e reinicie o Vite. A rota `http://localhost:3001/health` ajuda a confirmar que a API está respondendo.

## Decisões técnicas

- **React 19, TypeScript e CSS Modules.** A tela tem componentes separados para formulário e listagem. As consultas usam `fetch`, e a API é a fonte de verdade para dados, página e total.
- **Paginação e filtro no servidor.** Toda consulta pede 10 itens. Trocar o filtro envolve pedir a página 1. O hook aborta a consulta anterior e confere se a resposta ainda pertence à consulta ativa. Durante troca de página, a tabela anterior fica visível com a indicação de carregamento.
- **Cadastro com estado próprio.** Campos obrigatórios e formato do e-mail são verificados no navegador. Erros da API aparecem no formulário e preservam o que foi digitado. Após o cadastro, a lista volta para **Todos**, na página 1. A confirmação continua visível se essa atualização falhar.
- **Feedback de falhas.** A lista e o cadastro permitem nova tentativa por ação do usuário. A API guarda os cadastros em memória e volta aos 42 registros iniciais a cada reinício.

## Verificar a entrega

Execute na pasta `frontend`.

| Sistema | Verificar tipos | Gerar build |
| --- | --- | --- |
| Windows (PowerShell) | `pnpm.cmd typecheck` | `pnpm.cmd build` |
| Linux (Bash) | `pnpm typecheck` | `pnpm build` |

Para forçar HTTP 500, reinicie a API com `FAIL_RATE=1`. Use `0` para desativar as falhas. O modo padrão simula falhas em cerca de 10% das chamadas de leads.

No Windows, defina a variável no terminal da API. Para voltar ao modo padrão, pare o servidor, execute `Remove-Item Env:FAIL_RATE` e suba a API de novo.

```powershell
$env:FAIL_RATE = '1'
node src/server.js
```

No Linux, defina a variável só para o comando. Reinicie com `node src/server.js` para voltar ao modo padrão.

```bash
FAIL_RATE=1 node src/server.js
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

- **GPT 6.2 Sol High** para o planejamento, incluindo a leitura do enunciado e do contrato da API e a comparação de abordagens.
- **GPT 6.2 Sol Medium** para a implementação do código.

O Codex também apoiou a documentação e a verificação dos fluxos. Uma alternativa considerada foi adicionar TanStack Query. A escolha foi seguir com `fetch` e um hook de listagem, pois duas operações HTTP são suficientes e o cancelamento e a nova tentativa podem ser explicados diretamente no código.
