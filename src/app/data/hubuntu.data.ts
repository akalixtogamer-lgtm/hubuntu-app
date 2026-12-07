export type CategoryId =
  | 'gastronomia'
  | 'cultura_memoria'
  | 'comercio'
  | 'projetos_sociais';

export type FilterId = 'aberto_agora' | 'distancia' | 'acessivel';

export interface MapPoint {
  x: number;
  y: number;
}

export interface GeoCoords {
  lng: number;
  lat: number;
}

export interface Place {
  id: string;
  name: string;
  category: CategoryId;
  shortDescription: string;
  history: string;
  offerings: string[];
  schedule: string;
  address: string;
  instagram?: string;
  phone?: string;
  whatsapp?: string;
  isOpenNow: boolean;
  isAccessible: boolean;
  rating: number;
  reviewCount: number;
  distanceMeters: number;
  mapPos: MapPoint;
  coords: GeoCoords;
  featuredLabel?: boolean;
  artworkSeed: number;
  galleryCount: number;
}

export interface WalkingRoute {
  origin: MapPoint;
  destination: MapPoint;
  polyline: MapPoint[];
  originCoords: GeoCoords;
  destinationCoords: GeoCoords;
  geoPolyline: [number, number][];
  distanceMeters: number;
  durationMinutes: number;
  etaLabel: string;
}

export interface TourStop {
  order: number;
  placeId: string;
  title: string;
  categoryLabel: string;
  minutesToNext: number | null;
  note: string;
}

export interface WalkingTour {
  id: string;
  title: string;
  subtitle: string;
  durationLabel: string;
  distanceLabel: string;
  difficulty: 'Leve' | 'Moderado';
  stops: TourStop[];
}

export interface BusinessSubmission {
  id: string;
  kind: 'negocio' | 'lugar' | 'correcao';
  name: string;
  category: CategoryId;
  address: string;
  contact: string;
  notes: string;
  status: 'Em análise' | 'Publicado';
}

export const CATEGORY_META: Record<
  CategoryId,
  { id: CategoryId; label: string; shortLabel: string; color: string }
> = {
  gastronomia: { id: 'gastronomia', label: 'Gastronomia', shortLabel: 'Gastronomia', color: '#A57519' },
  cultura_memoria: { id: 'cultura_memoria', label: 'Cultura e memória', shortLabel: 'Cultura', color: '#873C45' },
  comercio: { id: 'comercio', label: 'Comércio', shortLabel: 'Comércio', color: '#617141' },
  projetos_sociais: { id: 'projetos_sociais', label: 'Projetos sociais', shortLabel: 'Projetos', color: '#286A73' },
};

export const FILTER_META: Record<FilterId, { id: FilterId; label: string }> = {
  aberto_agora: { id: 'aberto_agora', label: 'Aberto agora' },
  distancia: { id: 'distancia', label: 'Distância' },
  acessivel: { id: 'acessivel', label: 'Acessível' },
};

export const DEFAULT_USER_POINT: MapPoint = { x: 0.62, y: 0.42 };
export const DEFAULT_USER_COORDS: GeoCoords = { lng: -43.1858, lat: -22.8973 };

export const RECENT_SEARCHES = ['Pedra do Sal', 'Cais do Valongo', 'Casa Omolokum'];

