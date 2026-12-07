import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  Component,
  effect,
  ElementRef,
  inject,
  input,
  NgZone,
  OnDestroy,
  signal,
  ViewChild,
} from '@angular/core';
import * as maplibregl from 'maplibre-gl';
import { HubuntuStore } from '../state/hubuntu.store';

/**
 * Estilo vetorial 3D exclusivo do hubuntu inspirado diretamente no diorama ilustrado da Pequena África:
 * - Telhados e sobrados históricos em terracota viva (#D96935 / #C7562A) e ocre (#E0965C)
 * - Torres modernas do Centro/Porto em pedra calcária e ardósia (#C9BEB0 / #9FA8AE)
 * - Baía de Guanabara azul-turquesa iluminada (#1285AE)
 * - Vegetação tropical vibrante nos morros e praças (#49A642 / #2F8232)
 * - Avenidas portuárias em ocre dourado (#F2D694) e ruas em pedra clara (#FAF4E8)
 * - Luz solar direcional quente com extrusão 3D real dos prédios (sem API key via OpenFreeMap)
 */
function createHubuntu3DStyle(isDark: boolean): maplibregl.StyleSpecification {
  return {
    version: 8,
    name: isDark ? 'hubuntu-3d-dark' : 'hubuntu-3d-light',
    glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
    light: isDark
      ? {
          anchor: 'map',
          color: '#FFD8B5',
          intensity: 0.38,
          position: [1.3, 215, 42],
        }
      : {
          anchor: 'map',
          color: '#FFF4DE',
          intensity: 0.5,
          position: [1.35, 210, 40],
        },
    sources: {
      openmaptiles: {
        type: 'vector',
        url: 'https://tiles.openfreemap.org/planet',
      },
    },
    layers: [
      // 1. Solo base quente (pedra-areia no claro / terra escura no noturno)
      {
        id: 'background',
        type: 'background',
        paint: {
          'background-color': isDark ? '#1E1815' : '#EFE6D5',
        },
      },

      // 2. Áreas verdes e morros (Morro da Conceição, Providência, Campo de Santana, Praça da Harmonia)
      {
        id: 'landcover-grass',
        type: 'fill',
        source: 'openmaptiles',
        'source-layer': 'landcover',
        filter: ['in', ['get', 'class'], ['literal', ['grass', 'park', 'farmland']]],
        paint: {
          'fill-color': isDark ? '#213D29' : '#52B047',
          'fill-opacity': isDark ? 0.85 : 0.9,
        },
      },
      {
        id: 'landcover-wood',
        type: 'fill',
        source: 'openmaptiles',
        'source-layer': 'landcover',
        filter: ['==', ['get', 'class'], 'wood'],
        paint: {
          'fill-color': isDark ? '#193221' : '#318934',
          'fill-opacity': 0.94,
        },
      },
      {
        id: 'parks',
        type: 'fill',
        source: 'openmaptiles',
        'source-layer': 'park',
        paint: {
          'fill-color': isDark ? '#23422B' : '#45A33E',
          'fill-opacity': 0.88,
        },
      },
      {
        id: 'landuse-green',
        type: 'fill',
        source: 'openmaptiles',
        'source-layer': 'landuse',
        filter: ['in', ['get', 'class'], ['literal', ['park', 'cemetery', 'grass', 'pitch', 'playground']]],
        paint: {
          'fill-color': isDark ? '#24412C' : '#4EA944',
          'fill-opacity': 0.85,
        },
      },
      {
        id: 'landuse-plaza',
        type: 'fill',
        source: 'openmaptiles',
        'source-layer': 'landuse',
        filter: ['in', ['get', 'class'], ['literal', ['commercial', 'retail', 'industrial', 'railway']]],
        paint: {
          'fill-color': isDark ? '#27201B' : '#E7DAC6',
          'fill-opacity': 0.65,
        },
      },

      // 3. Baía de Guanabara e canais (azul-turquesa vibrante igual ao mapa 3D ilustrado)
      {
        id: 'water',
        type: 'fill',
        source: 'openmaptiles',
        'source-layer': 'water',
        paint: {
          'fill-color': isDark ? '#0D3342' : '#1184AD',
        },
      },
      {
        id: 'water-shoreline',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'water',
        paint: {
          'line-color': isDark ? '#1C5B70' : '#4EC2E0',
          'line-width': 2.5,
          'line-opacity': 0.75,
        },
      },

      // 4. Trilhos / Ferrovia (Central do Brasil em ocre-ferrugem como no diorama)
      {
        id: 'railways',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        filter: ['==', ['get', 'class'], 'rail'],
        paint: {
          'line-color': isDark ? '#704C34' : '#B97848',
          'line-width': ['interpolate', ['linear'], ['zoom'], 12, 1, 16, 3],
          'line-opacity': 0.85,
        },
      },

      // 5. Ruas, calçadões e avenidas portuárias (pedra clara + avenidas em ocre ensolarado)
      {
        id: 'roads-casing',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        filter: ['in', ['get', 'class'], ['literal', ['minor', 'service', 'tertiary', 'secondary', 'primary', 'trunk', 'motorway']]],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': isDark ? '#14100D' : '#C8B8A2',
          'line-width': [
            'interpolate',
            ['exponential', 1.5],
            ['zoom'],
            12,
            1.5,
            15,
            5,
            18,
            16,
          ],
        },
      },
      {
        id: 'roads-pedestrian',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        filter: ['in', ['get', 'class'], ['literal', ['path', 'track']]],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': isDark ? '#3A3029' : '#DFD2BC',
          'line-width': ['interpolate', ['linear'], ['zoom'], 14, 1, 17, 3.5],
        },
      },
      {
        id: 'roads-minor',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        filter: ['in', ['get', 'class'], ['literal', ['minor', 'service', 'tertiary']]],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': isDark ? '#342B25' : '#FAF5EB',
          'line-width': [
            'interpolate',
            ['exponential', 1.5],
            ['zoom'],
            12,
            0.8,
            15,
            3.5,
            18,
            12,
          ],
        },
      },
      {
        id: 'roads-major',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        filter: ['in', ['get', 'class'], ['literal', ['secondary', 'primary', 'trunk', 'motorway']]],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': isDark ? '#544233' : '#F2D694',
          'line-width': [
            'interpolate',
            ['exponential', 1.5],
            ['zoom'],
            12,
            1.6,
            15,
            5.5,
            18,
            16,
          ],
        },
      },

      // 6. Base/sombra de chão dos edifícios (visível em todos os zooms, dá peso de maquete)
      {
        id: 'buildings-footprint',
        type: 'fill',
        source: 'openmaptiles',
        'source-layer': 'building',
        minzoom: 12,
        paint: {
          'fill-color': isDark ? '#3E2820' : '#D58457',
          'fill-outline-color': isDark ? '#18120F' : '#A64D26',
          'fill-opacity': ['interpolate', ['linear'], ['zoom'], 12, 0.55, 14, 0.85],
        },
      },

      // 7. EDIFÍCIOS 3D EXTRUDADOS COM PALETA TERRACOTA DA PEQUENA ÁFRICA
      {
        id: 'buildings-3d',
        type: 'fill-extrusion',
        source: 'openmaptiles',
        'source-layer': 'building',
        minzoom: 13.5,
        filter: ['!=', ['get', 'hide_3d'], true],
        paint: {
          'fill-extrusion-color': isDark
            ? [
                'interpolate',
                ['linear'],
                ['coalesce', ['get', 'render_height'], 8],
                0,
                '#7D3F2A',
                10,
                '#663524',
                18,
                '#574135',
                32,
                '#433B36',
                55,
                '#3C4248',
              ]
            : [
                'interpolate',
                ['linear'],
                ['coalesce', ['get', 'render_height'], 8],
                0,
                '#DA6B36', // Sobrados e casas da Pequena África: telha terracota viva
                9,
                '#C7562A', // Casarões coloniais: barro queimado
                16,
                '#E2985D', // Prédios médios / armazéns do Porto: ocre dourado
                26,
                '#D5C6B4', // Edifícios comerciais: pedra calcária quente
                45,
                '#9FA9B0', // Torres do Centro / Praça Mauá: concreto e vidro
              ],
          'fill-extrusion-height': [
            'interpolate',
            ['linear'],
            ['zoom'],
            13.5,
            0,
            14.2,
            ['coalesce', ['get', 'render_height'], 8],
          ],
          'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
          'fill-extrusion-opacity': 0.94,
          'fill-extrusion-vertical-gradient': true,
        },
      },

      // 8. Nomes de ruas (legibilidade editorial limpa sobre as vias)
      {
        id: 'road-labels',
        type: 'symbol',
        source: 'openmaptiles',
        'source-layer': 'transportation_name',
        minzoom: 14.5,
        layout: {
          'symbol-placement': 'line',
          'text-field': ['coalesce', ['get', 'name:pt'], ['get', 'name']],
          'text-font': ['Noto Sans Regular'],
          'text-size': ['interpolate', ['linear'], ['zoom'], 14.5, 10, 17, 12.5],
          'text-max-angle': 30,
        },
        paint: {
          'text-color': isDark ? '#E8DDD1' : '#3B2C24',
          'text-halo-color': isDark ? 'rgba(28,21,18,0.88)' : 'rgba(252,248,242,0.92)',
          'text-halo-width': 1.6,
        },
      },

      // 9. Nomes de bairros (Saúde, Gamboa, Santo Cristo, Centro)
      {
        id: 'place-labels',
        type: 'symbol',
        source: 'openmaptiles',
        'source-layer': 'place',
        filter: ['in', ['get', 'class'], ['literal', ['suburb', 'neighbourhood', 'quarter', 'city']]],
        minzoom: 11,
        layout: {
          'text-field': ['coalesce', ['get', 'name:pt'], ['get', 'name']],
          'text-font': ['Noto Sans Bold'],
          'text-size': ['interpolate', ['linear'], ['zoom'], 11, 11, 15, 14],
          'text-transform': 'uppercase',
          'text-letter-spacing': 0.08,
        },
        paint: {
          'text-color': isDark ? '#F5DEC9' : '#5E3824',
          'text-halo-color': isDark ? 'rgba(28,21,18,0.9)' : 'rgba(252,248,242,0.94)',
          'text-halo-width': 2,
        },
      },
    ],
  };
}

