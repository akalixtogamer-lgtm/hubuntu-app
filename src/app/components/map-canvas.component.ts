import { CommonModule } from '@angular/common';
import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { HubuntuStore } from '../state/hubuntu.store';

/**
 * Mapa Interativo 3D/2D da Pequena África seguindo rigorosamente o grid 8pt do Figma:
 * - Margem fixa de 16px (top-4 / right-4 / bottom-4 / left-4) em todos os controles flutuantes
 * - Alvos de toque mínimos de 48×48px (h-12 w-12) na cápsula Glass
 */
@Component({
  selector: 'app-map-canvas',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div
      class="relative h-full w-full overflow-hidden select-none touch-none bg-[#DDD5C6] dark:bg-[#26201B]"
      (pointerdown)="onPointerDown($event)"
      (pointermove)="onPointerMove($event)"
      (pointerup)="onPointerUp()"
      (pointerleave)="onPointerUp()"
    >
      <div
        class="relative h-full w-full transition-transform duration-300 ease-out"
        [style.transform]="'translate(' + panX() + 'px, ' + panY() + 'px) scale(' + zoom() + ')'"
        (click)="onCanvasClick()"
      >
        @if (store.mapMode() === '3d') {
          <img
            src="pequena-africa-3d.jpg"
            alt="Mapa 3D da Pequena África"
            draggable="false"
            class="h-full w-full object-cover"
          />
          @if (store.isDark()) {
            <div class="pointer-events-none absolute inset-0 bg-[#1C1512]/45"></div>
          }
        } @else {
          <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" class="h-full w-full">
            <rect width="1000" height="1000" [attr.fill]="store.isDark() ? '#362E28' : '#F1ECE2'" />
            <rect width="1000" height="144" [attr.fill]="store.isDark() ? '#1A3E42' : '#BCD3D0'" />
            <rect x="64" y="208" width="160" height="112" rx="16" [attr.fill]="store.isDark() ? '#4A3D34' : '#D9B69C'" />
            <rect x="256" y="208" width="176" height="112" rx="16" [attr.fill]="store.isDark() ? '#40352E' : '#CFA98D'" />
            <rect x="464" y="208" width="160" height="112" rx="16" [attr.fill]="store.isDark() ? '#53453B' : '#E0C3AC'" />
            <rect x="64" y="352" width="160" height="112" rx="16" [attr.fill]="store.isDark() ? '#40352E' : '#E0C3AC'" />
            <rect x="256" y="352" width="176" height="112" rx="16" [attr.fill]="store.isDark() ? '#4A3D34' : '#D9B69C'" />
            <rect x="64" y="512" width="160" height="112" rx="16" [attr.fill]="store.isDark() ? '#53453B' : '#CFA98D'" />
            <rect x="256" y="512" width="176" height="112" rx="16" [attr.fill]="store.isDark() ? '#40352E' : '#ECE6DA'" />
            <rect x="464" y="560" width="160" height="112" rx="16" [attr.fill]="store.isDark() ? '#4A3D34' : '#D9B69C'" />
            <circle cx="768" cy="488" r="128" [attr.fill]="store.isDark() ? '#3A312A' : '#D8C9AD'" />
            <circle cx="768" cy="480" r="96" [attr.fill]="store.isDark() ? '#453B33' : '#E2D5BD'" />
            <circle cx="768" cy="472" r="64" [attr.fill]="store.isDark() ? '#52463C' : '#ECE2CF'" />
            <circle cx="660" cy="490" r="32" [attr.fill]="store.isDark() ? '#453B33' : '#D6CDBE'" />
          </svg>
        }

        <!-- Rota a pé animada -->
        @if (store.activeRoute()) {
          <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" class="pointer-events-none absolute inset-0 z-10 h-full w-full">
            <path [attr.d]="routePathD()" fill="none" stroke="rgba(252,250,247,0.92)" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" />
            <path [attr.d]="routePathD()" fill="none" stroke="#286A73" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" class="animate-route-draw" />
            <path [attr.d]="routePathD()" fill="none" stroke="rgba(255,255,255,0.88)" stroke-width="4" stroke-linecap="round" stroke-dasharray="10 18" />
          </svg>
          @if (routeMid(); as mid) {
            <div
              class="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-1/2 rounded-full border border-warm-200 bg-white px-3 py-1 text-xs font-semibold text-warm-1000 shadow-md tabular-nums dark:border-warm-800 dark:bg-warm-950 dark:text-warm-50"
              [style.left.%]="mid.x * 100"
              [style.top.%]="mid.y * 100"
            >
              {{ store.activeRoute()!.etaLabel }}
            </div>
          }
        }

        <!-- Ponto do usuário -->
        <div
          class="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-1/2"
          [style.left.%]="store.userPoint.x * 100"
          [style.top.%]="store.userPoint.y * 100"
        >
          @if (store.activeRoute()) {
            <div class="mb-2 ml-2 -translate-x-1/2 whitespace-nowrap rounded-full bg-warm-1000 px-3 py-1 text-xs font-semibold text-warm-150 shadow-md">
              Você está aqui
            </div>
          }
          <div class="relative flex h-6 w-6 items-center justify-center">
            <span class="animate-pulse-ring absolute inset-0 rounded-full border-2 border-brand-600 bg-brand-600/20"></span>
            <span class="h-4 w-4 rounded-full border-2 border-white bg-brand-600 shadow"></span>
          </div>
        </div>

        <!-- Pins -->
        @for (place of store.places; track place.id) {
          <button
            type="button"
            (click)="$event.stopPropagation(); store.selectPlace(place.id, false)"
            [attr.aria-label]="place.name + ', ' + store.categoryMeta[place.category].label"
            class="absolute min-h-[48px] min-w-[48px] transition-all duration-200 focus:outline-none"
            [style.left.%]="place.mapPos.x * 100"
            [style.top.%]="place.mapPos.y * 100"
            [style.opacity]="store.selectedPlaceId() === place.id || store.matchedIdSet().has(place.id) ? 1 : 0.24"
            [style.zIndex]="store.selectedPlaceId() === place.id ? 30 : store.matchedIdSet().has(place.id) ? 15 : 5"
            [style.transform]="'translate(-50%, -100%) scale(' + (store.selectedPlaceId() === place.id ? 1.2 : store.matchedIdSet().has(place.id) ? 1 : 0.84) + ')'"
          >
            @if (store.selectedPlaceId() === place.id || (place.featuredLabel && store.matchedIdSet().has(place.id))) {
              <span class="mb-1 block max-w-[160px] truncate rounded-full border border-warm-200 bg-white/95 px-3 py-1 text-xs font-semibold text-warm-1000 shadow-sm dark:border-warm-800 dark:bg-warm-950/95 dark:text-warm-50">
                {{ place.name }}
              </span>
            }
            <svg width="36" height="42" viewBox="-18 -38 36 42" class="mx-auto block">
              <ellipse cx="0" cy="0" rx="6.5" ry="2.8" fill="rgba(28,21,18,0.28)" />
              @if (store.selectedPlaceId() === place.id) {
                <circle cx="0" cy="-20" r="15" fill="none" stroke="#D2491F" stroke-width="3" />
              }
              <path
                d="M0 0 C-3 -7 -11 -12 -11 -20 A11 11 0 1 1 11 -20 C11 -12 3 -7 0 0 Z"
                [attr.fill]="store.categoryMeta[place.category].color"
                stroke="#FCFAF7"
                stroke-width="2"
              />
              <circle cx="0" cy="-20" r="4" fill="#FCFAF7" />
            </svg>
          </button>
        }
      </div>

      <!-- Cápsula lateral Glass (48x48px exatos, margem 16px da borda) -->
      <div
        [class]="'absolute right-4 z-30 flex flex-col items-center rounded-full p-1 shadow-lg ' + store.glassClear()"
        [style.top.px]="controlsTopOffset()"
      >
        <button type="button" (click)="resetCamera()" aria-label="Centralizar na minha localização" class="flex h-12 w-12 items-center justify-center rounded-full text-warm-1000 hover:bg-black/5 dark:text-warm-50 dark:hover:bg-white/10">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>
        </button>
        <div class="h-px w-6 bg-warm-200 dark:bg-warm-800"></div>
        <button type="button" (click)="zoomIn()" aria-label="Aproximar mapa" class="flex h-12 w-12 items-center justify-center rounded-full text-lg font-semibold text-warm-1000 hover:bg-black/5 dark:text-warm-50 dark:hover:bg-white/10">+</button>
        <div class="h-px w-6 bg-warm-200 dark:bg-warm-800"></div>
        <button type="button" (click)="zoomOut()" aria-label="Afastar mapa" class="flex h-12 w-12 items-center justify-center rounded-full text-lg font-semibold text-warm-1000 hover:bg-black/5 dark:text-warm-50 dark:hover:bg-white/10">−</button>
        <div class="h-px w-6 bg-warm-200 dark:bg-warm-800"></div>
        <button type="button" (click)="store.mapMode.set(store.mapMode() === '3d' ? '2d' : '3d')" aria-label="Alternar 3D e 2D" class="flex h-12 w-12 items-center justify-center rounded-full text-xs font-bold text-brand-700 hover:bg-black/5 dark:text-brand-400 dark:hover:bg-white/10">
          {{ store.mapMode() === '3d' ? '2D' : '3D' }}
        </button>
        <div class="h-px w-6 bg-warm-200 dark:bg-warm-800"></div>
        <button type="button" (click)="store.isOffline.set(!store.isOffline())" aria-label="Alternar modo offline" class="flex h-12 w-12 items-center justify-center rounded-full hover:bg-black/5 dark:hover:bg-white/10" [class]="store.isOffline() ? 'text-brand-700 dark:text-brand-400' : 'text-warm-1000 dark:text-warm-50'">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>
        </button>
      </div>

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
export class MapCanvasComponent {
  readonly store = inject(HubuntuStore);
  controlsTopOffset = input<number>(144);
  showLegend = input<boolean>(false);

  panX = signal(0);
  panY = signal(0);
  zoom = signal(1);

  private dragging = false;
  private dragStart = { x: 0, y: 0, origX: 0, origY: 0 };

  routePathD = computed(() => {
    const r = this.store.activeRoute();
    if (!r) return '';
    return r.polyline
      .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x * 1000} ${pt.y * 1000}`)
      .join(' ');
  });

  routeMid = computed(() => {
    const r = this.store.activeRoute();
    if (!r) return null;
    return r.polyline[Math.floor(r.polyline.length / 2)] ?? null;
  });

  constructor() {
    effect(() => {
      this.store.recenterNonce();
      this.panX.set(0);
      this.panY.set(0);
      this.zoom.set(1);
    });
  }

  onPointerDown(e: PointerEvent) {
    this.dragging = true;
    this.dragStart = { x: e.clientX, y: e.clientY, origX: this.panX(), origY: this.panY() };
  }

  onPointerMove(e: PointerEvent) {
    if (!this.dragging) return;
    this.panX.set(Math.max(-180, Math.min(180, this.dragStart.origX + (e.clientX - this.dragStart.x))));
    this.panY.set(Math.max(-180, Math.min(180, this.dragStart.origY + (e.clientY - this.dragStart.y))));
  }

  onPointerUp() {
    this.dragging = false;
  }

  onCanvasClick() {
    if (this.store.isSearchOpen()) this.store.isSearchOpen.set(false);
    else if (!this.store.activeRoute()) this.store.selectedPlaceId.set(null);
  }

  resetCamera() {
    this.panX.set(0);
    this.panY.set(0);
    this.zoom.set(1);
    this.store.recenterMap();
  }

  zoomIn() {
    this.zoom.set(Math.min(1.8, Number((this.zoom() + 0.2).toFixed(2))));
  }

  zoomOut() {
    this.zoom.set(Math.max(1, Number((this.zoom() - 0.2).toFixed(2))));
  }
}
