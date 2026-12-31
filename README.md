# Site do Laboratório Dental Araújo

Site institucional e comercial do **Laboratório Dental Araújo (LDA)**, laboratório de prótese
dentária em Belo Horizonte desde 1975 (Av. Afonso Pena, 262, sala 1602, Centro). O público é
**cirurgião-dentista e clínica**: o site mostra os serviços (todos **sob orçamento**, sem
preços publicados), explica como enviar casos de todo o Brasil e leva o contato para o WhatsApp de pedidos.

- **Hospedagem oficial:** Cloudflare Workers Assets via Wrangler.
- **Domínio canônico:** [laboratoriodentalaraujo.com.br](https://laboratoriodentalaraujo.com.br/). `SITE_BASE` é um override explícito para configurações controladas.
- **Páginas:** 26 (home, hub de serviços + 8 serviços, sobre, envio, perguntas, contato,
  blog + 7 artigos, política de privacidade e termos de uso), mais a 404.
- **Tecnologia:** HTML e CSS estáticos gerados por Node.js/ESM, com JavaScript puro (sem
  frameworks, sem bibliotecas de terceiros, sem cookies e sem rastreadores). Não existe backend.
  Fontes e imagens ficam no próprio site.

> Documentação técnica: [docs/ARQUITETURA.md](docs/ARQUITETURA.md) (pastas, fluxo de build, SEO/GEO) ·
> [docs/SEGURANCA.md](docs/SEGURANCA.md) (cabeçalhos, CSP) ·
> [docs/QUALIDADE.md](docs/QUALIDADE.md) (validações e resultados) ·
> [docs/FOTOS.md](docs/FOTOS.md) (origem das imagens e fotos reais) ·
> [docs/PALAVRAS-CHAVE.md](docs/PALAVRAS-CHAVE.md) (mapa de palavras-chave).

---

## Estrutura de pastas

```
Laboratorio-Araujo/
├── README.md                  este guia
├── docs/                      ARQUITETURA, SEGURANCA, QUALIDADE, FOTOS e PALAVRAS-CHAVE
├── src/                       FONTE do site
│   ├── site/                   fonte estática publicada pelo build Node
│   │   ├── data/site.json      identidade e contatos tokenizados
│   │   ├── layout/             shell compartilhado antes/depois do conteúdo
│   │   ├── pages/              head + main de cada rota publicada
│   │   └── files/              headers, redirects, sitemap, robots e llms
│   ├── assets/
│   │   ├── css/               tokens, base, layout, components, pages, motion (+ bundle.txt)
│   │   ├── js/modules/        00-helpers … 12-galeria (+ bundle.txt)
│   │   ├── fonts/  icons/  img/{marca,og,foto,real}/  docs/
│   │   ├── favicon.ico  site.webmanifest
│   ├── private/marca/         PNG matriz do logo (não publicado)
│   └── fotos_reais.json        manifesto histórico não usado pelo build
├── scripts/build.mjs          gerador estático Node.js/ESM
├── dist/                      SAÍDA gerada (não edite à mão; sobe na Cloudflare)
├── tools/                     servidor Node, lint, migração, QA e acessibilidade
├── private/arquivo/           tabela de preços original (só local; NUNCA no Git)
├── package.json               scripts npm: build, serve, qa, qa:live, lint:*
└── wrangler.jsonc             configuração primária de assets estáticos na Cloudflare
```

Detalhes, diagrama mermaid e papel de cada módulo: [docs/ARQUITETURA.md](docs/ARQUITETURA.md).

## Como gerar o site

Requisitos: **Node.js 24** (versão em `.node-version`) e dependências instaladas com `npm ci`. O build de produção não
depende de runtime de backend, banco de dados, API ou servidor de aplicação.

```bash
npm run build                    # recria dist/ (26 páginas + 404)
npm run serve                    # http://127.0.0.1:8766 com os cabeçalhos locais
```

Para gerar canonical, sitemap e JSON-LD para um domínio personalizado, configure a base antes do build:

```powershell
$env:SITE_BASE = 'https://laboratoriodentalaraujo.com.br'
npm run build
```

Sem override, o build usa o domínio oficial, inclusive em prévias. `SITE_BASE` deve ser uma origem
HTTPS sem caminho, credenciais, query ou fragmento. Endereços técnicos `workers.dev` e `pages.dev`
não podem virar o canonical do site.

O build monta CSS/JS a partir dos módulos, copia assets, combina o layout compartilhado com as
rotas em `src/site/pages`, gera as 26 páginas + 404, o
`sitemap.xml`, `robots.txt`, `llms.txt`, `llms-full.txt`, o `_headers` (com a CSP) e o `_redirects`.

`npm run migrate:static` é uma ferramenta pontual de migração/recaptura do `dist` validado para
`src/site`. Não faz parte do build normal e não deve ser executada para editar conteúdo existente.

Checagem completa antes de publicar (precisa de `npm ci` e do Playwright com Chromium):

```bash
npm ci
npm audit --audit-level=high
npm run qa                       # build + lint HTML/CSS/JS + QA estrutural Node
npm run serve                    # em outro terminal, para os checks de navegador
npm run a11y                     # acessibilidade (com npm run serve rodando)
npm run links                    # links quebrados (com npm run serve rodando)
```

## Tarefas comuns

### Orçamento e preços (o site não publica valores)
Desde 24/10/2026 todos os serviços são **sob orçamento**, pelo WhatsApp ou pelo telefone. O site
não mostra valores, não tem tabela de preços nem PDF de preços, e o JSON-LD não tem `Offer`/`price`.
- A antiga página `/tabela-de-precos/` redireciona (301) para `/contato/` (arquivo-fonte
  `src/site/files/_redirects` → `dist/_redirects`). O PDF antigo responde 404.
- A fonte original (PDF e dados) está em `private/arquivo/`, fora do build e fora do repositório Git.
- O conteúdo publicado das páginas fica em `src/site/pages`; não há catálogo dinâmico nem backend.
- Depois de qualquer mudança de texto, rode `npm run qa`.

### Dados do laboratório (telefone, endereço, horário)
Contatos usados no HTML publicado ficam centralizados em `src/site/data/site.json`. Os tokens são
resolvidos pelo build em todas as rotas, reduzindo divergências entre header, footer e páginas.

### Documentos legais
`/politica-de-privacidade/` e `/termos-de-uso/` ficam em `src/site/pages`. Ao mudar algo,
atualize `VIGENCIA`. O texto é um modelo: revise com o laboratório e um advogado
(pontos em aberto em docs/ARQUITETURA.md).

### Textos curtos e acordeões
- "Pontos principais", rótulos e texto completo ficam no `main.html` da rota correspondente em
  `src/site/pages`.
- Antes e depois: componente pronto e **desligado** (`ANTES_DEPOIS = []`). Só ligue com pares
  reais e autorização; ver [docs/FOTOS.md](docs/FOTOS.md).

### Rotas e redirecionamentos
- `dist/_redirects` é copiado pelo build a partir de `src/site/files/_redirects`.
- Datas e metadados publicados ficam no `head.html` da rota correspondente.

### Crédito do desenvolvedor no rodapé
"Desenvolvido por [gandra.tech](https://www.gandra.tech/)" no shell compartilhado
(`src/site/layout/after-main.html`, `.footer__credit`).

### Adicionar um artigo no blog
1. Crie uma nova pasta de rota em `src/site/pages/blog/<slug>/index/`.
2. Copie `head.html` e `main.html` de um artigo semelhante e altere o conteúdo e os metadados.
3. Use `<h2>` nas seções, preserve canonical/JSON-LD e ligue o artigo ao serviço correspondente.
4. Atualize `src/site/files/sitemap.xml` e os arquivos `llms*.txt` quando a nova rota for publicada.
5. Rode `npm run build`.

### Adicionar uma página de serviço
1. Crie uma nova pasta de rota em `src/site/pages/servicos/<slug>/index/`.
2. Copie `head.html` e `main.html` de um serviço semelhante, sem publicar preços.
3. Atualize os links da hub, sitemap e arquivos `llms*.txt` quando aplicável.
4. Rode `npm run build`.

### Fotos reais
As fotos já publicadas ficam em `src/assets/img/real/` e são copiadas pelo build. Para preparar
novas variantes sem Python, use o utilitário Node `npm run images:prepare -- ...`, que chama o
ImageMagick local, remove metadados e gera WebP/AVIF/JPEG conforme o tipo. Detalhes em
[docs/FOTOS.md](docs/FOTOS.md).

## Publicar na Cloudflare

O caminho oficial é o Wrangler, usando `wrangler.jsonc` e `dist/` como assets estáticos:

```bash
SITE_BASE=https://laboratoriodentalaraujo.com.br npm run build
npm run deploy
```

Produção, build local e prévias usam por padrão a mesma origem canônica. Não configure
`SITE_BASE` com o endereço automático do Cloudflare.
`npm run deploy` executa o build e `wrangler deploy`; esta etapa requer autenticação Cloudflare.

Depois de publicar, use o mesmo valor de `SITE_BASE` no `npm run qa:live` para validar o domínio oficial.

### Deploy automático (Workers Builds)

Cada push na branch `main` dispara um build no Worker `laboratorio-araujo` (o nome precisa ser igual ao
campo `name` do `wrangler.jsonc`). Configuração em uso no painel (Worker → Settings → Build):

| Campo | Valor |
|---|---|
| Repositório | `wandersongandra/Laboratorio-Araujo` |
| Branch de produção | `main` |
| Diretório raiz | `/` |
| Comando de build | `npm run build` |
| Comando de deploy | `npx wrangler deploy` |
| Caminhos observados | incluir `*` |
| Variável de build | `SITE_BASE=https://laboratoriodentalaraujo.com.br` |

Builds de branches que **não** são `main` (preview do PR) usam outro comando de deploy no mesmo painel
(Worker → Settings → Build → *Non-production branch deployments* / *Preview*):

| Campo (preview) | Valor |
|---|---|
| Builds em branches não-produção | **ligado** |
| Comando de build | `npm run build` (igual à produção) |
| Comando de deploy (preview) | `npx wrangler preview` (ou `npm run deploy:preview`) |
| Variável `SITE_BASE` | a mesma da produção (ou omitir: o padrão é o domínio oficial) |

O comando de prévia usa o bloco `previews` do `wrangler.jsonc`. Ele pode ficar vazio porque o
site não tem bindings específicos da prévia. Não use `npx wrangler deploy` em branches de prévia:
esse comando publica em produção. Confira no log se a falha ocorreu no build ou na etapa de prévia
antes de alterar o painel.

Endereço público: <https://laboratoriodentalaraujo.com.br/>. O alias estável
`laboratorio-araujo.gandratecnologia.workers.dev` responde 301 para a mesma URL no domínio oficial
(caminho e query preservados), com `X-Robots-Tag: noindex, nofollow`. Quem decide é o Worker de
entrada `src/worker/index.mjs`, executado antes dos assets (`assets.run_worker_first: true`), porque
o `_redirects` dos assets não filtra o host de origem. No domínio oficial o Worker devolve a resposta
dos assets sem alteração, exceto o redirect de barra final, que passa de 307 para 301. Prévias de
branch e URLs de versão em `*.workers.dev` continuam acessíveis, mas saem com
`X-Robots-Tag: noindex, nofollow` e `/robots.txt` com `Disallow: /`.
Após publicar, execute `CHECK_WORKERS_ALIAS=1 npm run qa:live -- https://laboratoriodentalaraujo.com.br`.

Se os pushes pararem de gerar builds e o painel mostrar "Este projeto está desconectado da sua conta Git",
o app **Cloudflare Workers and Pages** perdeu acesso ao repositório: em GitHub → Settings → Applications →
Installed GitHub Apps → Cloudflare, inclua o repositório em *Repository access* e salve. Não é preciso
criar outro Worker nem commits vazios.

## Definir ou trocar o domínio canônico

1. Configure o domínio personalizado no projeto Cloudflare e aponte o DNS conforme o painel.
2. Defina **`SITE_BASE`** (sem barra no final) com o novo domínio oficial no ambiente de build/deploy.
3. Rode o build e publique. Cadastre o domínio no Search Console / Bing e envie o sitemap.

## O que não está neste repositório (de propósito)

- Nenhuma senha, token ou chave.
- Nenhum script de analytics: eventos de clique vão para `window.dataLayer`. Para medir, instale
  GA4/GTM e **libere os domínios na CSP** (`src/site/files/_headers`), senão o navegador bloqueia.
  Passo a passo em [docs/SEGURANCA.md](docs/SEGURANCA.md).
- Tabela de preços original, capturas de tela e `.env`.