function createFallbackRasterStyle(isDark: boolean): maplibregl.StyleSpecification {
  const tileUrl = isDark
    ? 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}'
    : 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}';

  return {
    version: 8,
    sources: {
      basemap: {
        type: 'raster',
        tiles: [tileUrl],
        tileSize: 256,
        maxzoom: 19,
        attribution: '© Esri · © OpenStreetMap',
      },
    },
    layers: [
      {
        id: 'basemap-layer',
        type: 'raster',
        source: 'basemap',
        minzoom: 0,
        maxzoom: 22,
      },
    ],
  };
}

/**
 * Mapa 3D Interativo contínuo estilo Google Maps com identidade visual do diorama Pequena África:
 * - Edifícios 3D reais em terracota/ocre, morros verde-esmeralda e Baía de Guanabara turquesa
 * - Navegação infinita (arrastar, zoom, girar 360°, inclinar 3D ↔ 2D) sem API key
 * - Fallback automático para Esri World Street Map em caso de bloqueio de rede
 */
@Component({
  selector: 'app-map-canvas',
  standalone: true,
  imports: [CommonModule],
  host: { class: 'block h-full w-full min-h-0' },
  template: `
    <div class="relative h-full w-full overflow-hidden bg-[#EFE6D5] dark:bg-[#1E1815]">
      <!-- Canvas WebGL 3D ancorado em 100% da área disponível -->
      <div #mapHost class="absolute inset-0 h-full w-full"></div>

      <!-- Indicador breve enquanto os blocos 3D carregam -->
      @if (!mapReady()) {
        <div class="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-[#EFE6D5]/65 dark:bg-[#1E1815]/65">
          <div class="rounded-full bg-white px-4 py-2 text-xs font-semibold text-warm-1000 shadow-md dark:bg-warm-900 dark:text-warm-50">
            Carregando mapa 3D da Pequena África...
          </div>
        </div>
      }

      <!-- Cápsula lateral Glass (40px compacto no mobile, 48px no desktop; margem 16px) -->
      @if (!hideControls()) {
        <div
          [class]="'absolute right-4 z-30 flex flex-col items-center rounded-full p-1 shadow-lg ' + store.glassClear()"
          [style.top.px]="controlsTopOffset()"
        >
          <button
            type="button"
            (click)="recenterOnUser()"
            title="Centralizar na minha localização"
            aria-label="Centralizar na minha localização"
            class="flex h-10 w-10 items-center justify-center rounded-full text-warm-1000 transition hover:bg-black/5 lg:h-12 lg:w-12 dark:text-warm-50 dark:hover:bg-white/10"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
            </svg>
          </button>
          <div class="h-px w-5 bg-warm-200 lg:w-6 dark:bg-warm-800"></div>
          <button
            type="button"
            (click)="zoomIn()"
            title="Aproximar mapa"
            aria-label="Aproximar mapa"
            class="flex h-10 w-10 items-center justify-center rounded-full text-base font-semibold text-warm-1000 transition hover:bg-black/5 lg:h-12 lg:w-12 lg:text-lg dark:text-warm-50 dark:hover:bg-white/10"
          >
            +
          </button>
          <div class="h-px w-5 bg-warm-200 lg:w-6 dark:bg-warm-800"></div>
          <button
            type="button"
            (click)="zoomOut()"
            title="Afastar mapa"
            aria-label="Afastar mapa"
            class="flex h-10 w-10 items-center justify-center rounded-full text-base font-semibold text-warm-1000 transition hover:bg-black/5 lg:h-12 lg:w-12 lg:text-lg dark:text-warm-50 dark:hover:bg-white/10"
          >
            −
          </button>
          <div class="h-px w-5 bg-warm-200 lg:w-6 dark:bg-warm-800"></div>
          <button
            type="button"
            (click)="togglePitchMode()"
            [title]="store.mapMode() === '3d' ? 'Mudar para visão 2D' : 'Mudar para visão 3D'"
            aria-label="Alternar 3D e 2D"
            class="flex h-10 w-10 items-center justify-center rounded-full text-xs font-bold text-brand-700 transition hover:bg-black/5 lg:h-12 lg:w-12 dark:text-brand-400 dark:hover:bg-white/10"
          >
            {{ store.mapMode() === '3d' ? '2D' : '3D' }}
          </button>
          <div class="h-px w-5 bg-warm-200 lg:w-6 dark:bg-warm-800"></div>
          <button
            type="button"
            (click)="store.isOffline.set(!store.isOffline())"
            title="Alternar modo offline"
            aria-label="Alternar modo offline"
            class="flex h-10 w-10 items-center justify-center rounded-full transition hover:bg-black/5 lg:h-12 lg:w-12 dark:hover:bg-white/10"
            [class]="store.isOffline() ? 'text-brand-700 dark:text-brand-400' : 'text-warm-1000 dark:text-warm-50'"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <polygon points="12 2 2 7 12 12 22 7 12 2" />
              <polyline points="2 17 12 22 22 17" />
              <polyline points="2 12 12 17 22 12" />
            </svg>
          </button>
        </div>
      }

      <!-- Legenda de Categorias no Desktop (margem 16px, espaçamento 8pt) -->
      @if (showLegend()) {
        <div [class]="'absolute bottom-4 left-4 z-30 flex flex-wrap items-center gap-3 rounded-full px-4 py-2 shadow-lg ' + store.glassRegular()">
          @for (cat of store.categories; track cat) {
            <button
              type="button"
              (click)="store.toggleCategory(cat)"
              class="flex min-h-[40px] items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold transition"
              [class]="store.selectedCategory() === cat ? 'bg-warm-1000 text-warm-150 dark:bg-warm-100 dark:text-warm-1000' : 'text-warm-1000 dark:text-warm-50'"
            >
              <span class="h-2 w-2 rounded-full" [style.backgroundColor]="store.categoryMeta[cat].color"></span>
              {{ store.categoryMeta[cat].label }}
            </button>
          }
        </div>
      }
    </div>
  `,
})
export class MapCanvasComponent implements AfterViewInit, OnDestroy {
  readonly store = inject(HubuntuStore);
  private readonly zone = inject(NgZone);

