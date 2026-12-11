export const STUDIO_ASSETS = {
  logo: '/assets/studio7-logo-transparent.png',
  portraitTransparent:
    '/assets/aistudio/Retrato_Jovem_com__culos_e_Casaco_Preto_f92e1f93.png',
  serviceCarePhoto:
    '/assets/aistudio/Barbearia__barba_e_toalha_relaxante_3a01b105.png',
  servicePrecisionPhoto:
    '/assets/aistudio/Corte_Moderno_no_Barbeiro_3a37ead4.png',
  locationVideo: '/assets/aistudio/snapinsta-1796144267493_da2ce888.mp4',
  locationPoster: '/assets/aistudio/studio7_location_poster.jpg',
} as const;

/**
 * Versões leves (WebP) das fotos, geradas a partir dos originais acima.
 * O navegador escolhe a largura certa pela tela (srcset + sizes), em vez de
 * baixar e decodificar PNGs de 1,5–2,5 MB.
 */
export interface ResponsiveImage {
  src: string;
  srcSet: string;
}

function optimizedImage(name: string, widths: readonly number[]): ResponsiveImage {
  const url = (w: number) => `/assets/optimized/${name}-${w}.webp`;
  return {
    src: url(widths[widths.length - 1]),
    srcSet: widths.map((w) => `${url(w)} ${w}w`).join(', '),
  };
}

export const STUDIO_IMAGES = {
  logo: optimizedImage('logo', [320, 640]),
  portrait: optimizedImage('portrait', [560, 840, 1122]),
  serviceCare: optimizedImage('service-care', [480, 960]),
  servicePrecision: optimizedImage('service-precision', [480, 960]),
} as const;

/** Largura exibida de cada imagem (atributo sizes), igual em todos os lugares que a usam. */
export const STUDIO_IMAGE_SIZES = {
  logo: '320px',
  portrait: '(min-width: 1024px) 74vh, (min-width: 640px) 480px, min(450px, 102vw)',
  servicePhoto: '(min-width: 1280px) 485px, (min-width: 1024px) 440px, min(430px, 100vw)',
} as const;

export const STUDIO_LINKS = {
  booking: 'https://chat.inbarberapp.com/Studio7barber',
  instagram: 'https://www.instagram.com/_studio7barber/',
  directions:
    'https://www.google.com/maps/dir/?api=1&destination=Marechal%20Deodoro%2C%20673%2C%20Dom%20Pedrito%2C%20RS%2C%2096450-000%2C%20Brasil',
} as const;

export const STUDIO_COPY = {
  brandName: 'Studio 7 Barber',
  personName: 'Felipe Camargo',
  location: 'Dom Pedrito, RS',
  booking: {
    label: 'Agendamento',
    headlineLead: 'Seu próximo corte',
    headlineAccent: 'começa aqui.',
    description: 'Escolha seu horário e venha conhecer o Studio 7.',
    cta: 'Agendar horário',
  },
  instagram: {
    label: 'Instagram',
    headlineLead: 'O trabalho',
    headlineAccent: 'fala por si.',
    description:
      'Acompanhe os cortes, os resultados e os bastidores do Studio 7.',
    cta: 'Acompanhar no Instagram',
  },
  mobileHero: {
    eyebrow: 'BARBEARIA PROFISSIONAL',
    headlineLead: 'Corte, estilo',
    headlineConnector: 'e',
    headlineAccent: 'identidade.',
    description:
      'Mais do que um corte, uma experiência feita para o seu estilo.',
    primaryCta: 'Agendar horário',
    secondaryCta: 'Conheça meu trabalho',
    directionsCta: 'Como chegar',
  },
  serviceCare: {
    label: 'CUIDADO E ATENÇÃO',
    headlineLead: 'O cuidado está',
    headlineAccent: 'nos detalhes.',
    description:
      'Cada atendimento merece atenção, cuidado e dedicação. Da preparação ao acabamento, cada detalhe faz parte da experiência Studio 7.',
    photoAlt:
      'Cliente recebendo atendimento de barba com toalha sobre os olhos no Studio 7 Barber',
  },
  servicePrecision: {
    label: 'PRECISÃO NO ACABAMENTO',
    headlineLead: 'O resultado aparece em',
    headlineAccent: 'cada ângulo.',
    description:
      'Um bom corte não termina na primeira impressão. O acabamento e a harmonia do conjunto também fazem parte do resultado.',
    photoAlt:
      'Acabamento lateral e traseiro de corte masculino realizado no Studio 7 Barber',
  },
  certificates: {
    label: 'FORMAÇÃO E CERTIFICADOS',
    headlineLead: 'Aperfeiçoamento em',
    headlineAccent: 'cada etapa.',
    description:
      'Cursos, workshops e eventos especializados que sustentam a técnica e o padrão do Studio\u00A07.',
  },
  locationSection: {
    label: 'LOCALIZAÇÃO',
    headlineLead: 'Seu próximo corte está mais perto',
    headlineAccent: 'do que parece.',
    description:
      'O Studio 7 fica em um espaço reservado, no fundo de um pátio, com acesso pela Marechal Deodoro. Preparamos um vídeo para mostrar o caminho e facilitar sua chegada.',
    addressLine1: 'Marechal Deodoro, 673',
    addressLine2: 'Dom Pedrito — RS',
    postalCode: 'CEP 96450-000',
    cta: 'Abrir rota',
    videoAriaLabel:
      'Vídeo mostrando o percurso da rua Marechal Deodoro até a entrada do Studio 7 Barber no fundo do pátio',
  },
  portraitAlt:
    'Felipe Camargo, barbeiro fundador do Studio 7 Barber em Dom Pedrito, RS',
  logoAlt: 'Logotipo oficial Studio 7 Barber',
} as const;

