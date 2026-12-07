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

const OPENFREEMAP_3D_STYLE = 'https://tiles.openfreemap.org/styles/liberty';

function createRasterStyle(isDark: boolean): maplibregl.StyleSpecification {
  const tileUrl = isDark
    ? 'https://basemaps.cartocdn.com/dark_all/{z}/{x}/{y}@2x.png'
    : 'https://basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}@2x.png';

  return {
    version: 8,
    sources: {
      basemap: {
        type: 'raster',
        tiles: [tileUrl],
        tileSize: 256,
        attribution: '© OpenStreetMap · © CARTO',
      },
    },
    layers: [
      {
        id: 'basemap-layer',
        type: 'raster',
        source: 'basemap',
        minzoom: 0,
        maxzoom: 20,
      },
    ],
  };
}

/**
 * Mapa Interativo estilo Google Maps (MapLibre GL JS):
 * - Navegação contínua pelas ruas reais da Pequena África e de todo o Rio de Janeiro
 *   (arrastar infinito, zoom no cursor, pinça, rotação e inclinação 3D de edifícios).
 * - Controles flutuantes Glass a 16px (right-4) com alvos 48×48px (Grid 8pt Figma).
 */
@Component({
  selector: 'app-map-canvas',
  standalone: true,
  imports: [CommonModule],
  host: { class: 'block h-full w-full min-h-0' },
  template: `
    <div class="relative h-full w-full overflow-hidden bg-[#EDE6D9] dark:bg-[#1E1916]">
      <!-- Canvas WebGL contínuo do MapLibre -->
      <div #mapHost class="h-full w-full"></div>

      <!-- Indicador discreto de carregamento inicial dos tiles -->
      @if (!mapReady()) {
        <div class="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-[#EDE6D9]/70 dark:bg-[#1E1916]/70">
          <div class="rounded-full bg-white px-4 py-2 text-xs font-semibold text-warm-1000 shadow-md dark:bg-warm-900 dark:text-warm-50">
            Carregando mapa da Pequena África...
          </div>
        </div>
      }

      <!-- Cápsula lateral Glass (40px compacto no mobile p/ não colidir com cards, 48px no desktop; margem 16px) -->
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
  private placeMarkers = new Map<string, { marker: maplibregl.Marker; el: HTMLButtonElement }>();
  private userMarker: maplibregl.Marker | null = null;
  private routeEtaMarker: maplibregl.Marker | null = null;
  private appliedThemeDark: boolean | null = null;
  private fallbackApplied = false;

  constructor() {
    // Atualiza estilo dos pins quando filtro ou seleção muda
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
            zoom: Math.max(this.map.getZoom(), 16.8),
            duration: 650,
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

    // Atualiza posição do marcador do usuário
    effect(() => {
      const coords = this.store.userCoords();
      if (this.userMarker) {
        this.userMarker.setLngLat([coords.lng, coords.lat]);
      }
    });

    // Reage ao botão centralizar / recenter
    effect(() => {
      const nonce = this.store.recenterNonce();
      if (nonce > 0 && this.map) {
        const c = this.store.userCoords();
        this.map.flyTo({
          center: [c.lng, c.lat],
          zoom: 16.2,
          pitch: this.store.mapMode() === '3d' ? 50 : 0,
          bearing: this.store.mapMode() === '3d' ? -16 : 0,
          duration: 700,
        });
      }
    });

    // Alterna inclinação 3D / 2D suavemente
    effect(() => {
      const mode = this.store.mapMode();
      if (!this.map) return;
      this.map.easeTo({
        pitch: mode === '3d' ? 52 : 0,
        bearing: mode === '3d' ? -16 : 0,
        duration: 500,
      });
    });

    // Alterna estilo claro / escuro do mapa
    effect(() => {
      const dark = this.store.isDark();
      if (!this.map || this.appliedThemeDark === null || this.appliedThemeDark === dark) {
        return;
      }
      this.appliedThemeDark = dark;
      this.fallbackApplied = false;
      this.map.setStyle(dark ? createRasterStyle(true) : OPENFREEMAP_3D_STYLE);
    });
  }

  ngAfterViewInit(): void {
    const initialDark = this.store.isDark();
    this.appliedThemeDark = initialDark;

    this.zone.runOutsideAngular(() => {
      const map = new maplibregl.Map({
        container: this.mapHost.nativeElement,
        style: initialDark ? createRasterStyle(true) : OPENFREEMAP_3D_STYLE,
        center: [-43.1865, -22.8973],
        zoom: 16.1,
        minZoom: 12,
        maxZoom: 19.5,
        pitch: this.store.mapMode() === '3d' ? 50 : 0,
        bearing: this.store.mapMode() === '3d' ? -16 : 0,
        attributionControl: false,
      });

      map.addControl(
        new maplibregl.AttributionControl({ compact: true }),
        'bottom-right'
      );

      map.on('error', () => {
        if (!this.fallbackApplied && !this.store.isDark()) {
          this.fallbackApplied = true;
          map.setStyle(createRasterStyle(false));
        }
      });

      map.on('load', () => {
        this.zone.run(() => {
          this.mapReady.set(true);
          this.ensureRouteLayers();
          this.renderRoute(this.store.activeRoute());
        });
      });

      map.on('style.load', () => {
        this.ensureRouteLayers();
        this.renderRoute(this.store.activeRoute());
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

      this.resizeObserver = new ResizeObserver(() => {
        this.map?.resize();
      });
      this.resizeObserver.observe(this.mapHost.nativeElement);
    });
  }

  ngOnDestroy(): void {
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
        : 'background:rgba(255,255,255,0.95);color:#1C1512;border:1px solid #E8E0D5;';

      entry.el.innerHTML = `
        ${
          showLabel
            ? `<span style="${labelBg}" class="mb-1 block max-w-[168px] truncate rounded-full px-3 py-1 text-xs font-semibold shadow-md">${this.escapeHtml(place.name)}</span>`
            : ''
        }
        <svg width="${isSelected ? 42 : 34}" height="${isSelected ? 48 : 40}" viewBox="-18 -38 36 42" style="display:block;filter:drop-shadow(0 3px 6px rgba(28,21,18,0.32));">
          <ellipse cx="0" cy="0" rx="6.5" ry="2.8" fill="rgba(28,21,18,0.32)" />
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
          'line-color': 'rgba(252,250,247,0.94)',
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
          'line-color': 'rgba(255,255,255,0.85)',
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