export const PLACES: Place[] = [
  {
    id: 'casa-omolokum',
    name: 'Casa Omolokum',
    category: 'gastronomia',
    shortDescription: 'Restaurante de axé, livraria afrocentrada e arte na Pedra do Sal.',
    history:
      'Restaurante de axé na Pedra do Sal, comandado pela chef Leila Leão. Comida de santo, livraria afrocentrada e arte no mesmo endereço — um ponto de encontro que celebra a ancestralidade baiana e carioca no coração da Pequena África.',
    offerings: ['Comida de santo', 'Acarajé', 'Livraria afrocentrada'],
    schedule: 'Sábado · horário a confirmar',
    address: 'Rua Argemiro Bulcão, 35 — Saúde',
    instagram: '@casaomolokum',
    isOpenNow: true,
    isAccessible: true,
    rating: 4.9,
    reviewCount: 142,
    distanceMeters: 160,
    mapPos: { x: 0.56, y: 0.62 },
    coords: { lng: -43.1856, lat: -22.8984 },
    featuredLabel: true,
    artworkSeed: 1,
    galleryCount: 6,
  },
  {
    id: 'pedra-do-sal',
    name: 'Pedra do Sal',
    category: 'cultura_memoria',
    shortDescription: 'Quilombo urbano e berço histórico do samba carioca.',
    history:
      'Monumento histórico e religioso tombado pelo INEPAC, a Pedra do Sal foi local de desembarque e convivência de africanos escravizados e libertos. Suas escadarias esculpidas na rocha abrigaram as rodas das tias baianas, onde nasceram os primeiros acordes do samba.',
    offerings: ['Patrimônio histórico', 'Rodas de samba', 'Visitação livre'],
    schedule: 'Aberto 24h · Rodas às segundas e sextas',
    address: 'Largo João da Baiana — Saúde',
    instagram: '@quilombopedradosal',
    isOpenNow: true,
    isAccessible: false,
    rating: 4.8,
    reviewCount: 618,
    distanceMeters: 90,
    mapPos: { x: 0.66, y: 0.49 },
    coords: { lng: -43.1853, lat: -22.8979 },
    featuredLabel: true,
    artworkSeed: 2,
    galleryCount: 8,
  },
  {
    id: 'cais-do-valongo',
    name: 'Cais do Valongo',
    category: 'cultura_memoria',
    shortDescription: 'Sítio arqueológico Patrimônio Mundial da UNESCO.',
    history:
      'Construído em 1811, o Cais do Valongo foi o principal porto de entrada de africanos escravizados nas Américas. Redescoberto em 2011 durante as obras portuárias, hoje é um memorial a céu aberto reconhecido pela UNESCO como Patrimônio Mundial da Humanidade.',
    offerings: ['Sítio arqueológico', 'Memorial UNESCO', 'Visitas mediadas'],
    schedule: 'Aberto diariamente · 08h às 19h',
    address: 'Av. Barão de Tefé — Saúde',
    isOpenNow: true,
    isAccessible: true,
    rating: 4.9,
    reviewCount: 510,
    distanceMeters: 280,
    mapPos: { x: 0.5, y: 0.27 },
    coords: { lng: -43.1874, lat: -22.8970 },
    featuredLabel: true,
    artworkSeed: 3,
    galleryCount: 8,
  },
  {
    id: 'largo-prainha',
    name: 'Largo de São Francisco da Prainha',
    category: 'cultura_memoria',
    shortDescription: 'Praça histórica com casarões, gastronomia e estátua de Mercedes Baptista.',
    history:
      'Cercado por sobrados do século XIX e pela Igreja de São Francisco da Prainha, o largo guarda a estátua de Mercedes Baptista, pioneira da dança afro-brasileira, e conecta o circuito gastronômico e cultural da Zona Portuária.',
    offerings: ['Praça histórica', 'Monumento Mercedes Baptista', 'Feiras culturais'],
    schedule: 'Acesso livre todos os dias',
    address: 'Largo São Francisco da Prainha — Saúde',
    isOpenNow: true,
    isAccessible: true,
    rating: 4.7,
    reviewCount: 289,
    distanceMeters: 210,
    mapPos: { x: 0.72, y: 0.37 },
    coords: { lng: -43.1844, lat: -22.8973 },
    featuredLabel: true,
    artworkSeed: 4,
    galleryCount: 5,
  },
  {
    id: 'muhcab',
    name: 'MUHCAB',
    category: 'cultura_memoria',
    shortDescription: 'Museu da História e da Cultura Afro-Brasileira.',
    history:
      'Instalado no histórico prédio das Docas Dom Pedro II, o MUHCAB é um museu de território dedicado à preservação, pesquisa e difusão das memórias, artes e saberes afro-brasileiros na Pequena África.',
    offerings: ['Exposições permanentes', 'Oficinas culturais', 'Biblioteca'],
    schedule: 'Terça a domingo · 10h às 17h',
    address: 'Rua Pedro Ernesto, 80 — Gamboa',
    instagram: '@muhcab.rio',
    phone: '+552122634730',
    isOpenNow: true,
    isAccessible: true,
    rating: 4.8,
    reviewCount: 334,
    distanceMeters: 420,
    mapPos: { x: 0.25, y: 0.48 },
    coords: { lng: -43.1924, lat: -22.8965 },
    featuredLabel: true,
    artworkSeed: 5,
    galleryCount: 7,
  },
  {
    id: 'instituto-pretos-novos',
    name: 'Instituto Pretos Novos',
    category: 'cultura_memoria',
    shortDescription: 'Memorial, galeria de arte e centro de pesquisa arqueológica.',
    history:
      'Fundado no local do antigo Cemitério dos Pretos Novos (1769–1830), o IPN preserva o sítio arqueológico descoberto pela família Guimarães e promove educação patrimonial, roteiros guiados e exposições de artistas negros contemporâneos.',
    offerings: ['Sítio arqueológico', 'Galeria de arte', 'Roteiro guiado'],
    schedule: 'Terça a sábado · 10h às 17h',
    address: 'Rua Pedro Ernesto, 32 — Gamboa',
    instagram: '@institutopretosnovos',
    phone: '+552125167089',
    isOpenNow: true,
    isAccessible: true,
    rating: 4.9,
    reviewCount: 412,
    distanceMeters: 370,
    mapPos: { x: 0.34, y: 0.66 },
    coords: { lng: -43.1904, lat: -22.8966 },
    featuredLabel: true,
    artworkSeed: 6,
    galleryCount: 6,
  },
  {
    id: 'cafe-do-porto',
    name: 'Café do Porto',
    category: 'gastronomia',
    shortDescription: 'Cafés especiais, bolos de milho e quitutes artesanais na Saúde.',
    history:
      'Ponto acolhedor instalado em um sobrado restaurado da Saúde, o Café do Porto valoriza pequenos produtores e receitas de memória afetiva, servindo cafés especiais, cuscuz e bolos artesanais sob a sombra da ladeira.',
    offerings: ['Café especial', 'Cuscuz artesanal', 'Wi-Fi e tomada'],
    schedule: 'Terça a domingo · 09h às 19h',
    address: 'Rua Sacadura Cabral, 118 — Saúde',
    instagram: '@cafedoportorj',
    phone: '+5521998421100',
    whatsapp: '5521998421100',
    isOpenNow: true,
    isAccessible: true,
    rating: 4.5,
    reviewCount: 128,
    distanceMeters: 250,
    mapPos: { x: 0.61, y: 0.44 },
    coords: { lng: -43.1851, lat: -22.8966 },
    artworkSeed: 7,
    galleryCount: 8,
  },
  {
    id: 'bafo-da-prainha',
    name: 'Bafo da Prainha',
    category: 'gastronomia',
    shortDescription: 'Cozinha afetiva de rua, petiscos na brasa e música ao ar livre.',
    history:
      'Nascido nas mesas externas do Largo da Prainha, o Bafo mistura cozinha de brasa, temperos brasileiros e encontros musicais que transformam o fim de tarde da Zona Portuária em celebração comunitária.',
    offerings: ['Comida de brasa', 'Petiscos', 'Mesas na praça'],
    schedule: 'Quarta a domingo · 12h às 22h',
    address: 'Largo de São Francisco da Prainha, 15 — Saúde',
    instagram: '@bafodaprainha',
    isOpenNow: true,
    isAccessible: true,
    rating: 4.7,
    reviewCount: 274,
    distanceMeters: 230,
    mapPos: { x: 0.44, y: 0.54 },
    coords: { lng: -43.1842, lat: -22.8976 },
    artworkSeed: 8,
    galleryCount: 5,
  },
  {
    id: 'angu-do-gomes',
    name: 'Angu do Gomes',
    category: 'gastronomia',
    shortDescription: 'Clássico angu carioca com raízes populares da Zona Portuária.',
    history:
      'Receita que atravessa gerações desde as antigas carrocinhas do Centro, o Angu do Gomes preserva a tradição da culinária popular negra carioca em um casarão tombado no coração da Saúde.',
    offerings: ['Angu tradicional', 'Pratos executivos', 'Cerveja gelada'],
    schedule: 'Segunda a sexta · 11h às 16h',
    address: 'Rua Sacadura Cabral, 75 — Saúde',
    instagram: '@angudogomes',
    isOpenNow: false,
    isAccessible: true,
    rating: 4.6,
    reviewCount: 198,
    distanceMeters: 310,
    mapPos: { x: 0.4, y: 0.36 },
    coords: { lng: -43.1839, lat: -22.8969 },
    artworkSeed: 9,
    galleryCount: 4,
  },
  {
    id: 'atelie-da-praca',
    name: 'Ateliê da Praça',
    category: 'comercio',
    shortDescription: 'Moda autoral, turbantes, cerâmica e estampas afro-brasileiras.',
    history:
      'Espaço colaborativo que reúne designers, costureiras e ceramistas negros da Zona Portuária. Cada peça traz referências geométricas e simbologias da diáspora africana.',
    offerings: ['Moda autoral', 'Turbantes e acessórios', 'Cerâmica'],
    schedule: 'Quarta a sábado · 10h às 18h',
    address: 'Rua Sacadura Cabral, 152 — Saúde',
    instagram: '@ateliedapraca.pa',
    whatsapp: '5521987112233',
    isOpenNow: true,
    isAccessible: true,
    rating: 4.8,
    reviewCount: 93,
    distanceMeters: 290,
    mapPos: { x: 0.37, y: 0.55 },
    coords: { lng: -43.1862, lat: -22.8963 },
    artworkSeed: 12,
    galleryCount: 6,
  },
  {
    id: 'feira-de-saberes',
    name: 'Feira de Saberes Afro',
    category: 'comercio',
    shortDescription: 'Coletivo de livros independentes, cosméticos naturais e artesanato.',
    history:
      'Feira afroempreendedora que movimenta a economia criativa local aos fins de semana, conectando editoras negras, perfumaria botânica e artesãos independentes diretamente com moradores e visitantes.',
    offerings: ['Livros afrocentrados', 'Cosméticos naturais', 'Artesanato'],
    schedule: 'Sábados e domingos · 10h às 18h',
    address: 'Praça da Harmonia — Gamboa',
    instagram: '@feiradesaberesafro',
    isOpenNow: true,
    isAccessible: true,
    rating: 4.9,
    reviewCount: 156,
    distanceMeters: 440,
    mapPos: { x: 0.69, y: 0.7 },
    coords: { lng: -43.1932, lat: -22.8957 },
    artworkSeed: 13,
    galleryCount: 5,
  },
  {
    id: 'casa-tia-ciata',
    name: 'Casa da Tia Ciata',
    category: 'projetos_sociais',
    shortDescription: 'Centro cultural, memória do samba e oficinas comunitárias gratuitas.',
    history:
      'Mantida por descendentes de Hilária Batista de Almeida — a Tia Ciata —, a casa desenvolve oficinas de percussão, memória oral e formação de jovens, mantendo vivo o legado de acolhimento e resistência cultural.',
    offerings: ['Oficinas gratuitas', 'Acervo histórico', 'Samba e formação'],
    schedule: 'Terça a sábado · 10h às 17h',
    address: 'Rua Camerino, 5 — Saúde',
    instagram: '@casadatiaciata',
    phone: '+552122334455',
    isOpenNow: true,
    isAccessible: true,
    rating: 4.9,
    reviewCount: 245,
    distanceMeters: 340,
    mapPos: { x: 0.58, y: 0.34 },
    coords: { lng: -43.1878, lat: -22.8989 },
    artworkSeed: 14,
    galleryCount: 7,
  },
];

