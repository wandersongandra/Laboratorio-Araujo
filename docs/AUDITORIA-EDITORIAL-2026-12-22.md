# Auditoria do site do Laboratório Dental Araújo

Data da revisão 22/12/2026. Base do código `cfe6154252e7eb7353c021a51501ce53578731a8`.

## Resumo para a direção

O site apresenta o laboratório ao público correto, com fotos próprias, serviços separados e canais de contato. A identidade editorial em azul e creme e a tipografia serifada dão personalidade à marca. A principal oportunidade está em facilitar o caminho entre conhecer o serviço e solicitar um orçamento.

A página inicial acumulava efeitos visuais, números animados, uma galeria automática e um botão fixo que podia cobrir conteúdo em telas pequenas. A revisão simplifica a experiência, preserva a identidade e mantém o acesso ao WhatsApp no cabeçalho e nas chamadas de contato.

**Percepção de artificialidade** 7/10 antes e 3/10 como estimativa editorial após as alterações. A escala vai de 0 (natural) a 10 (muito artificial). São avaliações subjetivas da composição e do movimento, sem pesquisa com usuários. A nota posterior foi revista visualmente na prévia e permanece uma estimativa editorial.

## Evidências e decisões

| Área | Evidência | Decisão |
| --- | --- | --- |
| Primeira dobra | O título repetia o ano em um indicador e os contadores começavam em zero via JavaScript. | Substituir a grade por uma orientação de coleta e envio com link útil. |
| Movimento | A folha de estilos aplicava grão animado, zoom contínuo, luz, efeitos de entrada e brilho. O JavaScript acompanhava o ponteiro e a rolagem. | Remover os efeitos decorativos e manter conteúdo visível desde o início. Respeitar a preferência de movimento reduzido. |
| Galeria | A faixa automática duplicava imagens e exigia pausa. | Manter uma única lista com rolagem manual e acesso à galeria completa. |
| Celular | Na visualização de 390 × 844, o botão fixo de WhatsApp podia sobrepor os indicadores. | Retirar o botão flutuante. Preservar os contatos no cabeçalho e nas seções de contato. |
| Navegação | O submenu abria por hover ou foco mesmo com `aria-expanded=false`; Escape não atualizava todos os estados. | Abrir pelo botão, sincronizar o estado e devolver o foco ao fechar. Manter links principais disponíveis sem JavaScript. |
| Conteúdo | Títulos como “O que sai da nossa bancada” exigiam interpretação. Havia um CTA final após a seção de contato. | Usar títulos descritivos, orientar o envio e retirar a chamada repetida na página inicial. |
| Código | Âncoras interceptavam a navegação e substituíam o histórico; módulos decorativos adicionavam observadores e eventos de rolagem. | Usar âncoras nativas e retirar os módulos sem função após a revisão. |

## SEO e presença local

A página inicial respondeu HTTP 200 e apresentou canonical no domínio oficial, descrição e meta robots com indexação permitida. Uma URL inexistente respondeu 404. O código inclui páginas de serviços, artigos, perguntas frequentes, sitemap, robots.txt e dados estruturados. Esses elementos ajudam a descoberta, mas não comprovam posições no Google.

Nas consultas exploratórias pelo nome e por laboratório de prótese em Belo Horizonte, apareceram diretórios e concorrentes como [Labordent](https://www.labordentbh.com.br/) e [TECLAB](https://www.teclabbh.com/). As buscas disponíveis não reproduzem uma pesquisa geolocalizada no Google. O domínio oficial não apareceu nos resultados retornados pela ferramenta nessa amostra. Confirmar cobertura e posições no Search Console antes de concluir sobre visibilidade.

Há uma divergência que merece confirmação com a direção. O site usa “desde 1975”, enquanto o [cadastro público consultado](https://cnpj.biz/19223635000186) informa abertura do CNPJ em 1976. A atividade pode ter começado antes do registro. Manter a data histórica apenas se houver comprovação. Conferir também endereço, telefones e horário no Perfil da Empresa e nos diretórios, pois há registros divergentes.

### Prioridades

1. **Direção e atendimento, 7 dias.** Confirmar ano de início, dados de contato e logística. Definir um responsável por responder pedidos e registrar o resultado comercial.
2. **Marketing, 15 dias.** Verificar a propriedade no Search Console, inspecionar a página inicial e páginas de serviços, enviar o sitemap e acompanhar consultas por serviço e cidade. Revisar o Perfil da Empresa e suas categorias.
3. **Comercial, 30 dias.** Medir cliques por canal, pedidos qualificados e contratos fechados. O código registra eventos de clique no dataLayer ou gtag quando disponível. A integração com uma ferramenta de análise e o vínculo com vendas precisam ser confirmados.
4. **Conteúdo, 30 a 60 dias.** Priorizar páginas com impressões e baixa taxa de cliques. Incluir exemplos reais autorizados e respostas técnicas revisadas por profissional responsável. Evitar páginas geográficas repetidas.
5. **Tecnologia, a cada release.** Conferir desempenho em celular, acessibilidade por teclado, links, imagens e cabeçalhos na prévia. Acompanhar métricas reais de usuários antes de definir metas de velocidade.

## Limites e acompanhamento

A revisão visual da produção incluiu desktop, tablet de 768 × 1024 e celular de 390 × 844. A inspeção do código abrangeu fontes de páginas, estilos, scripts, configuração e testes. Não houve acesso a Search Console, Perfil da Empresa, dados comerciais ou métricas de usuários reais. Não foram enviados contatos nem pedidos de orçamento durante a auditoria.

A prévia foi revisada em desktop, 390 × 844 e 768 × 1024. O submenu móvel abriu e fechou com Escape, o link de processo atualizou a URL e não apareceram erros no console durante essa navegação. A revisão visual integral de todas as páginas permanece pendente. Conferir menu por teclado e toque, galeria manual, links de contato, mapa sob demanda, páginas de serviços e comportamento em 404. Validar a data histórica e a identidade visual com a direção. Os resultados dos testes locais são registrados na descrição da proposta de mudança.

## Verificação local

`npm run qa` concluiu com sucesso. O build gerou 25 páginas e a 404. Passaram os linters de HTML, CSS e JavaScript, a validação estrutural e os sete testes de navegação e identidade editorial.

O ambiente de revisão foi reconstruído a partir das fontes do commit base. Para validar referências de mídia, os arquivos públicos foram obtidos do site em produção. Isso não substitui a execução do CI com os arquivos originais do repositório. A verificação visual posterior às mudanças permanece necessária.

## Critérios para aprovação

- Conferir a primeira dobra em 390 × 844, 768 × 1024 e desktop, inclusive sem conteúdo coberto.
- Abrir e fechar o submenu por teclado e toque. Conferir Escape e retorno de foco.
- Navegar pela galeria manual e abrir a página de envio.
- Conferir os contatos e a carga do mapa sob demanda sem enviar mensagens.
- Validar o CI, a resposta 404, canonical e sitemap na versão publicada.

A compilação da prévia na Cloudflare concluiu com sucesso. A produção permanece inalterada.
