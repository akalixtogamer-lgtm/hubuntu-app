import { computed, effect, Injectable, signal } from '@angular/core';
import {
  BusinessSubmission,
  CATEGORY_META,
  CategoryId,
  COMMUNITY_EVENTS,
  computeWalkingRoute,
  DEFAULT_USER_COORDS,
  DEFAULT_USER_POINT,
  DISCOVERY_STORIES,
  FILTER_META,
  FilterId,
  filterPlaces,
  GeoCoords,
  PEQUENA_AFRICA_TIMELINE,
  PLACES,
  Place,
  RECENT_SEARCHES,
  SOCIAL_PROJECTS,
  TOURS,
  WalkingRoute,
  WalkingTour,
} from '../data/hubuntu.data';

export type Stage = 'splash' | 'welcome' | 'permission' | 'app';
export type TabId = 'mapa' | 'descobrir' | 'comunidade';
export type OverlayPanel = 'none' | 'perfil' | 'menu' | 'colaborar' | 'auth';

@Injectable({ providedIn: 'root' })
export class HubuntuStore {
  readonly places = PLACES;
  readonly tours = TOURS;
  readonly categoryMeta = CATEGORY_META;
  readonly filterMeta = FILTER_META;
  readonly categories: CategoryId[] = [
    'gastronomia',
    'cultura_memoria',
    'comercio',
    'projetos_sociais',
  ];
  readonly filters: FilterId[] = ['aberto_agora', 'distancia', 'acessivel'];
  readonly recentSearches = RECENT_SEARCHES;
  readonly events = COMMUNITY_EVENTS;
  readonly socialProjects = SOCIAL_PROJECTS;
  readonly stories = DISCOVERY_STORIES;
  readonly timeline = PEQUENA_AFRICA_TIMELINE;
  readonly userPoint = DEFAULT_USER_POINT;
  userCoords = signal<GeoCoords>(DEFAULT_USER_COORDS);
  geoStatus = signal<'default' | 'located' | 'denied'>('default');

  // Fluxo & Aparência
  stage = signal<Stage>('splash');
  tab = signal<TabId>('mapa');
  overlay = signal<OverlayPanel>('none');
  isDark = signal(false);
  reduceTransparency = signal(false);
  isOffline = signal(false);
  forceMobilePreview = signal(false);

  // Mapa & Busca
  mapMode = signal<'3d' | '2d'>('3d');
  viewMode = signal<'map' | 'list'>('map');
  isSearchOpen = signal(false);
  query = signal('');
  selectedCategory = signal<CategoryId | null>(null);
  activeFilters = signal<FilterId[]>([]);
  selectedPlaceId = signal<string | null>(null);
  sheetExpanded = signal(false);
  nearbyOpen = signal(false);
  activeRoute = signal<WalkingRoute | null>(null);
  recenterNonce = signal(0);

  // Roteiros & Comunidade
  activeTour = signal<WalkingTour | null>(null);
  startedTours = signal<string[]>([]);
  tourProgress = signal<Record<string, number>>({});
  eventFilter = signal<'Todos' | 'Hoje' | 'Fim de semana'>('Todos');
  colaborarKind = signal<'negocio' | 'lugar' | 'correcao'>('negocio');
  colaborarPlaceName = signal('');
  notice = signal<string | null>(null);

  // Usuário
  savedIds = signal<string[]>(['pedra-do-sal']);
  wantIds = signal<string[]>(['casa-omolokum', 'muhcab']);
  visitedIds = signal<string[]>(['cais-do-valongo']);
  contactsGenerated = signal(0);
  submissions = signal<BusinessSubmission[]>([
    {
      id: 'sub-1',
      kind: 'negocio',
      name: 'Casa Omolokum',
      category: 'gastronomia',
      address: 'Rua Argemiro Bulcão, 35 — Saúde',
      contact: '@casaomolokum',
      notes: 'Restaurante de axé e livraria afrocentrada',
      status: 'Publicado',
    },
  ]);

  // Computeds
  filteredPlaces = computed(() =>
    filterPlaces(this.places, this.selectedCategory(), this.activeFilters(), this.query())
  );

  matchedIdSet = computed(() => new Set(this.filteredPlaces().map((p) => p.id)));

  selectedPlace = computed<Place | null>(
    () => this.places.find((p) => p.id === this.selectedPlaceId()) ?? null
  );

  hasFilters = computed(() =>
    Boolean(this.selectedCategory() || this.activeFilters().length > 0 || this.query().trim())
  );

  visibleEvents = computed(() => {
    const f = this.eventFilter();
    return f === 'Todos' ? this.events : this.events.filter((e) => e.when === f);
  });

  businessCount = computed(
    () => this.submissions().filter((s) => s.kind === 'negocio').length
  );

  savedPlacesList = computed(() =>
    this.places.filter(
      (p) => this.savedIds().includes(p.id) || this.wantIds().includes(p.id)
    )
  );

  visitedPlacesList = computed(() =>
    this.places.filter((p) => this.visitedIds().includes(p.id))
  );

  glassRegular = computed(() =>
    this.reduceTransparency() ? 'glass-reduced' : 'glass-regular'
  );

  glassClear = computed(() =>
    this.reduceTransparency() ? 'glass-reduced' : 'glass-clear'
  );

  constructor() {
    effect(() => {
      document.documentElement.classList.toggle('dark', this.isDark());
    });
  }

  toggleCategory(cat: CategoryId) {
    this.selectedCategory.set(this.selectedCategory() === cat ? null : cat);
  }