export const TOURS: WalkingTour[] = [
  {
    id: 'caminhos-de-memoria',
    title: 'Caminhos de memória',
    subtitle: 'Encontros, cultura e sabores pelo território.',
    durationLabel: '2h30',
    distanceLabel: '2,4 km',
    difficulty: 'Leve',
    stops: [
      { order: 1, placeId: 'largo-prainha', title: 'Largo de São Francisco da Prainha', categoryLabel: 'Cultura e memória', minutesToNext: 5, note: 'Ponto de encontro junto à estátua de Mercedes Baptista.' },
      { order: 2, placeId: 'pedra-do-sal', title: 'Pedra do Sal', categoryLabel: 'Cultura e memória', minutesToNext: 4, note: 'Escadaria histórica e berço das rodas de samba.' },
      { order: 3, placeId: 'casa-omolokum', title: 'Casa Omolokum', categoryLabel: 'Gastronomia', minutesToNext: 6, note: 'Pausa para acarajé, comida de santo e livraria afrocentrada.' },
      { order: 4, placeId: 'atelie-da-praca', title: 'Ateliê da Praça', categoryLabel: 'Comércio', minutesToNext: 5, note: 'Moda autoral, turbantes e cerâmica de criadores locais.' },
      { order: 5, placeId: 'casa-tia-ciata', title: 'Casa da Tia Ciata', categoryLabel: 'Projetos sociais', minutesToNext: 4, note: 'Acervo vivo e projetos comunitários do território.' },
      { order: 6, placeId: 'cais-do-valongo', title: 'Cais do Valongo', categoryLabel: 'Cultura e memória', minutesToNext: null, note: 'Encerramento no sítio arqueológico Patrimônio Mundial da UNESCO.' },
    ],
  },
  {
    id: 'sabores-da-pequena-africa',
    title: 'Sabores & Axé no Porto',
    subtitle: 'Roteiro afetivo pelos restaurantes, cafés e quitutes afro da região.',
    durationLabel: '1h45',
    distanceLabel: '1,3 km',
    difficulty: 'Leve',
    stops: [
      { order: 1, placeId: 'cafe-do-porto', title: 'Café do Porto', categoryLabel: 'Gastronomia', minutesToNext: 4, note: 'Comece com café especial e cuscuz artesanal.' },
      { order: 2, placeId: 'casa-omolokum', title: 'Casa Omolokum', categoryLabel: 'Gastronomia', minutesToNext: 5, note: 'Acarajé e comida de santo comandados pela chef Leila Leão.' },
      { order: 3, placeId: 'bafo-da-prainha', title: 'Bafo da Prainha', categoryLabel: 'Gastronomia', minutesToNext: null, note: 'Fim de tarde no Largo da Prainha com música e petiscos.' },
    ],
  },
];