  controlsTopOffset = input<number>(136);
  showLegend = input<boolean>(false);
  hideControls = input<boolean>(false);

  @ViewChild('mapHost', { static: true }) mapHost!: ElementRef<HTMLDivElement>;

  mapReady = signal(false);

  private map: maplibregl.Map | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private resizeTimers: ReturnType<typeof setTimeout>[] = [];
  private placeMarkers = new Map<string, { marker: maplibregl.Marker; el: HTMLButtonElement }>();
  private userMarker: maplibregl.Marker | null = null;
  private routeEtaMarker: maplibregl.Marker | null = null;
  private appliedThemeDark: boolean | null = null;
  private usingFallback = false;
  private errorCount = 0;

  private readonly onWindowResize = () => {
    this.map?.resize();
  };

  constructor() {
    // Atualiza pins quando filtro ou seleção muda
    effect(() => {
      const selectedId = this.store.selectedPlaceId();
      const matched = this.store.matchedIdSet();
      const isDark = this.store.isDark();
      this.syncMarkerVisuals(selectedId, matched, isDark);

      if (selectedId && this.map) {
        const place = this.store.places.find((p) => p.id === selectedId);
        if (place && !this.store.activeRoute()) {
          this.map.flyTo({
            center: [place.coords.lng, place.coords.lat],
            zoom: Math.max(this.map.getZoom(), 16.9),
            pitch: this.store.mapMode() === '3d' ? 56 : 0,
            duration: 700,
            essential: true,
          });
        }
      }
    });

    // Atualiza rota a pé no mapa
    effect(() => {
      const route = this.store.activeRoute();
      if (!this.map || !this.mapReady()) return;
      this.renderRoute(route);
    });

    // Atualiza posição do usuário
    effect(() => {
      const coords = this.store.userCoords();
      if (this.userMarker) {
        this.userMarker.setLngLat([coords.lng, coords.lat]);
      }
    });

    // Centralizar câmera
    effect(() => {
      const nonce = this.store.recenterNonce();
      if (nonce > 0 && this.map) {
        const c = this.store.userCoords();
        this.map.flyTo({
          center: [c.lng, c.lat],
          zoom: 16.3,
          pitch: this.store.mapMode() === '3d' ? 56 : 0,
          bearing: this.store.mapMode() === '3d' ? -18 : 0,
          duration: 700,
        });
      }
    });

    // Alterna visão 3D (diorama inclinado) ↔ 2D (plano superior)
    effect(() => {
      const mode = this.store.mapMode();
      if (!this.map) return;
      this.map.easeTo({
        pitch: mode === '3d' ? 56 : 0,
        bearing: mode === '3d' ? -18 : 0,
        duration: 500,
      });
    });

    // Alterna tema claro / escuro do estilo 3D
    effect(() => {
      const dark = this.store.isDark();
      if (!this.map || this.appliedThemeDark === null || this.appliedThemeDark === dark) {
        return;
      }
      this.appliedThemeDark = dark;
      this.usingFallback = false;
      this.errorCount = 0;
      this.map.setStyle(createHubuntu3DStyle(dark));
    });
  }

