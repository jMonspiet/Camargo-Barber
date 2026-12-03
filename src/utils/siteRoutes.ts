export type SiteRoute = '/' | '/privacidade' | '/termos';

export const SITE_ROUTES = {
  home: '/',
  privacy: '/privacidade',
  terms: '/termos',
} as const;

export function resolveSiteRoute(pathname: string): SiteRoute {
  const normalized = pathname.trim().replace(/\/+$/, '') || '/';
  if (normalized === SITE_ROUTES.privacy) {
    return SITE_ROUTES.privacy;
  }
  if (normalized === SITE_ROUTES.terms) {
    return SITE_ROUTES.terms;
  }
  return SITE_ROUTES.home;
}

export function getRouteDocumentTitle(route: SiteRoute): string {
  switch (route) {
    case SITE_ROUTES.privacy:
      return 'Política de Privacidade — Studio 7 Barber';
    case SITE_ROUTES.terms:
      return 'Termos de Uso — Studio 7 Barber';
    default:
      return 'Studio 7 Barber — Dom Pedrito, RS | Felipe Camargo';
  }
}

export function formatCopyrightNotice(year: number = new Date().getFullYear()): string {
  return `© ${year} Studio 7 Barber. Todos os direitos reservados.`;
}

export interface LegalSectionItem {
  readonly id: string;
  readonly heading: string;
  readonly paragraphs: readonly string[];
}

export interface LegalDocumentDefinition {
  readonly route: Exclude<SiteRoute, '/'>;
  readonly eyebrow: string;
  readonly title: string;
  readonly subtitle: string;
  readonly sections: readonly LegalSectionItem[];
}

export const PRIVACY_POLICY_DOCUMENT: LegalDocumentDefinition = {
  route: SITE_ROUTES.privacy,
  eyebrow: 'INFORMAÇÕES LEGAIS',
  title: 'Política de Privacidade',
  subtitle:
    'Transparência sobre como suas informações são tratadas ao navegar neste site e ao utilizar nossos canais externos de contato e agendamento, em conformidade com a Lei Geral de Proteção de Dados Pessoais (LGPD — Lei nº 13.709/2018).',
  sections: [
    {
      id: 'sobre-o-site',
      heading: '1. Caráter informativo do site',
      paragraphs: [
        'Este site institucional apresenta os serviços, a estimativa de duração e valores, a formação profissional e as instruções de localização do Studio 7 Barber em Dom Pedrito — RS.',
        'A navegação pelas páginas de apresentação ocorre sem necessidade de cadastro interno e sem utilização de formulários próprios de coleta de dados no site.',
      ],
    },
    {
      id: 'dados-fornecidos',
      heading: '2. Dados que podem ser fornecidos pelo visitante',
      paragraphs: [
        'Quando o visitante opta por entrar em contato ou solicitar um horário, o site direciona para os canais externos oficiais do Studio 7 Barber, como a plataforma de agendamento e o perfil oficial no Instagram.',
        'Nesses canais, o visitante pode informar dados necessários para viabilizar o atendimento, tais como nome, informações de contato e preferência de serviço e horário.',
      ],
    },
    {
      id: 'finalidade-uso',
      heading: '3. Finalidade do uso das informações',
      paragraphs: [
        'As informações fornecidas voluntariamente pelo visitante nos canais de atendimento são utilizadas exclusivamente para responder a dúvidas, confirmar horários, organizar a agenda de atendimentos e prestar os serviços solicitados no Studio 7 Barber.',
      ],
    },
    {
      id: 'plataforma-externa',
      heading: '4. Plataforma externa de agendamento e serviços terceiros',
      paragraphs: [
        'O agendamento online é realizado integralmente por meio de plataforma externa independente (InBarber), assim como as interações pelo Instagram e a visualização de rotas pelo Google Maps.',
        'O tratamento, armazenamento e eventual compartilhamento de dados realizados dentro dessas plataformas externas estão sujeitos às políticas de privacidade e condições próprias de cada provedor terceiro.',
      ],
    },
    {
      id: 'direitos-lgpd',
      heading: '5. Direitos do titular (LGPD — Lei nº 13.709/2018)',
      paragraphs: [
        'Em observância aos princípios e direitos previstos na Lei nº 13.709/2018 (LGPD), o visitante pode solicitar, a qualquer momento, informações sobre o tratamento de seus dados pessoais vinculados ao atendimento, bem como requerer acesso, correção, atualização ou eliminação de informações fornecidas ao Studio 7 Barber.',
        'Para exercer seus direitos ou esclarecer dúvidas sobre esta política, o titular pode entrar em contato pelos canais oficiais disponibilizados no site ou presencialmente no estúdio localizado na Marechal Deodoro, 673, Dom Pedrito — RS.',
      ],
    },
  ],
};

export const TERMS_OF_USE_DOCUMENT: LegalDocumentDefinition = {
  route: SITE_ROUTES.terms,
  eyebrow: 'CONDIÇÕES DE USO',
  title: 'Termos de Uso',
  subtitle:
    'Condições gerais aplicáveis ao acesso e à navegação no site institucional do Studio 7 Barber.',
  sections: [
    {
      id: 'finalidade-informativa',
      heading: '1. Finalidade informativa',
      paragraphs: [
        'Este site tem finalidade exclusivamente informativa e institucional, apresentando os procedimentos realizados pelo Studio 7 Barber, valores de referência, durações médias estimadas, registros de formação e orientações de acesso ao estúdio em Dom Pedrito — RS.',
      ],
    },
    {
      id: 'uso-adequado',
      heading: '2. Uso adequado do site e dos conteúdos',
      paragraphs: [
        'O visitante compromete-se a utilizar este site de maneira lícita, ética e compatível com sua finalidade informativa, abstendo-se de tentar comprometer seu funcionamento, disponibilidade ou integridade.',
      ],
    },
    {
      id: 'propriedade-intelectual',
      heading: '3. Propriedade intelectual',
      paragraphs: [
        'Os textos, fotografias, vídeos, marca nominativa, logotipo, identidade visual, layout e demais materiais publicados neste site pertencem ao Studio 7 Barber ou são exibidos mediante autorização, sendo protegidos pela legislação aplicável.',
        'Não é permitida a reprodução, cópia, distribuição ou utilização comercial de quaisquer elementos deste site sem autorização prévia.',
      ],
    },
    {
      id: 'servicos-precos',
      heading: '4. Atualização de preços, serviços e disponibilidade',
      paragraphs: [
        'Os preços, descrições de procedimentos e tempos estimados apresentados neste site servem como referência informativa e podem ser atualizados ou ajustados a qualquer momento sem aviso prévio.',
        'A disponibilidade real de dias e horários e a confirmação do atendimento são verificadas diretamente na plataforma externa de agendamento.',
      ],
    },
    {
      id: 'links-externos',
      heading: '5. Direcionamento para serviços externos',
      paragraphs: [
        'O site contém links para ambientes externos, como plataforma de agendamento, rede social e serviço de rotas. O acesso a esses ambientes ocorre sob responsabilidade do visitante e segue os termos próprios das respectivas plataformas.',
      ],
    },
  ],
};
