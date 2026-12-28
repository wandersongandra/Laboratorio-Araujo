# Segunda revisão de SEO — 28/12/2026

Candidata: PR #22. Não aplicar merge automático.

## Alterações
- Title/description social e WebPage com “prótese dentária em Belo Horizonte”; links de atendimento preservados. Slogan LocalBusiness uniforme (“Desde 1975, em Belo Horizonte.”). Lastmod e dateModified sincronizados. Os oito serviços com tempo de atuação desatualizado foram corrigidos, sem mudar os dados médicos ou comerciais.
- Contadores originais 40+ e 10 salas recuperados com valores já declarados na página Sobre, sem inventar métricas. Valores finais disponíveis para leitor de tela e sem JS. Atalho flutuante WhatsApp original recuperado; oculto em menu/modal. Controle global de movimento (preferência da aba), redução de movimento do sistema, pausa de efeitos contínuos fora da área visível e de abas em segundo plano.
- Navegação, revelações, timeline e faixa agora ativam seus estilos somente após a inicialização correspondente. Removido único script executável inline e seu hash CSP; política preservada (Trusted Types, script-src/connect-src self).
- Clique de orçamento separado de contato genérico e financeiro. Classificação fechada de eventos via CustomEvent interno `lda:analytics`; a primeira revisão não incluía coletor. A integração consentida foi preparada na etapa descrita abaixo. Não é conversão efetiva, pedido ou venda.

## Pendências da primeira revisão

O estado atualizado consta na seção Configuração do Google abaixo.
1. Search Console: conceder acesso à propriedade oficial `sc-domain:laboratoriodentalaraujo.com.br`, conferir sitemap e cobertura das 25 URLs, consultar 28/90 dias, separar consultas de marca e sem marca. Não usar contagem de sitemap como quantidade indexada. Comparar períodos equivalentes, após os dados acumularem.
2. Perfil da Empresa: confirmar categoria que representa o laboratório de prótese dentária, verificar NAP (nome, endereço, telefone), horário, fotos e link oficial; não alterar categoria, endereço ou identidade sem acesso e verificação do responsável.
3. GA4 ou outro coletor aprovado: confirmar propriedade e identificação de fluxo, responsável pelo tratamento, regras de consentimento e retenção. O evento DOM `lda:analytics` é o contrato preparado; o adapter deve ser implementado somente com a configuração real, escopo de CSP e política de privacidade revisados. Evitar URLs completas, identificadores, mensagens, dados de pacientes e cliques financeiros como conversão. Validar o recebimento real somente com ambiente de teste e DebugView ou ferramenta equivalente. Manter publicidade e remarketing desativados.
4. Core Web Vitals: executar Lighthouse em desktop/mobile e comparar com a versão anterior em condições equivalentes. Métricas de campo exigem Search Console/CrUX; teste local não confirma ganho de desempenho.

## Validação
`npm run qa` integra os testes estáticos e de regressão. `npm run audit:security` verifica dependências. `npm run serve`, `npm run test:browser` e `npm run a11y` são os gates de navegador. Não confundir teste criado com teste executado: caso Chromium ou CI indisponíveis, registrar como pendente. Após publicação autorizada, `CHECK_WORKERS_ALIAS=1 npm run qa:live -- https://laboratoriodentalaraujo.com.br`.

## Configuração do Google em 28/12/2026

- Search Console: propriedade de domínio verificada por TXT. Sitemap oficial processado com 25 URLs encontradas. A cobertura indexada e as métricas de busca ainda dependem do processamento.
- GA4: conta Laboratório Dental Araújo e propriedade Laboratório Dental Araújo — Site criadas, com fluxo web do domínio oficial. Medição otimizada, Indicadores do Google, personalização de anúncios em todas as regiões e compartilhamentos opcionais desativados.
- A candidata usa consentimento básico. A tag só é inserida após aceite, e a recusa ou revogação bloqueia novos envios. Preferências ficam disponíveis no rodapé. Eventos de financeiro e conteúdo de mensagens são excluídos. A URL de página é agrupada por seção.
- A CSP permite somente o caminho da tag gtag e os endpoints de medição indicados em _headers. Trusted Types permanece exigido com uma política que aceita apenas a URL exata da tag. A biblioteca do Google é externa e pode alterar seu comportamento.
- O teste automatizado usa uma tag simulada. A coleta real e a compatibilidade do gtag com a CSP em produção ainda precisam ser verificadas em um navegador com consentimento, junto com as requisições efetivas e o relatório em tempo real. Se houver violação ou envio indevido, desative a integração e revise antes de liberar tráfego. Não há dados recebidos no painel neste momento.
- O Perfil da Empresa existente continua sem acesso administrativo disponível. Nenhuma ficha foi criada ou alterada.
