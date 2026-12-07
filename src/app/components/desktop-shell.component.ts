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
 * Shell Desktop Cartográfico do hubuntu (≥ 1024px, Grid 8pt rigoroso):
 * - Rail de Navegação Esquerdo: 80px (10 × 8pt), botões 48×48px (h-12 w-12), padding 16px/24px
 * - Painel Mestre Lateral: 416px (52 × 8pt), superfície sólida quente para leitura editorial
 * - Palco de Mapa 3D/2D Vivo à Direita: flex-1 com controles flutuantes a 16px das bordas
 */
@Component({
  selector: 'app-desktop-shell',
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
    <div class="app-viewport flex overflow-hidden bg-warm-50 text-warm-1000 dark:bg-warm-950 dark:text-warm-50">
      <!-- 1. RAIL DE NAVEGAÇÃO ESQUERDO (w-20 = 80px) -->
      <aside
        aria-label="Navegação desktop"
        class="z-30 flex w-20 shrink-0 flex-col items-center justify-between border-r border-warm-200 bg-white px-4 py-6 dark:border-warm-800 dark:bg-warm-950"
      >
        <!-- Símbolo oficial hubuntu (Abraço + Pin) -->
        <button
          type="button"
          (click)="goHomeMap()"
          title="hubuntu · Centralizar Pequena África"
          aria-label="Voltar ao mapa inicial hubuntu"
          class="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-600 shadow-sm transition hover:scale-105"
        >
          <svg width="28" height="28" viewBox="0 0 80 80" fill="none">
            <path
              d="M40 10C24.536 10 12 22.536 12 38C12 56.5 34.4 69.2 38.7 71.5C39.5 71.9 40.5 71.9 41.3 71.5C45.6 69.2 68 56.5 68 38C68 22.536 55.464 10 40 10Z"
              fill="#F7EFE4"
            />
            <path
              d="M27 37C27 29.8 32.8 24 40 24C47.2 24 53 29.8 53 37C53 44.2 47.2 50 40 50"
              stroke="#D2491F"
              stroke-width="6"
              stroke-linecap="round"
            />
            <circle cx="40" cy="37" r="6" fill="#1C1512" />
          </svg>
        </button>

        <!-- Navegação Principal (alvos 48×48px, gap 12px) -->
        <nav class="flex flex-col items-center gap-3">
          <button
            type="button"
            (click)="selectTab('mapa')"
            title="Explorar Mapa"
            aria-label="Mapa"
            class="flex h-12 w-12 items-center justify-center rounded-2xl transition"
            [class]="
              store.overlay() === 'none' && !store.activeTour() && store.tab() === 'mapa'
                ? 'bg-warm-1000 text-warm-150 dark:bg-brand-400 dark:text-warm-1000'
                : 'text-warm-700 hover:bg-warm-100 dark:text-warm-300 dark:hover:bg-warm-900'
            "
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6" />
              <line x1="8" y1="2" x2="8" y2="18" />
              <line x1="16" y1="6" x2="16" y2="22" />
            </svg>
          </button>

          <button
            type="button"
            (click)="selectTab('descobrir')"
            title="Descobrir & Roteiros"
            aria-label="Descobrir"
            class="flex h-12 w-12 items-center justify-center rounded-2xl transition"
            [class]="
              store.overlay() === 'none' && !store.activeTour() && store.tab() === 'descobrir'
                ? 'bg-warm-1000 text-warm-150 dark:bg-brand-400 dark:text-warm-1000'
                : 'text-warm-700 hover:bg-warm-100 dark:text-warm-300 dark:hover:bg-warm-900'
            "
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10" />
              <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
            </svg>
          </button>

          <button
            type="button"
            (click)="selectTab('comunidade')"
            title="Comunidade & Agenda"
            aria-label="Comunidade"
            class="flex h-12 w-12 items-center justify-center rounded-2xl transition"
            [class]="
              store.overlay() === 'none' && !store.activeTour() && store.tab() === 'comunidade'
                ? 'bg-warm-1000 text-warm-150 dark:bg-brand-400 dark:text-warm-1000'
                : 'text-warm-700 hover:bg-warm-100 dark:text-warm-300 dark:hover:bg-warm-900'
            "
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </button>

          <button
            type="button"
            (click)="store.openColaborar('negocio')"
            title="Colaborar / Cadastrar negócio"
            aria-label="Colaborar"
            class="flex h-12 w-12 items-center justify-center rounded-2xl transition"
            [class]="
              store.overlay() === 'colaborar'
                ? 'bg-brand-700 text-white dark:bg-brand-400 dark:text-warm-1000'
                : 'border border-warm-200 text-brand-700 hover:bg-brand-100 dark:border-warm-800 dark:text-brand-400 dark:hover:bg-warm-900'
            "
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </button>
        </nav>

        <!-- Utilitários & Acessibilidade (alvos 48×48px, gap 8px) -->
        <div class="flex flex-col items-center gap-2">
          <button
            type="button"
            (click)="store.forceMobilePreview.set(true)"
            title="Pré-visualizar versão Mobile (393px)"
            aria-label="Pré-visualizar versão mobile"
            class="flex h-12 w-12 items-center justify-center rounded-2xl text-warm-700 transition hover:bg-warm-100 dark:text-warm-300 dark:hover:bg-warm-900"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="6" y="2" width="12" height="20" rx="3" />
              <line x1="12" y1="18" x2="12.01" y2="18" />
            </svg>
          </button>

          <button
            type="button"
            (click)="store.isDark.set(!store.isDark())"
            [title]="store.isDark() ? 'Alternar para modo claro' : 'Alternar para modo escuro'"
            aria-label="Alternar tema claro e escuro"
            class="flex h-12 w-12 items-center justify-center rounded-2xl text-warm-700 transition hover:bg-warm-100 dark:text-warm-300 dark:hover:bg-warm-900"
          >
            @if (store.isDark()) {
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
              </svg>
            } @else {
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            }
          </button>

          <button
            type="button"
            (click)="store.overlay.set(store.overlay() === 'menu' ? 'none' : 'menu')"
            title="História & Configurações"
            aria-label="História e configurações"
            class="flex h-12 w-12 items-center justify-center rounded-2xl transition"
            [class]="
              store.overlay() === 'menu'
                ? 'bg-warm-1000 text-warm-150 dark:bg-warm-100 dark:text-warm-1000'
                : 'text-warm-700 hover:bg-warm-100 dark:text-warm-300 dark:hover:bg-warm-900'
            "
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
          </button>

          <button
            type="button"
            (click)="store.overlay.set(store.overlay() === 'perfil' ? 'none' : 'perfil')"
            [title]="auth.currentUser() ? 'Perfil · ' + auth.currentUser()!.name : 'Entrar ou criar conta'"
            [attr.aria-label]="auth.isAuthenticated() ? 'Abrir perfil' : 'Entrar ou criar conta'"
            class="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full font-sora text-sm font-extrabold transition"
            [class]="
              store.overlay() === 'perfil'
                ? 'ring-2 ring-brand-700 bg-brand-700 text-white dark:ring-brand-400 dark:bg-brand-400 dark:text-warm-1000'
                : 'bg-brand-100 text-brand-700 hover:bg-brand-600 hover:text-white dark:bg-brand-600/25 dark:text-brand-400'
            "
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
      </aside>

      <!-- 2. PAINEL MESTRE LATERAL (w-[416px] = 52 × 8pt) -->
      <section class="z-20 flex h-full w-[416px] shrink-0 flex-col overflow-hidden border-r border-warm-200 bg-warm-50 dark:border-warm-800 dark:bg-warm-950">
        @if (store.overlay() === 'perfil') {
          <app-perfil-panel (closed)="store.overlay.set('none')" />
        } @else if (store.overlay() === 'menu') {
          <app-menu-panel (closed)="store.overlay.set('none')" />
        } @else if (store.overlay() === 'colaborar') {
          <app-colaborar-panel (closed)="store.overlay.set('none')" />
        } @else {
          @if (store.activeTour(); as tour) {
            <app-tour-detail-panel
              [tour]="tour"
              (closed)="store.activeTour.set(null)"
            />
          } @else {
            <!-- ABA MAPA: Ficha do Lugar ou Lista Exploradora -->
            @if (store.tab() === 'mapa') {
              @if (store.selectedPlace(); as place) {
                <app-place-detail
                  [place]="place"
                  (closed)="store.selectedPlaceId.set(null); store.activeRoute.set(null)"
                />
              } @else {
                <div class="flex h-full flex-col">
                  <!-- Cabeçalho Explorador (p-6 = 24px, space-y-4 = 16px) -->
                  <div class="space-y-4 border-b border-warm-200 bg-white p-6 dark:border-warm-800 dark:bg-warm-950">
                    <div class="flex items-baseline justify-between">
                      <div>
                        <h1 class="font-sora text-2xl font-extrabold tracking-[-0.03em] text-warm-1000 dark:text-warm-150">
                          hubuntu
                        </h1>
                        <p class="text-xs font-medium text-warm-700 dark:text-warm-300">
                          Pequena África · Saúde, Gamboa & Santo Cristo
                        </p>
                      </div>
                      <span class="rounded-full bg-warm-100 px-3 py-1 text-xs font-semibold tabular-nums text-warm-1000 dark:bg-warm-900 dark:text-warm-50">
                        {{ store.filteredPlaces().length }} lugares
                      </span>
                    </div>

                    <!-- Busca (h-12 = 48px) -->
                    <div class="relative">
                      <input
                        type="text"
                        [ngModel]="store.query()"
                        (ngModelChange)="store.query.set($event)"
                        placeholder="Buscar lugares, comidas, histórias..."
                        class="h-12 w-full rounded-2xl border border-warm-200 bg-warm-100 pl-4 pr-12 text-sm text-warm-1000 outline-none transition focus:border-brand-600 dark:border-warm-800 dark:bg-warm-900 dark:text-warm-50"
                      />
                      @if (store.query()) {
                        <button
                          type="button"
                          (click)="store.query.set('')"
                          aria-label="Limpar busca"
                          class="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-warm-700 hover:bg-warm-200 dark:text-warm-300 dark:hover:bg-warm-800"
                        >
                          ✕
                        </button>
                      }
                    </div>

                    <!-- Chips de Categoria (min-h 40px, gap 8px) -->
                    <div class="flex flex-wrap gap-2">
                      @for (cat of store.categories; track cat) {
                        <button
                          type="button"
                          (click)="store.toggleCategory(cat)"
                          class="flex min-h-[40px] items-center gap-2 rounded-full border px-3 text-xs font-semibold transition"
                          [class]="
                            store.selectedCategory() === cat
                              ? 'border-warm-1000 bg-warm-1000 text-warm-150 dark:border-warm-100 dark:bg-warm-100 dark:text-warm-1000'
                              : 'border-warm-200 bg-warm-100 text-warm-1000 hover:border-warm-400 dark:border-warm-800 dark:bg-warm-900 dark:text-warm-50'
                          "
                        >
                          <span class="h-2 w-2 rounded-full" [style.backgroundColor]="store.categoryMeta[cat].color"></span>
                          {{ store.categoryMeta[cat].shortLabel }}
                        </button>
                      }
                    </div>

                    <!-- Filtros rápidos -->
                    <div class="flex flex-wrap items-center gap-2">
                      @for (f of store.filters; track f) {
                        <button
                          type="button"
                          (click)="store.toggleFilter(f)"
                          class="min-h-[40px] rounded-full border px-3 text-xs font-semibold transition"
                          [class]="
                            store.activeFilters().includes(f)
                              ? 'border-brand-700 bg-brand-700 text-white dark:border-brand-400 dark:bg-brand-400 dark:text-warm-1000'
                              : 'border-warm-200 bg-white text-warm-700 hover:border-warm-400 dark:border-warm-800 dark:bg-warm-900 dark:text-warm-300'
                          "
                        >
                          {{ store.filterMeta[f].label }}
                        </button>
                      }
                      @if (store.hasFilters()) {
                        <button
                          type="button"
                          (click)="store.clearAllFilters()"
                          class="ml-auto text-xs font-bold text-brand-700 hover:underline dark:text-brand-400"
                        >
                          Limpar tudo
                        </button>
                      }
                    </div>
                  </div>

                  <!-- Lista de Lugares (p-4 = 16px, space-y-3 = 12px) -->
                  <div class="flex-1 space-y-3 overflow-y-auto p-4">
                    @if (store.filteredPlaces().length === 0) {
                      <div class="space-y-4 rounded-2xl border border-warm-200 bg-white p-6 text-center dark:border-warm-800 dark:bg-warm-900">
                        <p class="font-sora text-base font-bold text-warm-1000 dark:text-warm-50">
                          Nenhum lugar encontrado
                        </p>
                        <p class="text-sm leading-6 text-warm-700 dark:text-warm-300">
                          Nenhum ponto corresponde à combinação atual de busca e filtros.
                        </p>
                        <button
                          type="button"
                          (click)="store.clearAllFilters()"
                          class="min-h-[48px] w-full rounded-full bg-brand-700 px-4 text-sm font-semibold text-white dark:bg-brand-400 dark:text-warm-1000"
                        >
                          Limpar filtros
                        </button>
                      </div>
                    } @else {
                      @for (p of store.filteredPlaces(); track p.id) {
                        <article
                          (click)="store.selectPlace(p.id, false)"
                          class="cursor-pointer space-y-3 rounded-2xl border border-warm-200 bg-white p-4 transition hover:border-brand-600 hover:shadow-md dark:border-warm-800 dark:bg-warm-900"
                        >
                          <div class="flex items-start justify-between gap-3">
                            <div class="min-w-0 space-y-1">
                              <div class="flex items-center gap-2">
                                <span class="h-2 w-2 rounded-full" [style.backgroundColor]="store.categoryMeta[p.category].color"></span>
                                <span class="text-xs font-semibold text-warm-700 dark:text-warm-300">
                                  {{ store.categoryMeta[p.category].label }}
                                </span>
                              </div>
                              <h3 class="truncate font-sora text-base font-bold text-warm-1000 dark:text-warm-50">
                                {{ p.name }}
                              </h3>
                            </div>
                            <span
                              class="shrink-0 rounded-full px-2 py-1 text-xs font-semibold"
                              [class]="p.isOpenNow ? 'bg-[#3B6F4E]/15 text-[#3B6F4E] dark:text-[#7ED19D]' : 'bg-warm-100 text-warm-700 dark:bg-warm-950 dark:text-warm-400'"
                            >
                              {{ p.isOpenNow ? 'Aberto' : 'Fechado' }}
                            </span>
                          </div>

                          <p class="line-clamp-2 text-sm leading-6 text-warm-700 dark:text-warm-300">
                            {{ p.shortDescription }}
                          </p>

                          <div class="flex items-center justify-between gap-2 pt-1">
                            <span class="text-xs font-medium text-warm-700 tabular-nums dark:text-warm-400">
                              ★ {{ p.rating.toFixed(1).replace('.', ',') }} · {{ p.distanceMeters }} m
                            </span>
                            <button
                              type="button"
                              (click)="$event.stopPropagation(); store.startRouteTo(p.id)"
                              class="min-h-[40px] rounded-full bg-warm-100 px-4 text-xs font-semibold text-warm-1000 transition hover:bg-brand-700 hover:text-white dark:bg-warm-950 dark:text-warm-50 dark:hover:bg-brand-400 dark:hover:text-warm-1000"
                            >
                              Como chegar →
                            </button>
                          </div>
                        </article>
                      }
                    }
                  </div>
                </div>
              }
            }

            <!-- ABA DESCOBRIR DESKTOP -->
            @if (store.tab() === 'descobrir') {
              <div class="flex-1 space-y-6 overflow-y-auto p-6">
                <div>
                  <p class="font-sora text-sm font-extrabold tracking-[-0.03em] text-brand-700 dark:text-brand-400">
                    hubuntu
                  </p>
                  <h1 class="font-sora text-2xl font-bold text-warm-1000 dark:text-warm-50">Descobrir</h1>
                  <p class="mt-1 text-sm text-warm-700 dark:text-warm-300">
                    Caminhadas guiadas e narrativas vivas da Pequena África.
                  </p>
                </div>

                <section class="space-y-4">
                  <h2 class="font-sora text-base font-bold text-warm-1000 dark:text-warm-50">Roteiros a pé</h2>
                  @for (tour of store.tours; track tour.id) {
                    <article class="space-y-4 rounded-2xl border border-warm-200 bg-white p-4 dark:border-warm-800 dark:bg-warm-900">
                      <div class="space-y-2">
                        <p class="text-xs font-semibold tabular-nums text-brand-700 dark:text-brand-400">
                          {{ tour.durationLabel }} · {{ tour.distanceLabel }} · {{ tour.stops.length }} paradas
                        </p>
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
                        class="min-h-[48px] w-full rounded-full bg-brand-700 px-4 text-sm font-semibold text-white dark:bg-brand-400 dark:text-warm-1000"
                      >
                        {{ store.isTourStarted(tour.id) ? 'Continuar roteiro' : 'Abrir roteiro ao lado do mapa' }}
                      </button>
                    </article>
                  }
                </section>

                <section class="space-y-4">
                  <h2 class="font-sora text-base font-bold text-warm-1000 dark:text-warm-50">Memória & Matérias</h2>
                  @for (story of store.stories; track story.id) {
                    <article class="space-y-3 rounded-2xl border border-warm-200 bg-white p-4 dark:border-warm-800 dark:bg-warm-900">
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
                        (click)="store.selectPlace(story.linkedPlaceId, false)"
                        class="min-h-[48px] w-full rounded-full border border-warm-200 bg-warm-100 px-4 text-xs font-semibold text-warm-1000 dark:border-warm-800 dark:bg-warm-950 dark:text-warm-50"
                      >
                        Localizar no mapa →
                      </button>
                    </article>
                  }
                </section>
              </div>
            }

            <!-- ABA COMUNIDADE DESKTOP -->
            @if (store.tab() === 'comunidade') {
              <div class="flex-1 space-y-6 overflow-y-auto p-6">
                <div class="flex items-start justify-between gap-3">
                  <div>
                    <p class="font-sora text-sm font-extrabold tracking-[-0.03em] text-brand-700 dark:text-brand-400">
                      hubuntu
                    </p>
                    <h1 class="font-sora text-2xl font-bold text-warm-1000 dark:text-warm-50">Comunidade</h1>
                  </div>
                  <button
                    type="button"
                    (click)="store.openColaborar('negocio')"
                    class="min-h-[48px] rounded-full bg-brand-700 px-4 text-xs font-semibold text-white dark:bg-brand-400 dark:text-warm-1000"
                  >
                    + Colaborar
                  </button>
                </div>

                <div class="flex gap-2">
                  @for (ef of eventFilters; track ef) {
                    <button
                      type="button"
                      (click)="store.eventFilter.set(ef)"
                      class="min-h-[40px] rounded-full border px-4 text-xs font-semibold transition"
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

                <section class="space-y-3">
                  <h2 class="font-sora text-base font-bold text-warm-1000 dark:text-warm-50">Agenda do território</h2>
                  @for (ev of store.visibleEvents(); track ev.id) {
                    <article class="space-y-3 rounded-2xl border border-warm-200 bg-white p-4 dark:border-warm-800 dark:bg-warm-900">
                      <span class="inline-block rounded-full bg-warm-100 px-3 py-1 text-xs font-semibold text-brand-700 dark:bg-warm-950 dark:text-brand-400">
                        {{ ev.dateLabel }}
                      </span>
                      <h3 class="font-sora text-base font-bold text-warm-1000 dark:text-warm-50">
                        {{ ev.title }}
                      </h3>
                      <p class="text-sm leading-6 text-warm-700 dark:text-warm-300">{{ ev.description }}</p>
                      <button
                        type="button"
                        (click)="store.selectPlace(ev.placeId, false)"
                        class="min-h-[48px] w-full rounded-full border border-warm-200 bg-warm-100 px-4 text-xs font-semibold text-warm-1000 dark:border-warm-800 dark:bg-warm-950 dark:text-warm-50"
                      >
                        Destacar no mapa →
                      </button>
                    </article>
                  }
                </section>

                <section class="space-y-3">
                  <h2 class="font-sora text-base font-bold text-warm-1000 dark:text-warm-50">Projetos sociais</h2>
                  @for (proj of store.socialProjects; track proj.id) {
                    <article class="space-y-2 rounded-2xl border border-warm-200 bg-white p-4 dark:border-warm-800 dark:bg-warm-900">
                      <h3 class="font-sora text-base font-bold text-warm-1000 dark:text-warm-50">{{ proj.name }}</h3>
                      <p class="font-literata text-sm leading-6 text-warm-700 dark:text-warm-300">{{ proj.summary }}</p>
                      <p class="rounded-2xl bg-warm-100 p-3 text-xs font-medium text-warm-700 dark:bg-warm-950 dark:text-warm-300">
                        Como apoiar: {{ proj.howToSupport }}
                      </p>
                    </article>
                  }
                </section>
              </div>
            }
          }
        }
      </section>

      <!-- 3. PALCO DE MAPA 3D/2D VIVO À DIREITA (flex-1) -->
      <main class="relative flex-1 overflow-hidden">
        <app-map-canvas [controlsTopOffset]="16" [showLegend]="true" />

        <!-- Pílula Glass de Status no Canto Superior Esquerdo (margem 16px) -->
        <div class="pointer-events-none absolute left-4 top-4 z-30 flex flex-wrap items-center gap-2">
          @if (store.activeRoute()) {
            @if (store.selectedPlace(); as dest) {
              <div [class]="'pointer-events-auto flex min-h-[48px] items-center gap-3 rounded-full px-4 py-2 shadow-lg ' + store.glassRegular()">
                <span class="h-2 w-2 rounded-full bg-[#286A73]"></span>
                <span class="text-xs font-bold tabular-nums text-warm-1000 dark:text-warm-50">
                  Rota para {{ dest.name }} · {{ store.activeRoute()!.etaLabel }} ({{ store.activeRoute()!.distanceMeters }} m)
                </span>
                <button
                  type="button"
                  (click)="store.activeRoute.set(null)"
                  class="min-h-[40px] rounded-full bg-warm-1000 px-4 text-xs font-semibold text-warm-150 dark:bg-warm-100 dark:text-warm-1000"
                >
                  Encerrar
                </button>
              </div>
            }
          } @else {
            <div [class]="'pointer-events-auto flex min-h-[48px] items-center gap-3 rounded-full px-4 py-2 shadow-lg ' + store.glassRegular()">
              <span class="font-sora text-sm font-extrabold tracking-[-0.03em] text-warm-1000 dark:text-warm-150">
                hubuntu
              </span>
              <span class="h-4 w-px bg-warm-300 dark:bg-warm-700"></span>
              <span class="text-xs font-semibold tabular-nums text-warm-700 dark:text-warm-300">
                Pequena África · {{ store.mapMode().toUpperCase() }} · {{ store.filteredPlaces().length }} pins
              </span>
              @if (store.isOffline()) {
                <span class="rounded-full bg-[#3B6F4E]/15 px-3 py-1 text-xs font-semibold text-[#3B6F4E] dark:text-[#7ED19D]">
                  Offline pronto
                </span>
              }
            </div>
          }
        </div>
      </main>
    </div>
  `,
})
export class DesktopShellComponent {
  readonly store = inject(HubuntuStore);
  readonly auth = inject(AuthService);
  readonly eventFilters: Array<'Todos' | 'Hoje' | 'Fim de semana'> = [
    'Todos',
    'Hoje',
    'Fim de semana',
  ];

  goHomeMap() {
    this.store.overlay.set('none');
    this.store.activeTour.set(null);
    this.store.tab.set('mapa');
    this.store.recenterMap();
  }

  selectTab(tab: 'mapa' | 'descobrir' | 'comunidade') {
    this.store.overlay.set('none');
    this.store.activeTour.set(null);
    this.store.tab.set(tab);
  }
}