  ngAfterViewInit(): void {
    const initialDark = this.store.isDark();
    this.appliedThemeDark = initialDark;

    this.zone.runOutsideAngular(() => {
      const map = new maplibregl.Map({
        container: this.mapHost.nativeElement,
        style: createHubuntu3DStyle(initialDark),
        center: [-43.1878, -22.8971],
        zoom: 16.3,
        minZoom: 11.5,
        maxZoom: 19.2,
        pitch: this.store.mapMode() === '3d' ? 56 : 0,
        bearing: this.store.mapMode() === '3d' ? -18 : 0,
        maxPitch: 68,
        attributionControl: false,
      });

      map.addControl(
        new maplibregl.AttributionControl({
          compact: true,
          customAttribution: '© OpenFreeMap · © OpenStreetMap',
        }),
        'bottom-right'
      );

      const markReady = () => {
        if (!this.mapReady()) {
          this.zone.run(() => this.mapReady.set(true));
        }
      };

      map.on('load', () => {
        map.resize();
        this.ensureRouteLayers();
        this.renderRoute(this.store.activeRoute());
        markReady();
      });

      map.on('idle', () => {
        map.resize();
        markReady();
      });

      map.on('style.load', () => {
        this.ensureRouteLayers();
        this.renderRoute(this.store.activeRoute());
        map.resize();
      });

      map.on('error', () => {
        this.errorCount += 1;
        if (!this.usingFallback && this.errorCount >= 4) {
          this.usingFallback = true;
          map.setStyle(createFallbackRasterStyle(this.store.isDark()));
        }
      });

      map.on('click', () => {
        this.zone.run(() => {
          if (this.store.isSearchOpen()) {
            this.store.isSearchOpen.set(false);
          } else if (!this.store.activeRoute()) {
            this.store.selectedPlaceId.set(null);
          }
        });
      });

      this.map = map;
      this.mountUserMarker();
      this.mountPlaceMarkers();

      requestAnimationFrame(() => map.resize());
      this.resizeTimers.push(
        setTimeout(() => map.resize(), 150),
        setTimeout(() => map.resize(), 500),
        setTimeout(() => {
          map.resize();
          markReady();
        }, 2000)
      );

      this.resizeObserver = new ResizeObserver(() => {
        this.map?.resize();
      });
      this.resizeObserver.observe(this.mapHost.nativeElement);
      window.addEventListener('resize', this.onWindowResize);
      window.addEventListener('orientationchange', this.onWindowResize);
    });
  }