export const COMMUNITY_EVENTS = [
  { id: 'ev-1', title: 'Roda de Samba na Pedra do Sal', when: 'Hoje' as const, dateLabel: 'Hoje · 18h30', placeId: 'pedra-do-sal', category: 'cultura_memoria' as CategoryId, description: 'Encontro tradicional aberto nas escadarias com samba de raiz e culinária de rua.' },
  { id: 'ev-2', title: 'Feira Afroempreendedora da Harmonia', when: 'Fim de semana' as const, dateLabel: 'Sábado · 10h às 18h', placeId: 'feira-de-saberes', category: 'comercio' as CategoryId, description: 'Mais de 30 expositores de moda autoral, livros independentes e cosméticos naturais.' },
  { id: 'ev-3', title: 'Oficina Aberta de Percussão e Memória', when: 'Fim de semana' as const, dateLabel: 'Domingo · 14h', placeId: 'casa-tia-ciata', category: 'projetos_sociais' as CategoryId, description: 'Vivência gratuita aberta para famílias e visitantes interessados na história do samba.' },
];

export const SOCIAL_PROJECTS = [
  { id: 'proj-1', name: 'Organização Cultural Remanescentes de Tia Ciata', summary: 'Oficinas gratuitas de música, dança e história afro-brasileira para jovens da Zona Portuária.', howToSupport: 'Visite o acervo, compartilhe as oficinas ou doe instrumentos musicais e livros.' },
  { id: 'proj-2', name: 'Projeto Educação Patrimonial IPN', summary: 'Recebe escolas públicas gratuitamente para aulas de campo sobre a diáspora africana no Rio.', howToSupport: 'Participe das visitas mediadas ou adquira publicações na loja do instituto.' },
];

