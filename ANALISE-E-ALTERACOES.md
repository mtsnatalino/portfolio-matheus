# Estrutura e alterações

## Base analisada

Site estático sem framework, backend, package.json ou build original. `index.html` contém os pontos de montagem e o import map do Three.js 0.164.1. `css/style.css` trata o tema e a abertura; `css/sections.css`, seções, estados sticky e responsividade.

`main.js` controla cena principal, luzes, câmera, cursor, piscar e transição entre abertura, Sobre e mesa. `avatar.js` implementa um personagem geométrico alternativo. `glbAvatar.js` carrega o GLB com Draco, compartilha o carregamento por cache e ajusta o shader para girar a cabeça sem um esqueleto tradicional. `boneco.js` aplica os materiais e os elementos específicos do personagem. `desk.js` constrói mesa, monitor, teclado, mouse e caneca; a tela é uma textura canvas. `duel.js` constrói dois avatares, blocos e cordas animados pela rolagem. `perf.js` reduz resolução, sombras e taxa de quadros em aparelhos com menos recursos.

`sections.js` controla acordeões, revelação de texto palavra a palavra, linha de carreira, projetos horizontais e navegação suave. `i18n.js` era um dicionário PT/EN/ES. `assets/logos` e `assets/projects` contêm as marcas e projetos do autor original. `models/avatar.glb` tem 3.973.132 bytes. A raiz original continha somente `.gitignore` e o HTML, além das pastas de recursos; não havia configuração de publicação nem arquivo de licença.

## Arquivos originais modificados

| Arquivo | Mudança |
|---|---|
| `index.html` | Identidade e metadados, seções de credenciais e detalhes de projetos, pontos de montagem, PT/EN, diálogo de galeria e crédito preservado |
| `js/main.js` | Mantida a cena principal; idioma e tema separados para não depender da inicialização WebGL |
| `js/i18n.js` | Dicionário PT/EN da nova interface; Sobre obtido da configuração |
| `js/sections.js` | Removido e-mail original; recálculo após idioma e fontes; tratamento de âncora vazia |
| `js/glbAvatar.js` | Configuração do modelo obtida de `PROFILE.avatar` |
| `js/desk.js` | Acentos laranja e monitor com fluxo Connect/Lambda/CSAT |
| `js/duel.js` | Blocos Connect e Lambda substituem redes; coreografia dos personagens e cordas mantida |

O arquivo GLB, `boneco.js` e `avatar.js` não foram modificados. Os estilos originais foram preservados e recebem sobreposições em `css/custom.css`.

## Arquivos novos

- `js/config.js`: dados profissionais, traduções de conteúdo, contatos e avatar.
- `js/profile.js`: renderização de conteúdo, validação de links e galeria.
- `js/ui.js`: seletor de idioma com cortina, tema persistente e atributos acessíveis.
- `js/bootstrap.js`: inicialização do conteúdo antes do carregamento 3D, com fallback se WebGL falhar.
- `css/custom.css`: paleta azul/laranja, credenciais, fluxos, projetos e ajustes responsivos.
- `scripts/build.mjs`: gera `dist/` sem incluir as mídias pessoais do autor original.
- `scripts/serve.mjs`: servidor local vinculado a 127.0.0.1.
- `tests/profile.test.js`: cinco testes de conteúdo e integração estática.
- `package.json`, `vercel.json`: comandos e configuração para implantação estática.
- `README.md`, `CREDITOS-E-LICENCA.md` e este relatório.

## Decisões de experiência

No desktop, mantém-se a rolagem horizontal dos projetos; no celular, os cartões passam a uma coluna para facilitar acesso e leitura. O Sobre conserva a revelação por palavras e a aproximação de câmera. As métricas de redes do autor foram removidas. As credenciais distinguem certificação profissional, badges e formação. Projetos mostram explicitamente seu caráter de laboratório, com somente os números informados para Smart CSAT. Nenhum período de trabalho, contato, imagem de badge ou link de projeto foi inventado.

O cache do modelo e o modo leve originais continuam ativos. O novo conteúdo textual e seletor de idioma funcionam sem aguardar Three.js; se o módulo 3D falhar, a página mantém o conteúdo acessível. Galerias e validações aparecem quando houver arquivos e URLs configurados. A animação original dos personagens permanece; a preferência por movimento reduzido simplifica os efeitos CSS e a navegação, mas não desliga todos os movimentos internos do avatar.