  ngOnDestroy(): void {
    this.resizeTimers.forEach((t) => clearTimeout(t));
    this.resizeTimers = [];
    window.removeEventListener('resize', this.onWindowResize);
    window.removeEventListener('orientationchange', this.onWindowResize);
    this.resizeObserver?.disconnect();
    this.routeEtaMarker?.remove();
    this.userMarker?.remove();
    this.placeMarkers.forEach(({ marker }) => marker.remove());
    this.placeMarkers.clear();
    this.map?.remove();
    this.map = null;
  }

  recenterOnUser() {
    this.store.requestGeolocation();
    this.store.recenterMap();
  }

  zoomIn() {
    this.map?.zoomIn({ duration: 250 });
  }

  zoomOut() {
    this.map?.zoomOut({ duration: 250 });
  }

  togglePitchMode() {
    this.store.mapMode.set(this.store.mapMode() === '3d' ? '2d' : '3d');
  }

  private mountUserMarker() {
    if (!this.map) return;
    const el = document.createElement('div');
    el.className = 'relative flex h-6 w-6 items-center justify-center pointer-events-none';
    el.innerHTML = `
      <span class="animate-pulse-ring absolute inset-0 rounded-full border-2 border-[#D2491F] bg-[#D2491F]/25"></span>
      <span class="h-4 w-4 rounded-full border-2 border-white bg-[#D2491F] shadow-md"></span>
    `;
    const c = this.store.userCoords();
    this.userMarker = new maplibregl.Marker({ element: el, anchor: 'center' })
      .setLngLat([c.lng, c.lat])
      .addTo(this.map);
  }