  toggleFilter(f: FilterId) {
    const cur = this.activeFilters();
    this.activeFilters.set(cur.includes(f) ? cur.filter((x) => x !== f) : [...cur, f]);
  }

  clearAllFilters() {
    this.query.set('');
    this.selectedCategory.set(null);
    this.activeFilters.set([]);
    this.selectedPlaceId.set(null);
    this.activeRoute.set(null);
  }

  selectPlace(id: string, expand = false) {
    if (!this.matchedIdSet().has(id)) {
      this.selectedCategory.set(null);
      this.activeFilters.set([]);
      this.query.set('');
    }
    this.tab.set('mapa');
    this.viewMode.set('map');
    this.isSearchOpen.set(false);
    this.overlay.set('none');
    this.activeRoute.set(null);
    this.selectedPlaceId.set(id);
    this.sheetExpanded.set(expand);
    this.notice.set(null);
  }

  startRouteTo(placeId: string) {
    const target = this.places.find((p) => p.id === placeId);
    if (!target) return;
    this.selectedPlaceId.set(placeId);
    this.sheetExpanded.set(false);
    this.activeRoute.set(
      computeWalkingRoute(this.userPoint, target.mapPos, this.userCoords(), target.coords)
    );
  }

  requestGeolocation() {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      this.geoStatus.set('denied');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        // Se o usuário estiver na região do Rio, usa a posição real; senão mantém na Pequena África para a demonstração continuar útil
        const nearRio =
          latitude > -23.15 && latitude < -22.70 && longitude > -43.55 && longitude < -43.05;
        if (nearRio) {
          this.userCoords.set({ lng: longitude, lat: latitude });
        }
        this.geoStatus.set('located');
        this.recenterNonce.update((n) => n + 1);
      },
      () => {
        this.geoStatus.set('denied');
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  }

  recenterMap() {
    this.selectedPlaceId.set(null);
    this.activeRoute.set(null);
    this.recenterNonce.update((n) => n + 1);
  }

  toggleSaved(placeId: string) {
    const cur = this.savedIds();
    this.savedIds.set(
      cur.includes(placeId) ? cur.filter((x) => x !== placeId) : [...cur, placeId]
    );
  }

  toggleWant(placeId: string) {
    const cur = this.wantIds();
    this.wantIds.set(
      cur.includes(placeId) ? cur.filter((x) => x !== placeId) : [...cur, placeId]
    );
  }

  openContact(place: Place) {
    this.contactsGenerated.update((n) => n + 1);
    if (place.whatsapp) {
      window.open(`https://wa.me/${place.whatsapp}`, '_blank', 'noopener');
      this.notice.set('Abrindo WhatsApp...');
    } else if (place.instagram) {
      window.open(
        `https://instagram.com/${place.instagram.replace('@', '')}`,
        '_blank',
        'noopener'
      );
      this.notice.set(`Abrindo Instagram ${place.instagram}...`);
    } else if (place.phone) {
      window.open(`tel:${place.phone}`, '_blank');
      this.notice.set(`Ligando para ${place.phone}...`);
    } else {
      this.notice.set(`Endereço: ${place.address}`);
    }
  }

  sharePlace(place: Place) {
    const text = `Conheça ${place.name} na Pequena África pelo hubuntu! (${place.address})`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
      this.notice.set('Endereço copiado para compartilhar!');
    } else {
      this.notice.set(text);
    }
  }

  isTourStarted(tourId: string): boolean {
    return this.startedTours().includes(tourId);
  }

  getTourCompletedCount(tourId: string): number {
    return this.tourProgress()[tourId] ?? 0;
  }

  startTour(tour: WalkingTour) {
    if (!this.startedTours().includes(tour.id)) {
      this.startedTours.set([...this.startedTours(), tour.id]);
    }
    if (this.getTourCompletedCount(tour.id) >= tour.stops.length) {
      this.tourProgress.set({ ...this.tourProgress(), [tour.id]: 0 });
    }
    const first = tour.stops[0];
    if (first) {
      this.selectedPlaceId.set(first.placeId);
      this.activeRoute.set(null);
    }
  }

  advanceTour(tour: WalkingTour) {
    const cur = this.getTourCompletedCount(tour.id);
    const stop = tour.stops[cur];
    if (stop && !this.visitedIds().includes(stop.placeId)) {
      this.visitedIds.set([...this.visitedIds(), stop.placeId]);
    }
    const next = cur + 1;
    this.tourProgress.set({ ...this.tourProgress(), [tour.id]: next });
    if (tour.stops[next]) {
      this.selectedPlaceId.set(tour.stops[next].placeId);
    }
  }

  openColaborar(kind: 'negocio' | 'lugar' | 'correcao', placeName = '') {
    this.colaborarKind.set(kind);
    this.colaborarPlaceName.set(placeName);
    this.overlay.set('colaborar');
  }

  addSubmission(input: Omit<BusinessSubmission, 'id' | 'status'>) {
    this.submissions.set([
      { ...input, id: `sub-${Date.now()}`, status: 'Em análise' },
      ...this.submissions(),
    ]);
  }

  coverBg(seed: number): string {
    const colors = ['#B57C43', '#873C45', '#286A73', '#617141'];
    return colors[Math.abs(seed - 1) % colors.length];
  }

  coverCircle(seed: number): string {
    const colors = ['#D2491F', '#E75C2B', '#D2491F', '#A57519'];
    return colors[Math.abs(seed - 1) % colors.length];
  }
}
