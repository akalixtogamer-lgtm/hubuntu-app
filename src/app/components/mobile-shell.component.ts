import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../state/auth.service';
import { HubuntuStore } from '../state/hubuntu.store';
import { MapCanvasComponent } from './map-canvas.component';
import { PlaceDetailComponent } from './place-detail.component';
import {
  ColaborarPanelComponent,
  MenuPanelComponent,
  PerfilPanelComponent,
  TourDetailPanelComponent,
} from './panels.component';

/**
 * Shell Mobile nativo do hubuntu (100% Grid 8pt, safe-areas, zero corte de botões):
 * - Host block h-full w-full min-h-0 para rolagem perfeita em iOS/Android
 * - Bottom Tab Bar simétrico (grid-cols-3) com ícones + rótulos e safe-area inferior
 * - Sheets contextuais com altura limitada (max-h-[52dvh]) e rolagem interna
 * - Cápsula lateral do mapa oculta automaticamente quando sheets/busca abrem
 */
@Component({
  selector: 'app-mobile-shell',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MapCanvasComponent,
    PlaceDetailComponent,
    TourDetailPanelComponent,
    PerfilPanelComponent,
    MenuPanelComponent,
    ColaborarPanelComponent,
  ],
  host: { class: 'block h-full w-full min-h-0' },
  template: `
    <div class="relative flex h-full w-full min-h-0 flex-col overflow-hidden bg-warm-50 text-warm-1000 dark:bg-warm-950 dark:text-warm-50">
      <!-- ABA MAPA -->
      @if (store.tab() === 'mapa') {
        <div class="relative flex-1 min-h-0 w-full overflow-hidden">
          @if (store.viewMode() === 'map') {
            <app-map-canvas
              [controlsTopOffset]="store.hasFilters() || store.isOffline() ? 136 : 80"
              [showLegend]="false"
              [hideControls]="store.nearbyOpen() || store.isSearchOpen()"
            />
          } @else {
            <!-- Modo Lista com safe-area superior e inferior -->
            <div class="pb-dock-safe h-full w-full overflow-y-auto overscroll-contain bg-warm-50 px-4 pt-36 dark:bg-warm-950">
              @if (store.filteredPlaces().length === 0) {
                <div class="space-y-4 rounded-[28px] border border-warm-200 bg-white p-6 text-center dark:border-warm-800 dark:bg-warm-900">
                  <p class="font-sora text-base font-bold text-warm-1000 dark:text-warm-50">
                    Nenhum lugar encontrado
                  </p>
                  <p class="text-sm leading-6 text-warm-700 dark:text-warm-300">
                    Tente ajustar sua busca ou limpar os filtros ativos para ver toda a Pequena África.
                  </p>
                  <button
                    type="button"
                    (click)="store.clearAllFilters()"
                    class="min-h-[48px] w-full rounded-full bg-brand-700 px-6 py-3 text-sm font-semibold text-white dark:bg-brand-400 dark:text-warm-1000"
                  >
                    Limpar filtros
                  </button>
                </div>
              } @else {
                <div class="space-y-3">
                  @for (p of store.filteredPlaces(); track p.id) {
                    <article
                      class="space-y-3 rounded-[28px] border border-warm-200 bg-white p-4 shadow-sm dark:border-warm-800 dark:bg-warm-900"
                    >
                      <div class="flex items-start justify-between gap-3">
                        <div class="min-w-0 space-y-1">
                          <span
                            class="inline-flex items-center gap-2 rounded-full bg-warm-100 px-3 py-1 text-xs font-semibold text-warm-1000 dark:bg-warm-950 dark:text-warm-50"
                          >
                            <span class="h-2 w-2 shrink-0 rounded-full" [style.backgroundColor]="store.categoryMeta[p.category].color"></span>
                            <span class="truncate">{{ store.categoryMeta[p.category].label }}</span>
                          </span>
                          <h3 class="font-sora text-base font-bold text-warm-1000 dark:text-warm-50">
                            {{ p.name }}
                          </h3>
                        </div>
                        <span class="shrink-0 text-xs font-semibold text-warm-700 tabular-nums dark:text-warm-300">
                          {{ p.distanceMeters }} m
                        </span>
                      </div>
                      <p class="text-sm leading-6 text-warm-700 dark:text-warm-300">
                        {{ p.shortDescription }}
                      </p>
                      <div class="grid grid-cols-2 gap-2 pt-1">
                        <button
                          type="button"
                          (click)="store.selectPlace(p.id, true)"
                          class="min-h-[48px] rounded-2xl border border-warm-200 bg-warm-100 px-3 py-2 text-center text-xs font-semibold leading-tight text-warm-1000 dark:border-warm-800 dark:bg-warm-950 dark:text-warm-50"
                        >
                          Ver ficha
                        </button>
                        <button
                          type="button"
                          (click)="store.viewMode.set('map'); store.startRouteTo(p.id)"
                          class="min-h-[48px] rounded-2xl bg-brand-700 px-3 py-2 text-center text-xs font-semibold leading-tight text-white dark:bg-brand-400 dark:text-warm-1000"
                        >
                          Como chegar
                        </button>
                      </div>
                    </article>
                  }
                </div>
              }
            </div>
          }

          <!-- Header Flutuante Glass (top-safe, inset-x-4, botões 48x48px perfeitamente alinhados) -->
          @if (!store.isSearchOpen()) {
            <header class="top-safe pointer-events-none absolute inset-x-4 z-30 flex flex-col gap-2">
              <div class="pointer-events-auto flex w-full items-center gap-2">
                <button
                  type="button"
                  (click)="store.overlay.set('menu')"
                  aria-label="Abrir menu"
                  [class]="'flex h-12 w-12 shrink-0 items-center justify-center rounded-full shadow-lg ' + store.glassRegular()"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                    <line x1="4" y1="7" x2="20" y2="7" />
                    <line x1="4" y1="12" x2="20" y2="12" />
                    <line x1="4" y1="17" x2="20" y2="17" />
                  </svg>
                </button>

                <button
                  type="button"
                  (click)="store.isSearchOpen.set(true)"
                  [class]="'flex h-12 min-w-0 flex-1 items-center gap-2 rounded-full px-4 text-left shadow-lg ' + store.glassRegular()"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" class="shrink-0 opacity-70">
                    <circle cx="11" cy="11" r="7" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                  <span class="truncate text-sm font-medium text-warm-700 dark:text-warm-300">
                    {{ store.query() || 'Buscar na Pequena África...' }}
                  </span>
                </button>

                <button
                  type="button"
                  (click)="store.overlay.set('perfil')"
                  [attr.aria-label]="auth.isAuthenticated() ? 'Abrir perfil' : 'Entrar ou criar conta'"
                  [class]="'relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full font-sora text-sm font-extrabold text-brand-700 shadow-lg dark:text-brand-400 ' + store.glassRegular()"
                >
                  @if (auth.currentUser(); as u) {
                    @if (u.avatarDataUrl) {
                      <img [src]="u.avatarDataUrl" [alt]="u.name" class="h-full w-full object-cover" />
                    } @else {
                      <span>{{ auth.initials() }}</span>
                    }
                  } @else {
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                  }
                </button>
              </div>

              <!-- Barra de resultados + Lista/Mapa (h-12, gap 8px) -->
              @if (store.hasFilters() || store.viewMode() === 'list' || store.isOffline()) {
                <div [class]="'pointer-events-auto flex min-h-[48px] w-full items-center justify-between gap-2 rounded-full px-4 py-1 shadow-md ' + store.glassRegular()">
                  <div class="flex min-w-0 items-center gap-2">
                    @if (store.isOffline()) {
                      <span class="h-2 w-2 shrink-0 rounded-full bg-[#3B6F4E]"></span>
                    }
                    <span class="truncate text-xs font-semibold tabular-nums text-warm-1000 dark:text-warm-50">
                      {{ store.filteredPlaces().length }} lugares{{ store.isOffline() ? ' · Offline' : '' }}
                    </span>
                    @if (store.hasFilters()) {
                      <button
                        type="button"
                        (click)="store.clearAllFilters()"
                        class="shrink-0 text-xs font-bold text-brand-700 underline dark:text-brand-400"
                      >
                        Limpar
                      </button>
                    }
                  </div>
                  <div class="flex shrink-0 items-center gap-1 rounded-full bg-warm-100 p-1 dark:bg-warm-900">
                    <button
                      type="button"
                      (click)="store.viewMode.set('map')"
                      class="h-8 rounded-full px-3 text-xs font-semibold transition"
                      [class]="store.viewMode() === 'map' ? 'bg-warm-1000 text-warm-150 dark:bg-warm-100 dark:text-warm-1000' : 'text-warm-700 dark:text-warm-300'"
                    >
                      Mapa
                    </button>
                    <button
                      type="button"
                      (click)="store.viewMode.set('list')"
                      class="h-8 rounded-full px-3 text-xs font-semibold transition"
                      [class]="store.viewMode() === 'list' ? 'bg-warm-1000 text-warm-150 dark:bg-warm-100 dark:text-warm-1000' : 'text-warm-700 dark:text-warm-300'"
                    >
                      Lista
                    </button>
                  </div>
                </div>
              }
            </header>
          }

          <!-- Overlay de Busca e Filtros (full-height seguro com rodapé fixo) -->
          @if (store.isSearchOpen()) {
            <div class="pt-safe pb-safe absolute inset-0 z-40 flex flex-col bg-warm-1000/45 px-4 backdrop-blur-sm">
              <div class="flex min-h-0 max-h-full w-full flex-1 flex-col overflow-hidden rounded-[28px] border border-warm-200 bg-white shadow-2xl dark:border-warm-800 dark:bg-warm-950">
                <div class="flex shrink-0 items-center gap-2 border-b border-warm-200 p-4 dark:border-warm-800">
                  <input
                    type="text"
                    [ngModel]="store.query()"
                    (ngModelChange)="store.query.set($event)"
                    placeholder="Buscar lugares, comidas, histórias..."
                    class="h-12 min-w-0 flex-1 rounded-2xl border border-warm-200 bg-warm-100 px-4 text-sm text-warm-1000 outline-none focus:border-brand-600 dark:border-warm-800 dark:bg-warm-900 dark:text-warm-50"
                  />
                  <button
                    type="button"
                    (click)="store.isSearchOpen.set(false)"
                    aria-label="Fechar busca"
                    class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-warm-100 text-sm font-bold text-warm-1000 dark:bg-warm-900 dark:text-warm-50"
                  >
                    ✕
                  </button>
                </div>

                <div class="min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain p-4">
                  <div class="space-y-3">
                    <p class="text-xs font-semibold uppercase tracking-wider text-warm-700 dark:text-warm-400">
                      Categorias
                    </p>
                    <div class="flex flex-wrap gap-2">
                      @for (cat of store.categories; track cat) {
                        <button
                          type="button"
                          (click)="store.toggleCategory(cat)"
                          class="flex min-h-[40px] items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition"
                          [class]="
                            store.selectedCategory() === cat
                              ? 'border-warm-1000 bg-warm-1000 text-warm-150 dark:border-warm-100 dark:bg-warm-100 dark:text-warm-1000'
                              : 'border-warm-200 bg-warm-100 text-warm-1000 dark:border-warm-800 dark:bg-warm-900 dark:text-warm-50'
                          "
                        >
                          <span class="h-2 w-2 shrink-0 rounded-full" [style.backgroundColor]="store.categoryMeta[cat].color"></span>
                          {{ store.categoryMeta[cat].label }}
                        </button>
                      }
                    </div>
                  </div>

                  <div class="space-y-3">
                    <p class="text-xs font-semibold uppercase tracking-wider text-warm-700 dark:text-warm-400">
                      Filtros
                    </p>
                    <div class="flex flex-wrap gap-2">
                      @for (f of store.filters; track f) {
                        <button
                          type="button"
                          (click)="store.toggleFilter(f)"
                          class="min-h-[40px] rounded-full border px-4 py-2 text-xs font-semibold transition"
                          [class]="
                            store.activeFilters().includes(f)
                              ? 'border-brand-700 bg-brand-700 text-white dark:border-brand-400 dark:bg-brand-400 dark:text-warm-1000'
                              : 'border-warm-200 bg-warm-100 text-warm-1000 dark:border-warm-800 dark:bg-warm-900 dark:text-warm-50'
                          "
                        >
                          {{ store.filterMeta[f].label }}
                        </button>
                      }
                    </div>
                  </div>

                  <div class="space-y-3">
                    <p class="text-xs font-semibold uppercase tracking-wider text-warm-700 dark:text-warm-400">
                      Buscas frequentes
                    </p>
                    <div class="flex flex-wrap gap-2">
                      @for (term of store.recentSearches; track term) {
                        <button
                          type="button"
                          (click)="store.query.set(term)"
                          class="min-h-[40px] rounded-full border border-warm-200 bg-white px-4 py-2 text-xs font-medium text-warm-1000 dark:border-warm-800 dark:bg-warm-900 dark:text-warm-50"
                        >
                          {{ term }}
                        </button>
                      }
                    </div>
                  </div>

                  <div class="space-y-2">
                    <p class="text-xs font-semibold uppercase tracking-wider text-warm-700 tabular-nums dark:text-warm-400">
                      {{ store.filteredPlaces().length }} lugares encontrados
                    </p>
                    @for (p of store.filteredPlaces().slice(0, 5); track p.id) {
                      <button
                        type="button"
                        (click)="store.selectPlace(p.id, false)"
                        class="flex min-h-[56px] w-full items-center justify-between gap-3 rounded-2xl border border-warm-200 bg-warm-100 px-4 py-3 text-left dark:border-warm-800 dark:bg-warm-900"
                      >
                        <div class="min-w-0">
                          <p class="truncate font-sora text-sm font-bold text-warm-1000 dark:text-warm-50">
                            {{ p.name }}
                          </p>
                          <p class="truncate text-xs text-warm-700 dark:text-warm-300">
                            {{ store.categoryMeta[p.category].label }} · {{ p.distanceMeters }} m
                          </p>
                        </div>
                        <span class="shrink-0 text-xs font-bold text-brand-700 dark:text-brand-400">Ver →</span>
                      </button>
                    }
                  </div>
                </div>

                <div class="grid shrink-0 grid-cols-2 gap-3 border-t border-warm-200 p-4 dark:border-warm-800">
                  <button
                    type="button"
                    (click)="store.clearAllFilters()"
                    class="min-h-[48px] rounded-2xl border border-warm-200 bg-warm-100 px-3 py-2 text-sm font-semibold text-warm-1000 dark:border-warm-800 dark:bg-warm-900 dark:text-warm-50"
                  >
                    Limpar
                  </button>
                  <button
                    type="button"
                    (click)="store.isSearchOpen.set(false)"
                    class="min-h-[48px] rounded-2xl bg-brand-700 px-3 py-2 text-sm font-semibold text-white dark:bg-brand-400 dark:text-warm-1000"
                  >
                    Ver no mapa
                  </button>
                </div>
              </div>
            </div>
          }

          <!-- Cartão / Sheet Contextual acima do Dock (sem cortar em telas curtas) -->
          @if (store.viewMode() === 'map' && !store.isSearchOpen() && !store.sheetExpanded()) {
            <div class="bottom-above-dock pointer-events-none absolute inset-x-4 z-30">
              @if (store.activeRoute()) {
                @if (store.selectedPlace(); as rp) {
                  <div class="pointer-events-auto max-h-[52dvh] space-y-3 overflow-y-auto overscroll-contain rounded-[28px] border border-warm-200 bg-white p-4 shadow-xl dark:border-warm-800 dark:bg-warm-950">
                    <div class="flex items-center justify-between gap-3">
                      <div class="min-w-0">
                        <span class="inline-block rounded-full bg-[#286A73]/15 px-3 py-1 text-xs font-bold text-[#286A73] tabular-nums dark:text-[#79C2D8]">
                          {{ store.activeRoute()!.etaLabel }} · {{ store.activeRoute()!.distanceMeters }} m
                        </span>
                        <h3 class="mt-1 truncate font-sora text-base font-bold text-warm-1000 dark:text-warm-50">
                          Indo para {{ rp.name }}
                        </h3>
                      </div>
                      <button
                        type="button"
                        (click)="store.activeRoute.set(null)"
                        aria-label="Encerrar rota"
                        class="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-warm-100 text-sm font-bold dark:bg-warm-900"
                      >
                        ✕
                      </button>
                    </div>
                    <div class="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        (click)="store.sheetExpanded.set(true)"
                        class="min-h-[48px] rounded-2xl border border-warm-200 bg-warm-100 px-3 py-2 text-center text-xs font-semibold leading-tight text-warm-1000 dark:border-warm-800 dark:bg-warm-900 dark:text-warm-50"
                      >
                        Ver ficha
                      </button>
                      <button
                        type="button"
                        (click)="store.activeRoute.set(null)"
                        class="min-h-[48px] rounded-2xl bg-warm-1000 px-3 py-2 text-center text-xs font-semibold leading-tight text-warm-150 dark:bg-warm-100 dark:text-warm-1000"
                      >
                        Encerrar rota
                      </button>
                    </div>
                  </div>
                }
              } @else {
                @if (store.selectedPlace(); as sp) {
                  <div class="pointer-events-auto max-h-[52dvh] space-y-3 overflow-y-auto overscroll-contain rounded-[28px] border border-warm-200 bg-white p-4 shadow-xl dark:border-warm-800 dark:bg-warm-950">
                    <div class="flex items-start justify-between gap-3">
                      <div class="min-w-0 space-y-1">
                        <div class="flex flex-wrap items-center gap-2">
                          <span class="inline-flex items-center gap-2 rounded-full bg-warm-100 px-3 py-1 text-xs font-semibold text-warm-1000 dark:bg-warm-900 dark:text-warm-50">
                            <span class="h-2 w-2 shrink-0 rounded-full" [style.backgroundColor]="store.categoryMeta[sp.category].color"></span>
                            {{ store.categoryMeta[sp.category].shortLabel }}
                          </span>
                          <span class="text-xs font-semibold text-warm-700 tabular-nums dark:text-warm-300">
                            {{ sp.distanceMeters }} m · ★ {{ sp.rating.toFixed(1).replace('.', ',') }}
                          </span>
                        </div>
                        <h3 class="truncate font-sora text-lg font-bold text-warm-1000 dark:text-warm-50">
                          {{ sp.name }}
                        </h3>
                      </div>
                      <button
                        type="button"
                        (click)="store.selectedPlaceId.set(null)"
                        aria-label="Fechar prévia"
                        class="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-warm-100 text-sm font-bold dark:bg-warm-900"
                      >
                        ✕
                      </button>
                    </div>
                    <p class="line-clamp-2 text-sm leading-6 text-warm-700 dark:text-warm-300">
                      {{ sp.shortDescription }}
                    </p>
                    <div class="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        (click)="store.startRouteTo(sp.id)"
                        class="min-h-[48px] rounded-2xl bg-brand-700 px-3 py-2 text-center text-sm font-semibold leading-tight text-white dark:bg-brand-400 dark:text-warm-1000"
                      >
                        Como chegar
                      </button>
                      <button
                        type="button"
                        (click)="store.sheetExpanded.set(true)"
                        class="min-h-[48px] rounded-2xl border border-warm-1000 px-3 py-2 text-center text-sm font-semibold leading-tight text-warm-1000 dark:border-warm-300 dark:text-warm-50"
                      >
                        Ver ficha
                      </button>
                    </div>
                  </div>
                } @else {
                  <div class="pointer-events-auto overflow-hidden rounded-[28px] border border-warm-200 bg-white shadow-xl dark:border-warm-800 dark:bg-warm-950">
                    <button
                      type="button"
                      (click)="store.nearbyOpen.set(!store.nearbyOpen())"
                      class="flex min-h-[56px] w-full items-center justify-between gap-3 px-4 py-3 text-left"
                    >
                      <div class="min-w-0">
                        <p class="truncate font-sora text-sm font-bold text-warm-1000 dark:text-warm-50">
                          Perto de você na Pequena África
                        </p>
                        <p class="truncate text-xs text-warm-700 tabular-nums dark:text-warm-300">
                          {{ store.filteredPlaces().length }} lugares no mapa · toque para explorar
                        </p>
                      </div>
                      <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-warm-100 text-xs font-bold dark:bg-warm-900">
                        {{ store.nearbyOpen() ? '↓' : '↑' }}
                      </span>
                    </button>

                    @if (store.nearbyOpen()) {
                      <div class="max-h-[42dvh] space-y-2 overflow-y-auto overscroll-contain border-t border-warm-200 p-4 dark:border-warm-800">
                        @for (p of store.filteredPlaces().slice(0, 8); track p.id) {
                          <button
                            type="button"
                            (click)="store.nearbyOpen.set(false); store.selectPlace(p.id, false)"
                            class="flex min-h-[56px] w-full items-center justify-between gap-3 rounded-2xl bg-warm-100 px-4 py-3 text-left dark:bg-warm-900"
                          >
                            <div class="min-w-0">
                              <p class="truncate font-sora text-sm font-semibold text-warm-1000 dark:text-warm-50">
                                {{ p.name }}
                              </p>
                              <p class="truncate text-xs text-warm-700 dark:text-warm-300">
                                {{ store.categoryMeta[p.category].label }} · {{ p.distanceMeters }} m
                              </p>
                            </div>
                            <span class="h-3 w-3 shrink-0 rounded-full" [style.backgroundColor]="store.categoryMeta[p.category].color"></span>
                          </button>
                        }
                      </div>
                    }
                  </div>
                }
              }
            </div>
          }
        </div>
      }

      <!-- ABA DESCOBRIR (Header sticky + rolagem suave + safe-area) -->
      @if (store.tab() === 'descobrir') {
        <div class="flex min-h-0 flex-1 flex-col overflow-hidden">
          <header class="pt-safe flex shrink-0 items-center justify-between border-b border-warm-200 bg-warm-50/95 px-4 pb-3 backdrop-blur-md dark:border-warm-800 dark:bg-warm-950/95">
            <div class="min-w-0">
              <p class="font-sora text-xs font-extrabold tracking-[-0.03em] text-brand-700 dark:text-brand-400">
                hubuntu
              </p>
              <h1 class="font-sora text-xl font-bold text-warm-1000 dark:text-warm-50">Descobrir</h1>
            </div>
            <button
              type="button"
              (click)="store.overlay.set('perfil')"
              [attr.aria-label]="auth.isAuthenticated() ? 'Abrir perfil' : 'Entrar ou criar conta'"
              class="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-warm-200 bg-white font-sora text-sm font-extrabold text-brand-700 dark:border-warm-800 dark:bg-warm-900 dark:text-brand-400"
            >
              @if (auth.currentUser(); as u) {
                @if (u.avatarDataUrl) {
                  <img [src]="u.avatarDataUrl" [alt]="u.name" class="h-full w-full object-cover" />
                } @else {
                  <span>{{ auth.initials() }}</span>
                }
              } @else {
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              }
            </button>
          </header>

          <div class="pb-dock-safe min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain px-4 pt-4">
            <section class="space-y-4">
              <h2 class="font-sora text-base font-bold text-warm-1000 dark:text-warm-50">Roteiros a pé</h2>
              <div class="space-y-4">
                @for (tour of store.tours; track tour.id) {
                  <article class="space-y-4 rounded-[28px] border border-warm-200 bg-white p-4 shadow-sm dark:border-warm-800 dark:bg-warm-900">
                    <div class="space-y-2">
                      <div class="flex flex-wrap items-center gap-2 text-xs font-semibold tabular-nums text-brand-700 dark:text-brand-400">
                        <span>{{ tour.durationLabel }}</span>
                        <span>·</span>
                        <span>{{ tour.distanceLabel }}</span>
                        <span>·</span>
                        <span>{{ tour.stops.length }} paradas</span>
                      </div>
                      <h3 class="font-sora text-lg font-bold text-warm-1000 dark:text-warm-50">
                        {{ tour.title }}
                      </h3>
                      <p class="font-literata text-sm leading-6 text-warm-700 dark:text-warm-300">
                        {{ tour.subtitle }}
                      </p>
                    </div>
                    <button
                      type="button"
                      (click)="store.activeTour.set(tour)"
                      class="min-h-[48px] w-full rounded-2xl bg-brand-700 px-4 py-3 text-sm font-semibold text-white dark:bg-brand-400 dark:text-warm-1000"
                    >
                      {{ store.isTourStarted(tour.id) ? 'Continuar roteiro' : 'Explorar roteiro' }}
                    </button>
                  </article>
                }
              </div>
            </section>

            <section class="space-y-4">
              <h2 class="font-sora text-base font-bold text-warm-1000 dark:text-warm-50">Memória & Novidades</h2>
              <div class="space-y-4">
                @for (story of store.stories; track story.id) {
                  <article class="space-y-3 rounded-[28px] border border-warm-200 bg-white p-4 dark:border-warm-800 dark:bg-warm-900">
                    <span class="inline-block rounded-full bg-warm-100 px-3 py-1 text-xs font-semibold text-brand-700 dark:bg-warm-950 dark:text-brand-400">
                      {{ story.tag }}
                    </span>
                    <h3 class="font-sora text-base font-bold text-warm-1000 dark:text-warm-50">
                      {{ story.title }}
                    </h3>
                    <p class="font-literata text-sm leading-6 text-warm-700 dark:text-warm-300">
                      {{ story.body }}
                    </p>
                    <button
                      type="button"
                      (click)="store.selectPlace(story.linkedPlaceId, true)"
                      class="min-h-[48px] w-full rounded-2xl border border-warm-200 bg-warm-100 px-4 py-3 text-xs font-semibold text-warm-1000 dark:border-warm-800 dark:bg-warm-950 dark:text-warm-50"
                    >
                      Ver lugar no mapa →
                    </button>
                  </article>
                }
              </div>
            </section>
          </div>
        </div>
      }

      <!-- ABA COMUNIDADE (Header sticky + rolagem suave + safe-area) -->
      @if (store.tab() === 'comunidade') {
        <div class="flex min-h-0 flex-1 flex-col overflow-hidden">
          <header class="pt-safe flex shrink-0 items-center justify-between gap-3 border-b border-warm-200 bg-warm-50/95 px-4 pb-3 backdrop-blur-md dark:border-warm-800 dark:bg-warm-950/95">
            <div class="min-w-0">
              <p class="font-sora text-xs font-extrabold tracking-[-0.03em] text-brand-700 dark:text-brand-400">
                hubuntu
              </p>
              <h1 class="font-sora text-xl font-bold text-warm-1000 dark:text-warm-50">Comunidade</h1>
            </div>
            <button
              type="button"
              (click)="store.openColaborar('negocio')"
              class="min-h-[48px] shrink-0 rounded-full bg-brand-700 px-4 text-xs font-semibold text-white dark:bg-brand-400 dark:text-warm-1000"
            >
              + Colaborar
            </button>
          </header>

          <div class="pb-dock-safe min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain px-4 pt-4">
            <div class="flex flex-wrap gap-2">
              @for (ef of eventFilters; track ef) {
                <button
                  type="button"
                  (click)="store.eventFilter.set(ef)"
                  class="min-h-[40px] rounded-full border px-4 py-2 text-xs font-semibold transition"
                  [class]="
                    store.eventFilter() === ef
                      ? 'border-warm-1000 bg-warm-1000 text-warm-150 dark:border-warm-100 dark:bg-warm-100 dark:text-warm-1000'
                      : 'border-warm-200 bg-white text-warm-1000 dark:border-warm-800 dark:bg-warm-900 dark:text-warm-50'
                  "
                >
                  {{ ef }}
                </button>
              }
            </div>

            <section class="space-y-4">
              <h2 class="font-sora text-base font-bold text-warm-1000 dark:text-warm-50">Agenda do território</h2>
              <div class="space-y-3">
                @for (ev of store.visibleEvents(); track ev.id) {
                  <article class="space-y-3 rounded-[28px] border border-warm-200 bg-white p-4 dark:border-warm-800 dark:bg-warm-900">
                    <span class="inline-block rounded-full bg-warm-100 px-3 py-1 text-xs font-semibold text-brand-700 dark:bg-warm-950 dark:text-brand-400">
                      {{ ev.dateLabel }}
                    </span>
                    <h3 class="font-sora text-base font-bold text-warm-1000 dark:text-warm-50">
                      {{ ev.title }}
                    </h3>
                    <p class="text-sm leading-6 text-warm-700 dark:text-warm-300">
                      {{ ev.description }}
                    </p>
                    <button
                      type="button"
                      (click)="store.selectPlace(ev.placeId, false)"
                      class="min-h-[48px] w-full rounded-2xl border border-warm-200 bg-warm-100 px-4 py-3 text-xs font-semibold text-warm-1000 dark:border-warm-800 dark:bg-warm-950 dark:text-warm-50"
                    >
                      Ver no mapa
                    </button>
                  </article>
                }
              </div>
            </section>

            <section class="space-y-4">
              <h2 class="font-sora text-base font-bold text-warm-1000 dark:text-warm-50">Projetos sociais</h2>
              <div class="space-y-3">
                @for (proj of store.socialProjects; track proj.id) {
                  <article class="space-y-2 rounded-[28px] border border-warm-200 bg-white p-4 dark:border-warm-800 dark:bg-warm-900">
                    <h3 class="font-sora text-base font-bold text-warm-1000 dark:text-warm-50">{{ proj.name }}</h3>
                    <p class="font-literata text-sm leading-6 text-warm-700 dark:text-warm-300">{{ proj.summary }}</p>
                    <p class="rounded-2xl bg-warm-100 p-3 text-xs font-medium text-warm-700 dark:bg-warm-950 dark:text-warm-300">
                      Como apoiar: {{ proj.howToSupport }}
                    </p>
                  </article>
                }
              </div>
            </section>
          </div>
        </div>
      }

      <!-- Bottom Tab Bar Nativo Flutuante (grid-cols-3 simétrico, ícones + labels, safe-area) -->
      @if (!store.isSearchOpen() && !store.sheetExpanded() && store.overlay() === 'none' && !store.activeTour()) {
        <nav
          aria-label="Navegação principal"
          [class]="'bottom-safe absolute inset-x-4 z-30 grid h-16 grid-cols-3 items-center gap-2 rounded-full p-2 shadow-xl ' + store.glassRegular()"
        >
          <button
            type="button"
            (click)="store.tab.set('mapa')"
            class="flex h-12 flex-col items-center justify-center gap-1 rounded-full px-2 transition"
            [class]="
              store.tab() === 'mapa'
                ? 'bg-warm-1000 text-warm-150 dark:bg-brand-400 dark:text-warm-1000'
                : 'text-warm-700 dark:text-warm-300'
            "
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6" />
              <line x1="8" y1="2" x2="8" y2="18" />
              <line x1="16" y1="6" x2="16" y2="22" />
            </svg>
            <span class="text-[11px] font-bold leading-none">Mapa</span>
          </button>

          <button
            type="button"
            (click)="store.tab.set('descobrir')"
            class="flex h-12 flex-col items-center justify-center gap-1 rounded-full px-2 transition"
            [class]="
              store.tab() === 'descobrir'
                ? 'bg-warm-1000 text-warm-150 dark:bg-brand-400 dark:text-warm-1000'
                : 'text-warm-700 dark:text-warm-300'
            "
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10" />
              <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
            </svg>
            <span class="text-[11px] font-bold leading-none">Descobrir</span>
          </button>

          <button
            type="button"
            (click)="store.tab.set('comunidade')"
            class="flex h-12 flex-col items-center justify-center gap-1 rounded-full px-2 transition"
            [class]="
              store.tab() === 'comunidade'
                ? 'bg-warm-1000 text-warm-150 dark:bg-brand-400 dark:text-warm-1000'
                : 'text-warm-700 dark:text-warm-300'
            "
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
            <span class="text-[11px] font-bold leading-none">Comunidade</span>
          </button>
        </nav>
      }

      <!-- Modais de Tela Cheia (com flex-col + h-full garantido pelos hosts) -->
      @if (store.sheetExpanded()) {
        @if (store.selectedPlace(); as fullPlace) {
          <div class="absolute inset-0 z-50 flex h-full w-full flex-col overflow-hidden bg-white dark:bg-warm-950">
            <app-place-detail
              [place]="fullPlace"
              (closed)="store.sheetExpanded.set(false)"
            />
          </div>
        }
      }

      @if (store.activeTour(); as tour) {
        <div class="absolute inset-0 z-50 flex h-full w-full flex-col overflow-hidden bg-white dark:bg-warm-950">
          <app-tour-detail-panel
            [tour]="tour"
            (closed)="store.activeTour.set(null)"
          />
        </div>
      }

      @if (store.overlay() === 'perfil') {
        <div class="absolute inset-0 z-50 flex h-full w-full flex-col overflow-hidden bg-white dark:bg-warm-950">
          <app-perfil-panel (closed)="store.overlay.set('none')" />
        </div>
      }

      @if (store.overlay() === 'menu') {
        <div class="absolute inset-0 z-50 flex h-full w-full flex-col overflow-hidden bg-white dark:bg-warm-950">
          <app-menu-panel (closed)="store.overlay.set('none')" />
        </div>
      }

      @if (store.overlay() === 'colaborar') {
        <div class="absolute inset-0 z-50 flex h-full w-full flex-col overflow-hidden bg-white dark:bg-warm-950">
          <app-colaborar-panel (closed)="store.overlay.set('none')" />
        </div>
      }
    </div>
  `,
})
export class MobileShellComponent {
  readonly store = inject(HubuntuStore);
  readonly auth = inject(AuthService);
  readonly eventFilters: Array<'Todos' | 'Hoje' | 'Fim de semana'> = [
    'Todos',
    'Hoje',
    'Fim de semana',
  ];
}
