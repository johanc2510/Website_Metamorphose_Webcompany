/** Etapas de trabalho, usadas na página inicial e na página de metodologia. */
export const etapas = [
  {
    title: 'Descoberta',
    short: 'Entender o problema, o contexto e o que significa ter sucesso.',
    detail:
      'Conversamos com quem conhece o negócio e, quando faz sentido, com quem vai usar a solução. Levantamos objetivos, restrições, processos atuais e o que já existe.',
    output: ['Objetivos e indicadores de sucesso', 'Mapa do problema e dos usuários', 'Requisitos iniciais'],
  },
  {
    title: 'Planejamento',
    short: 'Definir escopo, prioridades, tecnologia e etapas de entrega.',
    detail:
      'Transformamos o que aprendemos numa proposta concreta: o que será feito primeiro, o que fica para depois, que tecnologias fazem sentido e quanto tempo cada etapa leva.',
    output: ['Escopo priorizado', 'Arquitetura e escolhas técnicas', 'Cronograma e orçamento'],
  },
  {
    title: 'Design',
    short: 'Organizar a informação e desenhar a experiência antes de construir.',
    detail:
      'Estruturamos jornadas e telas, primeiro em baixa fidelidade e depois com o acabamento visual. Validamos protótipos com você antes de passar ao desenvolvimento.',
    output: ['Arquitetura da informação', 'Protótipos navegáveis', 'Interface final e componentes'],
  },
  {
    title: 'Desenvolvimento',
    short: 'Construir em ciclos curtos, com entregas visíveis.',
    detail:
      'Desenvolvemos por etapas, com versões que você pode ver e testar ao longo do caminho. Código organizado, versionado e documentado, pensado para ser mantido.',
    output: ['Versões de teste frequentes', 'Código versionado', 'Integrações e automações'],
  },
  {
    title: 'Validação',
    short: 'Testar com uso real: funcionamento, desempenho e acessibilidade.',
    detail:
      'Testamos em diferentes dispositivos e navegadores, verificamos desempenho, segurança e acessibilidade e ajustamos com base no seu retorno e no de usuários reais.',
    output: ['Testes funcionais e de dispositivos', 'Revisão de desempenho e SEO', 'Ajustes finais'],
  },
  {
    title: 'Entrega e evolução',
    short: 'Publicar, acompanhar e continuar melhorando.',
    detail:
      'Publicamos, configuramos métricas e entregamos tudo o que é preciso para você ter autonomia. Depois, acompanhamos os resultados e planejamos as próximas evoluções.',
    output: ['Publicação e configuração', 'Treinamento e documentação', 'Plano de evolução'],
  },
] as const;

export const principios = [
  {
    title: 'Pensamento estratégico',
    text: 'Antes de desenvolver, entendemos o problema, o contexto e os objetivos. A pergunta certa economiza mais do que qualquer linha de código.',
  },
  {
    title: 'Soluções personalizadas',
    text: 'Cada negócio tem necessidades próprias. A tecnologia deve se adaptar ao problema, e não obrigar você a se adaptar a uma solução genérica.',
  },
  {
    title: 'Capacidade técnica',
    text: 'Criatividade precisa de base sólida: arquitetura, integração, segurança e atenção aos detalhes que ninguém vê, mas todos sentem.',
  },
  {
    title: 'Experiência do usuário',
    text: 'Uma solução não está completa se funciona, mas é difícil de entender ou usar. Projetamos para as pessoas que vão usar o resultado todos os dias.',
  },
  {
    title: 'Evolução contínua',
    text: 'Construímos pensando no presente e no que vem a seguir: crescimento, manutenção, novas integrações e novas ideias.',
  },
] as const;
