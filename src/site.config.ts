/**
 * Dados institucionais centralizados. Altere aqui e todo o site é atualizado.
 */
export const site = {
  name: 'Metamorphose Webcompany',
  shortName: 'Metamorphose',
  url: 'https://metamorphose-webcompany.com.br',
  tagline: 'Vamos fazer a metamorfose digital no seu negócio.',
  description:
    'Empresa de tecnologia, desenvolvimento e criatividade. Criamos sites, sistemas, aplicações e estratégias digitais pensadas para resolver problemas reais de negócio.',
  foundingYear: 2023,
  locale: 'pt_BR',
  email: 'metamorphose.webcompany@gmail.com',
  phones: [
    { label: '+55 (54) 98113-2033', tel: '+5554981132033', whatsapp: 'https://wa.me/5554981132033' },
    { label: '+55 (54) 8423-0441', tel: '+555484230441', whatsapp: 'https://wa.me/555484230441' },
  ],
  /** Dados legais exibidos nas páginas de privacidade e termos (preencher quando disponíveis). */
  legal: {
    razaoSocial: '',
    cnpj: '',
    cidade: '',
  },
  social: {
    instagram: 'https://www.instagram.com/metamorphose_webcompany/',
  },
  /** Endpoint do formulário de contato (ver public/api/contato.php). */
  formEndpoint: '/api/contato.php',
  /**
   * Métricas respeitando a privacidade (sem cookies). Preencha para ativar,
   * por exemplo com Plausible ou Umami auto-hospedado. Vazio = desativado.
   */
  analytics: {
    provider: '' as '' | 'plausible' | 'umami',
    scriptSrc: '',
    siteId: '',
  },
} as const;

export const nav = [
  { href: '/sobre', label: 'Sobre' },
  { href: '/servicos', label: 'Serviços' },
  { href: '/projetos', label: 'Projetos' },
  { href: '/metodologia', label: 'Metodologia' },
  { href: '/conteudos', label: 'Conteúdos' },
] as const;
