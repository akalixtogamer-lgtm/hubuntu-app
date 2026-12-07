import { CommonModule } from '@angular/common';
import { Component, inject, input, output } from '@angular/core';
import { Place } from '../data/hubuntu.data';
import { HubuntuStore } from '../state/hubuntu.store';

/**
 * Ficha Editorial Completa do Lugar (reutilizada no Bottom Sheet Mobile e no Painel Lateral Desktop).
 * Segue estritamente o grid 8pt (p-4=16px, p-6=24px, gap-4=16px, gap-6=24px),
 * raios concêntricos (28px externo - 12px padding = 16px interno) e alvos mínimos de 48×48px.
 */
@Component({
  selector: 'app-place-detail',
  standalone: true,
  imports: [CommonModule],
  host: { class: 'block h-full w-full min-h-0' },
  template: `
    <div class="flex h-full min-h-0 w-full flex-col bg-white dark:bg-warm-950">
      <div class="pt-safe flex shrink-0 items-center justify-between border-b border-warm-200 px-4 pb-3 dark:border-warm-800">
        <span class="font-sora text-sm font-semibold text-warm-700 dark:text-warm-300">
          Ficha do lugar
        </span>
        <button
          type="button"
          (click)="closed.emit()"
          aria-label="Fechar ficha"
          class="flex h-12 w-12 items-center justify-center rounded-full bg-warm-100 text-sm font-bold text-warm-1000 dark:bg-warm-900 dark:text-warm-50"
        >
          ✕
        </button>
      </div>

      <div class="pb-safe min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain p-4 sm:p-6">
        <!-- Capa 16:9 com raio 16px -->
        <div
          class="relative h-48 w-full overflow-hidden rounded-2xl"
          [style.backgroundColor]="store.coverBg(place().artworkSeed)"
        >
          <svg viewBox="0 0 361 200" preserveAspectRatio="xMidYMid slice" class="h-full w-full">
            <circle cx="78" cy="118" r="74" [attr.fill]="store.coverCircle(place().artworkSeed)" />
            <path d="M150 200 L232 44 L314 200 Z" fill="#1C1512" />
            <path d="M236 200 L300 78 L364 200 Z" fill="#F7EFE4" />
            <rect x="0" y="0" width="361" height="16" fill="#1C1512" />
            <circle cx="78" cy="118" r="34" fill="#F7EFE4" />
            <circle cx="78" cy="118" r="14" fill="#1C1512" />
          </svg>
          <span class="absolute bottom-3 right-3 rounded-full bg-[#1C1512]/80 px-3 py-1 text-xs font-semibold text-white tabular-nums">
            1/{{ place().galleryCount }}
          </span>
        </div>

        @if (store.notice()) {
          <div class="flex items-center justify-between gap-3 rounded-2xl border border-warm-200 bg-warm-100 px-4 py-3 text-xs font-medium text-warm-1000 dark:border-warm-800 dark:bg-warm-900 dark:text-warm-50">
            <span>{{ store.notice() }}</span>
            <button type="button" (click)="store.notice.set(null)" class="font-bold">✕</button>
          </div>
        }

        <!-- Identidade do lugar -->
        <div class="space-y-3">
          <h2 class="font-sora text-2xl font-bold leading-8 tracking-tight text-warm-1000 dark:text-warm-50">
            {{ place().name }}
          </h2>
          <div class="flex flex-wrap items-center gap-2">
            <span class="rounded-full bg-warm-100 px-3 py-1 text-xs font-semibold text-warm-1000 dark:bg-warm-900 dark:text-warm-50">
              {{ store.categoryMeta[place().category].label }}
            </span>
            <span
              class="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold"
              [class]="place().isOpenNow ? 'bg-[#3B6F4E]/15 text-[#3B6F4E] dark:text-[#7ED19D]' : 'bg-warm-100 text-warm-700 dark:bg-warm-900 dark:text-warm-300'"
            >
              <span class="h-2 w-2 rounded-full" [class]="place().isOpenNow ? 'bg-[#3B6F4E]' : 'bg-warm-400'"></span>
              {{ place().isOpenNow ? 'Aberto agora' : 'Fechado' }}
            </span>
            @if (place().isAccessible) {
              <span class="rounded-full bg-[#28647A]/15 px-3 py-1 text-xs font-semibold text-[#28647A] dark:text-[#79C2D8]">
                Acessível
              </span>
            }
          </div>
          <p class="text-xs font-medium text-warm-700 tabular-nums dark:text-warm-300">
            ★ {{ place().rating.toFixed(1).replace('.', ',') }} ({{ place().reviewCount }} avaliações) · {{ place().distanceMeters }} m
          </p>
        </div>

        <!-- CTAs principais (altura mínima 48px, texto sem corte em telas estreitas) -->
        <div class="grid grid-cols-2 gap-3">
          <button
            type="button"
            (click)="store.startRouteTo(place().id)"
            class="flex min-h-[48px] items-center justify-center rounded-full bg-brand-700 px-3 py-2 text-center text-sm font-semibold leading-tight text-white transition active:scale-[0.98] dark:bg-brand-400 dark:text-warm-1000"
          >
            Como chegar
          </button>
          <button
            type="button"
            (click)="store.openContact(place())"
            class="flex min-h-[48px] items-center justify-center rounded-full border border-warm-1000 px-3 py-2 text-center text-sm font-semibold leading-tight text-warm-1000 transition active:scale-[0.98] dark:border-warm-300 dark:text-warm-50"
          >
            Contato
          </button>
        </div>

        <!-- Ações rápidas (empilhamento limpo para não cortar em 320-375px) -->
        <div class="grid grid-cols-3 gap-2">
          <button
            type="button"
            (click)="store.toggleSaved(place().id)"
            class="flex min-h-[56px] flex-col items-center justify-center gap-1 rounded-2xl border border-warm-200 px-2 py-2 text-xs font-semibold leading-none dark:border-warm-800"
            [class]="store.savedIds().includes(place().id) ? 'bg-brand-100 text-brand-700 dark:bg-brand-600/25 dark:text-brand-400' : 'bg-warm-100 text-warm-1000 dark:bg-warm-900 dark:text-warm-50'"
          >
            <span class="text-sm">{{ store.savedIds().includes(place().id) ? '♥' : '♡' }}</span>
            <span>{{ store.savedIds().includes(place().id) ? 'Salvo' : 'Salvar' }}</span>
          </button>
          <button
            type="button"
            (click)="store.toggleWant(place().id)"
            class="flex min-h-[56px] flex-col items-center justify-center gap-1 rounded-2xl border border-warm-200 px-2 py-2 text-xs font-semibold leading-none dark:border-warm-800"
            [class]="store.wantIds().includes(place().id) ? 'bg-brand-100 text-brand-700 dark:bg-brand-600/25 dark:text-brand-400' : 'bg-warm-100 text-warm-1000 dark:bg-warm-900 dark:text-warm-50'"
          >
            <span class="text-sm">{{ store.wantIds().includes(place().id) ? '★' : '☆' }}</span>
            <span>Quero ir</span>
          </button>
          <button
            type="button"
            (click)="store.sharePlace(place())"
            class="flex min-h-[56px] flex-col items-center justify-center gap-1 rounded-2xl border border-warm-200 bg-warm-100 px-2 py-2 text-xs font-semibold leading-none text-warm-1000 dark:border-warm-800 dark:bg-warm-900 dark:text-warm-50"
          >
            <span class="text-sm">↗</span>
            <span>Enviar</span>
          </button>
        </div>

        <!-- A história (Literata) -->
        <section class="space-y-2">
          <h3 class="font-sora text-base font-semibold text-warm-1000 dark:text-warm-50">A história</h3>
          <p class="font-literata text-base leading-7 text-warm-700 dark:text-warm-300">
            {{ place().history }}
          </p>
        </section>

        <!-- O que oferece -->
        <section class="space-y-3">
          <h3 class="font-sora text-base font-semibold text-warm-1000 dark:text-warm-50">O que oferece</h3>
          <div class="flex flex-wrap gap-2">
            @for (item of place().offerings; track item) {
              <span class="rounded-full bg-warm-100 px-4 py-2 text-xs font-semibold text-warm-1000 dark:bg-warm-900 dark:text-warm-50">
                {{ item }}
              </span>
            }
          </div>
        </section>

        <!-- Horário e contato -->
        <section class="space-y-3">
          <h3 class="font-sora text-base font-semibold text-warm-1000 dark:text-warm-50">Horário e contato</h3>
          <div class="divide-y divide-warm-200 rounded-2xl border border-warm-200 bg-warm-100 px-4 text-sm text-warm-1000 dark:divide-warm-800 dark:border-warm-800 dark:bg-warm-900 dark:text-warm-50">
            <div class="py-3">🕒 {{ place().schedule }}</div>
            <div class="py-3">📍 {{ place().address }}</div>
            @if (place().instagram) {
              <div class="py-3 font-medium text-brand-700 dark:text-brand-400">
                Instagram {{ place().instagram }}
              </div>
            }
            @if (place().phone) {
              <div class="py-3 font-medium text-brand-700 tabular-nums dark:text-brand-400">
                {{ place().phone }}
              </div>
            }
          </div>
        </section>

        <button
          type="button"
          (click)="store.openColaborar('correcao', place().name)"
          class="min-h-[48px] w-full text-center text-xs font-semibold text-[#68594E] hover:underline dark:text-warm-400"
        >
          Sugerir correção de horário ou endereço
        </button>
      </div>
    </div>
  `,
})
export class PlaceDetailComponent {
  readonly store = inject(HubuntuStore);
  place = input.required<Place>();
  closed = output<void>();
}