export const DISCOVERY_STORIES = [
  { id: 'st-1', kind: 'materia' as const, tag: 'Matéria & Memória', title: 'As Tias Baianas e a invenção da Pequena África', body: 'Entre o final do século XIX e o início do século XX, mulheres negras vindas da Bahia transformaram sobrados da Saúde e da Gamboa em redes de proteção, fé, trabalho e celebração.', linkedPlaceId: 'casa-tia-ciata' },
  { id: 'st-2', kind: 'novidade' as const, tag: 'Novo no mapa', title: 'Casa Omolokum reúne cozinha de axé e livraria afrocentrada', body: 'Comandada pela chef Leila Leão, a Casa Omolokum integra gastronomia de axé, literatura e arte contemporânea a dois minutos da Pedra do Sal.', linkedPlaceId: 'casa-omolokum' },
];

export const PEQUENA_AFRICA_TIMELINE = [
  { year: '1769', title: 'Cemitério dos Pretos Novos', narrative: 'Estabelecido na Gamboa — hoje preservado pelo Instituto Pretos Novos.' },
  { year: '1811', title: 'Construção do Cais do Valongo', narrative: 'Maior porto de desembarque de africanos escravizados nas Américas.' },
  { year: '1890–1920', title: 'As Tias Baianas e o nascimento do Samba', narrative: 'Heitor dos Prazeres batiza a região de Pequena África; nascem as primeiras rodas de samba.' },
  { year: '2011–2017', title: 'Patrimônio Mundial da UNESCO', narrative: 'As pedras originais do Cais do Valongo são redescobertas e reconhecidas pela UNESCO.' },
  { year: 'Hoje', title: 'Território vivo de cultura e negócios afro', narrative: 'Restaurantes de axé, ateliês, feiras e museus conectados em um só mapa no hubuntu.' },
];