  private mountPlaceMarkers() {
    if (!this.map) return;
    for (const place of this.store.places) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('aria-label', `${place.name}, ${this.store.categoryMeta[place.category].label}`);
      btn.className = 'hubuntu-map-pin group flex flex-col items-center focus:outline-none cursor-pointer transition-transform duration-200';
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        this.zone.run(() => this.store.selectPlace(place.id, false));
      });

      const marker = new maplibregl.Marker({ element: btn, anchor: 'bottom' })
        .setLngLat([place.coords.lng, place.coords.lat])
        .addTo(this.map);

      this.placeMarkers.set(place.id, { marker, el: btn });
    }
    this.syncMarkerVisuals(
      this.store.selectedPlaceId(),
      this.store.matchedIdSet(),
      this.store.isDark()
    );
  }

  private syncMarkerVisuals(selectedId: string | null, matched: Set<string>, isDark: boolean) {
    for (const place of this.store.places) {
      const entry = this.placeMarkers.get(place.id);
      if (!entry) continue;
      const isSelected = selectedId === place.id;
      const isMatched = matched.has(place.id);
      const showLabel = isSelected || (place.featuredLabel && isMatched);
      const color = this.store.categoryMeta[place.category].color;

      entry.el.style.opacity = isSelected || isMatched ? '1' : '0.28';
      entry.el.style.zIndex = isSelected ? '30' : isMatched ? '15' : '5';

      const labelBg = isDark
        ? 'background:rgba(28,21,18,0.94);color:#FCFAF7;border:1px solid #40362F;'
        : 'background:rgba(255,255,255,0.96);color:#1C1512;border:1px solid #E8E0D5;';

      entry.el.innerHTML = `
        ${
          showLabel
            ? `<span style="${labelBg}" class="mb-1 block max-w-[168px] truncate rounded-full px-3 py-1 text-xs font-semibold shadow-md">${this.escapeHtml(place.name)}</span>`
            : ''
        }
        <svg width="${isSelected ? 42 : 34}" height="${isSelected ? 48 : 40}" viewBox="-18 -38 36 42" style="display:block;filter:drop-shadow(0 3px 6px rgba(28,21,18,0.34));">
          <ellipse cx="0" cy="0" rx="6.5" ry="2.8" fill="rgba(28,21,18,0.34)" />
          ${isSelected ? '<circle cx="0" cy="-20" r="15" fill="none" stroke="#D2491F" stroke-width="3" />' : ''}
          <path d="M0 0 C-3 -7 -11 -12 -11 -20 A11 11 0 1 1 11 -20 C11 -12 3 -7 0 0 Z" fill="${color}" stroke="#FCFAF7" stroke-width="2" />
          <circle cx="0" cy="-20" r="4" fill="#FCFAF7" />
        </svg>
      `;
    }
  }

  private ensureRouteLayers() {
    if (!this.map || !this.map.isStyleLoaded()) return;
    if (!this.map.getSource('hubuntu-route')) {
      this.map.addSource('hubuntu-route', {
        type: 'geojson',
        data: {
          type: 'FeatureCollection',
          features: [],
        },
      });
    }
    if (!this.map.getLayer('hubuntu-route-casing')) {
      this.map.addLayer({
        id: 'hubuntu-route-casing',
        type: 'line',
        source: 'hubuntu-route',
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: {
          'line-color': 'rgba(252,250,247,0.95)',
          'line-width': 11,
        },
      });
    }
    if (!this.map.getLayer('hubuntu-route-line')) {
      this.map.addLayer({
        id: 'hubuntu-route-line',
        type: 'line',
        source: 'hubuntu-route',
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: {
          'line-color': '#286A73',
          'line-width': 6,
        },
      });
    }
    if (!this.map.getLayer('hubuntu-route-dash')) {
      this.map.addLayer({
        id: 'hubuntu-route-dash',
        type: 'line',
        source: 'hubuntu-route',
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: {
          'line-color': 'rgba(255,255,255,0.88)',
          'line-width': 2.5,
          'line-dasharray': [2, 3],
        },
      });
    }
  }

  private renderRoute(route: ReturnType<HubuntuStore['activeRoute']>) {
    if (!this.map) return;
    this.ensureRouteLayers();
    const src = this.map.getSource('hubuntu-route') as maplibregl.GeoJSONSource | undefined;

    this.routeEtaMarker?.remove();
    this.routeEtaMarker = null;

    if (!route) {
      src?.setData({ type: 'FeatureCollection', features: [] });
      return;
    }

    src?.setData({
      type: 'FeatureCollection',
      features: [
        {
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'LineString',
            coordinates: route.geoPolyline,
          },
        },
      ],
    });

    const mid = route.geoPolyline[Math.floor(route.geoPolyline.length / 2)];
    if (mid) {
      const badge = document.createElement('div');
      badge.className =
        'pointer-events-none rounded-full border border-warm-200 bg-white px-3 py-1 text-xs font-bold text-warm-1000 shadow-lg tabular-nums';
      badge.textContent = `${route.etaLabel} · ${route.distanceMeters} m`;
      this.routeEtaMarker = new maplibregl.Marker({ element: badge, anchor: 'center' })
        .setLngLat(mid)
        .addTo(this.map);
    }

    const bounds = new maplibregl.LngLatBounds();
    route.geoPolyline.forEach((pt) => bounds.extend(pt));
    this.map.fitBounds(bounds, {
      padding: { top: 96, right: 80, bottom: 160, left: 64 },
      maxZoom: 17.4,
      duration: 700,
    });
  }

  private escapeHtml(text: string): string {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
}
