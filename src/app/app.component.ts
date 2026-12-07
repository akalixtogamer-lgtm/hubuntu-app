import { CommonModule } from '@angular/common';
import { Component, inject, NgZone, OnDestroy, OnInit, signal } from '@angular/core';
import { DesktopShellComponent } from './components/desktop-shell.component';
import { MobileShellComponent } from './components/mobile-shell.component';
import { AuthService } from './state/auth.service';
import { HubuntuStore } from './state/hubuntu.store';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, MobileShellComponent, DesktopShellComponent],
  host: { class: 'block h-full w-full min-h-0' },
  template: `
    <!-- 1. SPLASH -->
    @if (store.stage() === 'splash') {
      <div
        (click)="store.stage.set('welcome')"
        class="app-viewport flex cursor-pointer flex-col items-center justify-center gap-6 bg-brand-600 p-6 text-center text-warm-150"
      >
        <div class="flex h-24 w-24 items-center justify-center rounded-[28px] bg-warm-150 shadow-2xl">
          <svg width="56" height="56" viewBox="0 0 80 80" fill="none" aria-hidden="true">
            <path
              d="M40 10C24.536 10 12 22.536 12 38C12 56.5 34.4 69.2 38.7 71.5C39.5 71.9 40.5 71.9 41.3 71.5C45.6 69.2 68 56.5 68 38C68 22.536 55.464 10 40 10Z"
              fill="#D2491F"
            />
            <path
              d="M27 37C27 29.8 32.8 24 40 24C47.2 24 53 29.8 53 37C53 44.2 47.2 50 40 50"
              stroke="#F7EFE4"
              stroke-width="6"
              stroke-linecap="round"
            />
            <circle cx="40" cy="37" r="6" fill="#1C1512" />
          </svg>
        </div>

        <div class="space-y-2">
          <h1 class="font-sora text-4xl font-extrabold tracking-[-0.03em] text-warm-150">
            hubuntu
          </h1>
          <p class="font-literata text-base text-warm-150/90">
            Memória, cultura e negócios afro na Pequena África
          </p>
        </div>
      </div>
    }

    <!-- 2. BOAS-VINDAS (Mobile nativo com rolagem segura / Desktop split card centralizado) -->
    @if (store.stage() === 'welcome') {
      <div class="app-viewport overflow-y-auto bg-warm-50 dark:bg-warm-950 lg:flex lg:items-center lg:justify-center lg:bg-warm-100 lg:p-12">
        <div class="mx-auto flex min-h-full w-full max-w-5xl flex-col bg-white dark:bg-warm-900 lg:min-h-0 lg:grid lg:grid-cols-2 lg:overflow-hidden lg:rounded-[28px] lg:border lg:border-warm-200 lg:shadow-2xl lg:dark:border-warm-800">
          <!-- Visual 3D da Pequena África -->
          <div class="relative h-56 w-full shrink-0 bg-warm-950 sm:h-64 lg:h-auto lg:min-h-[540px]">
            <img
              src="pequena-africa-3d.jpg"
              alt="Mapa ilustrado da Pequena África"
              class="h-full w-full object-cover"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-[#1C1512]/85 via-[#1C1512]/25 to-transparent"></div>
            <div class="absolute bottom-4 left-4 right-4 space-y-2 text-warm-150 lg:bottom-6 lg:left-6 lg:right-6">
              <span class="inline-block rounded-full bg-brand-600 px-3 py-1 text-xs font-semibold text-white">
                Saúde · Gamboa · Santo Cristo
              </span>
              <p class="font-sora text-lg font-bold leading-6 lg:text-xl lg:leading-7">
                Caminhe por séculos de história viva no Rio de Janeiro.
              </p>
            </div>
          </div>

          <!-- Conteúdo Editorial (p-4/p-6/lg:p-12, gap-6, CTAs 48px sem corte) -->
          <div class="pb-safe flex flex-1 flex-col justify-between gap-6 p-6 lg:p-12">
            <div class="space-y-4 lg:space-y-6">
              <div class="flex items-center gap-3">
                <div class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-600">
                  <svg width="28" height="28" viewBox="0 0 80 80" fill="none" aria-hidden="true">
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
                </div>
                <span class="font-sora text-2xl font-extrabold tracking-[-0.03em] text-warm-1000 dark:text-warm-150">
                  hubuntu
                </span>
              </div>

              <div class="space-y-2">
                <h1 class="font-sora text-2xl font-bold leading-tight text-warm-1000 dark:text-warm-50 lg:text-3xl">
                  Explore a Pequena África em mapa 3D e 2D
                </h1>
                <p class="font-literata text-sm leading-6 text-warm-700 dark:text-warm-300 lg:text-base lg:leading-7">
                  Descubra marcos históricos, restaurantes de axé, ateliês afroempreendedores, roteiros a pé e eventos da comunidade em um guia construído junto com o território.
                </p>
              </div>

              <div class="grid grid-cols-2 gap-3">
                <div class="rounded-2xl bg-warm-100 p-4 dark:bg-warm-950">
                  <p class="font-sora text-lg font-bold tabular-nums text-brand-700 dark:text-brand-400">12+</p>
                  <p class="text-xs font-medium text-warm-700 dark:text-warm-300">Pontos curados</p>
                </div>
                <div class="rounded-2xl bg-warm-100 p-4 dark:bg-warm-950">
                  <p class="font-sora text-lg font-bold text-brand-700 dark:text-brand-400">3D & 2D</p>
                  <p class="text-xs font-medium text-warm-700 dark:text-warm-300">Ruas reais</p>
                </div>
              </div>
            </div>

            <div class="space-y-3 pt-2">
              @if (auth.currentUser(); as user) {
                <button
                  type="button"
                  (click)="store.stage.set('app')"
                  class="min-h-[48px] w-full rounded-full bg-brand-700 px-6 py-3 text-sm font-semibold text-white transition active:scale-[0.98] dark:bg-brand-400 dark:text-warm-1000"
                >
                  Continuar como {{ user.name }}
                </button>
              } @else {
                <button
                  type="button"
                  (click)="openAuthFromWelcome()"
                  class="min-h-[48px] w-full rounded-full bg-brand-700 px-6 py-3 text-sm font-semibold text-white transition active:scale-[0.98] dark:bg-brand-400 dark:text-warm-1000"
                >
                  Criar perfil ou entrar
                </button>
              }
              <button
                type="button"
                (click)="store.stage.set('permission')"
                class="min-h-[48px] w-full rounded-full border border-warm-200 px-6 py-3 text-sm font-semibold text-warm-1000 dark:border-warm-800 dark:text-warm-50"
              >
                Explorar o mapa agora
              </button>
            </div>
          </div>
        </div>
      </div>
    }

    <!-- 3. PERMISSÃO DE LOCALIZAÇÃO (Centralizada e rolável em telas pequenas) -->
    @if (store.stage() === 'permission') {
      <div class="app-viewport flex items-center justify-center overflow-y-auto bg-warm-100 p-4 dark:bg-warm-950">
        <div class="my-auto w-full max-w-md space-y-6 rounded-[28px] border border-warm-200 bg-white p-6 shadow-2xl dark:border-warm-800 dark:bg-warm-900 sm:p-8">
          <div class="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-100 text-brand-700 dark:bg-brand-600/25 dark:text-brand-400">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
          </div>

          <div class="space-y-2">
            <h1 class="font-sora text-2xl font-bold text-warm-1000 dark:text-warm-50">
              Ativar sua localização?
            </h1>
            <p class="font-literata text-base leading-7 text-warm-700 dark:text-warm-300">
              Usamos sua posição aproximada na Pequena África apenas para calcular rotas a pé e mostrar negócios afro perto de você.
            </p>
          </div>

          <div class="space-y-3">
            <button
              type="button"
              (click)="allowLocation()"
              class="min-h-[48px] w-full rounded-full bg-brand-700 px-6 py-3 text-sm font-semibold text-white transition active:scale-[0.98] dark:bg-brand-400 dark:text-warm-1000"
            >
              Permitir localização
            </button>
            <button
              type="button"
              (click)="store.stage.set('app')"
              class="min-h-[48px] w-full rounded-full border border-warm-200 px-6 py-3 text-sm font-semibold text-warm-1000 dark:border-warm-800 dark:text-warm-50"
            >
              Agora não · explorar mesmo assim
            </button>
          </div>
        </div>
      </div>
    }

    <!-- 4. APLICATIVO PRINCIPAL (Mobile < 1024px | Desktop >= 1024px | Prévia Mobile segura) -->
    @if (store.stage() === 'app') {
      @if (store.forceMobilePreview()) {
        <div class="app-viewport flex flex-col items-center justify-center gap-4 overflow-hidden bg-warm-200 p-4 dark:bg-[#14100E]">
          <div class="flex shrink-0 flex-wrap items-center justify-center gap-3">
            <span class="rounded-full bg-white px-4 py-2 text-xs font-semibold text-warm-1000 shadow-sm dark:bg-warm-900 dark:text-warm-50">
              Prévia Mobile · 393 × 812 · Grid 8pt
            </span>
            <button
              type="button"
              (click)="store.forceMobilePreview.set(false)"
              class="min-h-[48px] rounded-full bg-brand-700 px-6 text-sm font-semibold text-white shadow-md dark:bg-brand-400 dark:text-warm-1000"
            >
              ← Voltar para Desktop
            </button>
          </div>
          <div class="relative h-[min(812px,calc(100dvh-96px))] w-[min(393px,calc(100vw-32px))] shrink-0 overflow-hidden rounded-[40px] border-8 border-warm-1000 bg-warm-50 shadow-2xl dark:border-warm-800">
            <app-mobile-shell />
          </div>
        </div>
      } @else if (isDesktop()) {
        <!-- Desktop Split-Screen (≥ 1024px) — monta apenas 1 instância WebGL por vez -->
        <div class="app-viewport flex overflow-hidden">
          <app-desktop-shell />
        </div>
      } @else {
        <!-- Mobile Nativo (< 1024px) — monta apenas 1 instância WebGL por vez -->
        <div class="app-viewport flex overflow-hidden">
          <app-mobile-shell />
        </div>
      }
    }
  `,
})
export class AppComponent implements OnInit, OnDestroy {
  readonly store = inject(HubuntuStore);
  readonly auth = inject(AuthService);
  private readonly zone = inject(NgZone);
  private splashTimer: ReturnType<typeof setTimeout> | null = null;
  private desktopMediaQuery: MediaQueryList | null = null;
  private readonly onMediaChange = (e: MediaQueryListEvent) => {
    this.zone.run(() => this.isDesktop.set(e.matches));
  };

  isDesktop = signal(
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)').matches : false
  );

  openAuthFromWelcome() {
    this.store.overlay.set('perfil');
    this.store.stage.set('app');
  }

  allowLocation() {
    this.store.requestGeolocation();
    this.store.stage.set('app');
  }

  ngOnInit() {
    if (typeof window !== 'undefined') {
      this.desktopMediaQuery = window.matchMedia('(min-width: 1024px)');
      this.isDesktop.set(this.desktopMediaQuery.matches);
      this.desktopMediaQuery.addEventListener('change', this.onMediaChange);
    }
    this.splashTimer = setTimeout(() => {
      if (this.store.stage() === 'splash') {
        this.store.stage.set('welcome');
      }
    }, 1100);
  }

  ngOnDestroy() {
    if (this.splashTimer) clearTimeout(this.splashTimer);
    this.desktopMediaQuery?.removeEventListener('change', this.onMediaChange);
  }
}