function norm(s: string) {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

export function filterPlaces(
  places: Place[],
  category: CategoryId | null,
  filters: FilterId[],
  query: string
): Place[] {
  const nq = norm(query);
  const list = places.filter((p) => {
    if (category && p.category !== category) return false;
    if (filters.includes('aberto_agora') && !p.isOpenNow) return false;
    if (filters.includes('acessivel') && !p.isAccessible) return false;
    if (nq && !norm([p.name, p.shortDescription, p.address, ...p.offerings].join(' ')).includes(nq)) {
      return false;
    }
    return true;
  });
  return filters.includes('distancia')
    ? [...list].sort((a, b) => a.distanceMeters - b.distanceMeters)
    : list;
}

function haversineMeters(a: GeoCoords, b: GeoCoords): number {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s)));
}

export function computeWalkingRoute(
  origin: MapPoint,
  destination: MapPoint,
  originCoords: GeoCoords = DEFAULT_USER_COORDS,
  destinationCoords: GeoCoords = { lng: -43.1853, lat: -22.8979 }
): WalkingRoute {
  const midX = Number(((origin.x + destination.x) / 2).toFixed(4));
  const polyline: MapPoint[] = [origin, { x: midX, y: origin.y }, { x: midX, y: destination.y }, destination];

  // Traçado urbano suave (L-shaped seguindo a malha viária da Saúde/Gamboa)
  const midLng = Number(((originCoords.lng + destinationCoords.lng) / 2).toFixed(6));
  const geoPolyline: [number, number][] = [
    [originCoords.lng, originCoords.lat],
    [midLng, originCoords.lat],
    [midLng, destinationCoords.lat],
    [destinationCoords.lng, destinationCoords.lat],
  ];

  const straightMeters = haversineMeters(originCoords, destinationCoords);
  const distanceMeters = Math.max(60, Math.round(straightMeters * 1.28));
  const durationMinutes = Math.max(1, Math.round(distanceMeters / 75));
  return {
    origin,
    destination,
    polyline,
    originCoords,
    destinationCoords,
    geoPolyline,
    distanceMeters,
    durationMinutes,
    etaLabel: `${durationMinutes} min a pé`,
  };
}
