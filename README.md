# Portfólio — Matheus Pedro

Adaptação local do repositório https://github.com/JhotaDev/portfolio, com o mesmo avatar nesta etapa. Não foi enviado ao GitHub nem publicado.

## Executar

Requer Node.js 22 ou superior. Não há dependências npm para instalar.

```powershell
node --test
node scripts/build.mjs
node scripts/serve.mjs
```

Abra http://127.0.0.1:4173. O servidor utiliza `dist/`; depois de editar, execute o build e atualize o navegador. Three.js e Draco são servidos localmente a partir de `vendor/three/`; apenas as fontes usam Google Fonts, com fontes de sistema como alternativa. Também existem scripts npm equivalentes para ambientes que tenham npm instalado.

## Editar conteúdo

O arquivo `js/config.js` centraliza nome, idade, localização, título, apresentação, serviços, experiências, formação, credenciais, projetos, competências, idiomas, contatos e configuração do avatar. Textos com `pt` e `en` permitem editar as duas versões. Textos iniciais e metadados estáticos também estão no HTML e devem acompanhar mudanças futuras de identidade para indexação.

Campos de contato vazios não geram links falsos. Preencha `contact.email`, `contact.linkedin`, `contact.github` e `contact.resume`. O currículo pode ser uma URL HTTPS ou um arquivo em `assets/matheus/curriculo.pdf`.

Para as credenciais, preencha `image` e `url`. Não foram utilizadas imagens de badges oficiais inexistentes no material enviado; o marcador textual AWS é provisório e não representa um selo oficial.

Cada projeto contém `images`, `github` e `demo`. Para habilitar a galeria, adicione registros com esta estrutura:

```js
{src:'assets/matheus/smart-csat/dashboard.png',caption:{pt:'Dashboard de testes',en:'Test dashboard'}}
```

Coloque as mídias em `assets/matheus/`; essa pasta é incluída no build quando existe. Imagens abrem em uma janela ampliada com botão fechar e suporte a Escape. As capas atuais representam fluxos conceituais, não capturas de aplicações reais.

## Trocar o avatar depois

O arquivo original `models/avatar.glb` e a aparência em `js/boneco.js` foram mantidos. `PROFILE.avatar` define o caminho, altura, pescoço e enquadramento. Um novo modelo pode precisar de ajustes em `glbAvatar.js` e de uma nova função de personalização: as alterações de cabelo, materiais e rotação da cabeça atuais são específicas do BONECO. Não basta substituir qualquer GLB sem verificar as proporções.

## Publicação no Vercel

Há `vercel.json`: projeto estático, saída `dist`, comando `npm run build` (equivalente a `node scripts/build.mjs`). O build não depende de instalações npm. A hospedagem não configura nem expõe serviços AWS; o portfólio apenas descreve projetos de laboratório. A publicação ainda não foi realizada.

Antes de distribuir esta adaptação, resolva a licença do código original conforme `CREDITOS-E-LICENCA.md`.

## Informações pendentes

- LinkedIn, GitHub, e-mail e PDF do currículo.
- Datas das experiências e da formação, quando desejar exibi-las.
- Imagens e links de validação das credenciais.
- Capturas, repositórios e demonstrações dos projetos.
- Novo avatar em uma etapa posterior.
- Confirmação de permissão/licença do código e dos recursos do repositório original.

## Verificação

Cinco testes automatizados cobrem dados de laboratório, traduções utilizadas no HTML, validação de URLs, módulos/modelo locais e remoção da identidade original da interface. Build estático executado. Prévia inspecionada em 1440×900 e 390×844, com avatar carregado, troca PT/EN e navegação de projetos. Sem erros/avisos no console durante a verificação. Galeria com fotos reais e links de contato não puderam ser validados porque ainda não foram fornecidos. Não foi feita medição de desempenho em celulares físicos.

`ANALISE-E-ALTERACOES.md` descreve a estrutura e os arquivos alterados.

## Otimização de carregamento

O conteúdo aparece antes da inicialização WebGL. A mesa e a cena Cloud/Automação carregam quando ficam a até 400 px da tela. O avatar, cabelo, óculos e barba são construídos uma vez por configuração e reutilizados com poses e materiais independentes. Um índice espacial acelera as consultas da superfície usadas para desenhar cabelo e rosto, preservando a geometria visual. Os detalhes do último `boneco.js` enviado foram mantidos.

O servidor local usa gzip e ETag/304, com invalidação por data e tamanho dos arquivos. A animação principal evita processamento quando está fora de tela; as cenas pausam o trabalho quando a aba está oculta. Desktop fica limitado a 60 fps e o modo leve a 30 fps.

Medição isolada nesta máquina: personalização de um avatar de aproximadamente 4.017 ms para 1.316 ms, com 13.693 vértices nos detalhes nos dois casos. Isso não representa o tempo total de carregamento nem uma medição em celular físico. O GLB original de cerca de 4 MB não foi reduzido. O módulo principal Three.js foi servido com gzip em 258.182 bytes e respondeu 304 na validação de cache.

Após a otimização: oito testes passaram, incluindo equivalência das consultas de superfície, inicialização adiada e independência entre os avatares. Build concluído; abertura, mesa e cena dos dois personagens verificadas no navegador sem erros/avisos de console. Licença MIT do Three.js preservada em `vendor/three/LICENSE`.
