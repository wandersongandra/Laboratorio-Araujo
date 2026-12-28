# Segunda revisão de SEO — 28/12/2026

Candidata: PR #22. Não aplicar merge automático.

## Alterações
- Title/description social e WebPage com “prótese dentária em Belo Horizonte”; links de atendimento preservados. Slogan LocalBusiness uniforme (“Desde 1975, em Belo Horizonte.”). Lastmod e dateModified sincronizados. Os oito serviços com tempo de atuação desatualizado foram corrigidos, sem mudar os dados médicos ou comerciais.
- Contadores originais 40+ e 10 salas recuperados com valores já declarados na página Sobre, sem inventar métricas. Valores finais disponíveis para leitor de tela e sem JS. Atalho flutuante WhatsApp original recuperado; oculto em menu/modal. Controle global de movimento (preferência da aba), redução de movimento do sistema, pausa de efeitos contínuos fora da área visível e de abas em segundo plano.
- Navegação, revelações, timeline e faixa agora ativam seus estilos somente após a inicialização correspondente. Removido único script executável inline e seu hash CSP; política preservada (Trusted Types, script-src/connect-src self).
- Clique de orçamento separado de contato genérico e financeiro. Classificação fechada de eventos via CustomEvent interno `lda:analytics`; não há coleta nem armazenamento de eventos e não existe tag de terceiros. Não é conversão efetiva, pedido ou venda.

## Pendências que exigem acesso
1. Search Console: conceder acesso à propriedade oficial `sc-domain:laboratoriodentalaraujo.com.br`, conferir sitemap e cobertura das 25 URLs, consultar 28/90 dias, separar consultas de marca e sem marca. Não usar contagem de sitemap como quantidade indexada. Comparar períodos equivalentes, após os dados acumularem.
2. Perfil da Empresa: confirmar categoria que representa o laboratório de prótese dentária, verificar NAP (nome, endereço, telefone), horário, fotos e link oficial; não alterar categoria, endereço ou identidade sem acesso e verificação do responsável.
3. GA4 ou outro coletor aprovado: confirmar propriedade e identificação de fluxo, responsável pelo tratamento, regras de consentimento e retenção. O evento DOM `lda:analytics` é o contrato preparado; o adapter deve ser implementado somente com a configuração real, escopo de CSP e política de privacidade revisados. Evitar URLs completas, identificadores, mensagens, dados de pacientes e cliques financeiros como conversão. Validar o recebimento real somente com ambiente de teste e DebugView ou ferramenta equivalente. Manter publicidade e remarketing desativados.
4. Core Web Vitals: executar Lighthouse em desktop/mobile e comparar com a versão anterior em condições equivalentes. Métricas de campo exigem Search Console/CrUX; teste local não confirma ganho de desempenho.

## Validação
`npm run qa` integra os testes estáticos e de regressão. `npm run audit:security` verifica dependências. `npm run serve`, `npm run test:browser` e `npm run a11y` são os gates de navegador. Não confundir teste criado com teste executado: caso Chromium ou CI indisponíveis, registrar como pendente. Após publicação autorizada, `CHECK_WORKERS_ALIAS=1 npm run qa:live -- https://laboratoriodentalaraujo.com.br`.