export interface CertificateRecord {
  id: string;
  src: string;
  image: ResponsiveImage;
  title: string;
  date: string;
  alt: string;
  width: number;
  height: number;
}

export const STUDIO_CERTIFICATES: readonly CertificateRecord[] = [
  {
    id: 'barbeiro-profissional-2023',
    image: optimizedImage('cert-barbeiro-profissional', [400, 800]),
    src: '/assets/aistudio/Certificado_de_Barbeiro_Profissional_37cfb3bf.png',
    title: 'Curso Barbeiro Profissional',
    date: '20 de maio de 2023',
    alt: 'Felipe Camargo com certificado do curso Barbeiro Profissional',
    width: 1093,
    height: 1439,
  },
  {
    id: 'stop-barber-2024',
    image: optimizedImage('cert-stop-barber', [400, 800]),
    src: '/assets/aistudio/Crach__Stop_Barber_2024_na_rua_9353d968.png',
    title: 'Stop Barber 2024',
    date: '11 de novembro de 2024',
    alt: 'Credencial oficial do evento Stop Barber 2024',
    width: 1095,
    height: 1437,
  },
  {
    id: 'workshop-vintage-cut',
    image: optimizedImage('cert-vintage-cut', [400, 800]),
    src: '/assets/aistudio/Workshop_de_Corte_Vintage_f2d187e3.png',
    title: 'Workshop Vintage Cut',
    date: 'A Arte da Barbearia Clássica · 2024',
    alt: 'Felipe Camargo realizando corte clássico no Workshop Vintage Cut',
    width: 1054,
    height: 1492,
  },
  {
    id: 'workshop-barbeiro-16h',
    image: optimizedImage('cert-workshop-16h', [400, 800]),
    src: '/assets/aistudio/Celebra__o_de_Certificado_de_Barbeiro_79db06fa.png',
    title: 'Workshop de Barbeiro Profissional',
    date: 'Carga horária 16h · 2024',
    alt: 'Felipe Camargo celebrando certificado do Workshop de Barbeiro Profissional',
    width: 1096,
    height: 1436,
  },
  {
    id: 'bardo-barbearia-profissional',
    image: optimizedImage('cert-bardo', [400, 800]),
    src: '/assets/aistudio/Certificado_na_Barbearia_Cl_ssica_aa054b79.png',
    title: 'Barbearia Profissional — Bardô',
    date: 'Certificado de Conclusão · 2025',
    alt: 'Felipe Camargo com certificado de conclusão na Bardô Barbearia',
    width: 1123,
    height: 1400,
  },
] as const;

export const EXTERNAL_LINK_ATTRS = {
  target: '_blank',
  rel: 'noopener noreferrer',
} as const;
