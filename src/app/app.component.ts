import { CommonModule } from '@angular/common';
import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { DesktopShellComponent } from './components/desktop-shell.component';
import { MobileShellComponent } from './components/mobile-shell.component';
import { AuthService } from './state/auth.service';
import { HubuntuStore } from './state/hubuntu.store';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, MobileShellComponent, DesktopShellComponent],
  template: `
    <!-- 1. SPLASH (Terracota oficial #D2491F, símbolo Abraço+Pin, wordmark lowercase hubuntu) -->
    @if (store.stage() === 'splash') {
      <div
        (click)="store.stage.set('welcome')"
        class="flex h-screen w-screen cursor-pointer flex-col items-center justify-center gap-6 bg-brand-600 p-6 text-center text-warm-150"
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

    <!-- 2. BOAS-VINDAS RESPONSIVO (Mobile full-bleed / Desktop editorial split card em Grid 8pt) -->
    @if (store.stage() === 'welcome') {
      <div class="flex min-h-screen w-screen items-center justify-center bg-warm-100 p-4 dark:bg-warm-950 lg:p-12">
        <div class="grid w-full max-w-5xl overflow-hidden rounded-[28px] border border-warm-200 bg-white shadow-2xl dark:border-warm-800 dark:bg-warm-900 lg:grid-cols-2">
          <!-- Visual 3D da Pequena África -->
          <div class="relative h-64 w-full bg-warm-950 lg:h-auto lg:min-h-[560px]">
            <img
              src="pequena-africa-3d.jpg"
              alt="Mapa 3D ilustrado da Pequena África"
              class="h-full w-full object-cover"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-[#1C1512]/80 via-[#1C1512]/20 to-transparent"></div>
            <div class="absolute bottom-6 left-6 right-6 space-y-2 text-warm-150">
              <span class="inline-block rounded-full bg-brand-600 px-3 py-1 text-xs font-semibold text-white">
                Saúde · Gamboa · Santo Cristo
              </span>
              <p class="font-sora text-xl font-bold leading-7">
                Caminhe por séculos de história viva no Rio de Janeiro.
              </p>
            </div>
          </div>

          <!-- Conteúdo Editorial (p-6 / lg:p-12, gap-6, botões 48px) -->
          <div class="flex flex-col justify-between space-y-8 p-6 lg:p-12">
            <div class="space-y-6">
              <div class="flex items-center gap-3">
                <div class="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-600">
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

              <div class="space-y-3">
                <h1 class="font-sora text-3xl font-bold leading-tight text-warm-1000 dark:text-warm-50">
                  Explore a Pequena África em mapa 3D e 2D
                </h1>
                <p class="font-literata text-base leading-7 text-warm-700 dark:text-warm-300">
                  Descubra marcos históricos, restaurantes de axé, ateliês afroempreendedores, roteiros a pé e eventos da comunidade em um guia construído junto com o território.
                </p>
              </div>

              <div class="grid grid-cols-2 gap-3">
                <div class="rounded-2xl bg-warm-100 p-4 dark:bg-warm-950">
                  <p class="font-sora text-lg font-bold tabular-nums text-brand-700 dark:text-brand-400">12+</p>
                  <p class="text-xs font-medium text-warm-700 dark:text-warm-300">Pontos curados</p>
                </div>
                <div class="rounded-2xl bg-warm-100 p-4 dark:bg-warm-950">
                  <p class="font-sora text-lg font-bold text-brand-700 dark:text-brand-400">8pt Grid</p>
                  <p class="text-xs font-medium text-warm-700 dark:text-warm-300">Mobile & Desktop</p>
                </div>
              </div>
            </div>

            <div class="space-y-3">
              @if (auth.currentUser(); as user) {
                <button
                  type="button"
                  (click)="store.stage.set('app')"
                  class="min-h-[48px] w-full rounded-full bg-brand-700 px-6 text-sm font-semibold text-white transition active:scale-[0.98] dark:bg-brand-400 dark:text-warm-1000"
                >
                  Continuar como {{ user.name }}
                </button>
              } @else {
                <button
                  type="button"
                  (click)="openAuthFromWelcome()"
                  class="min-h-[48px] w-full rounded-full bg-brand-700 px-6 text-sm font-semibold text-white transition active:scale-[0.98] dark:bg-brand-400 dark:text-warm-1000"
                >
                  Criar perfil ou entrar
                </button>
              }
              <button
                type="button"
                (click)="store.stage.set('permission')"
                class="min-h-[48px] w-full rounded-full border border-warm-200 px-6 text-sm font-semibold text-warm-1000 dark:border-warm-800 dark:text-warm-50"
              >
                Explorar o mapa agora
              </button>
            </div>
          </div>
        </div>
      </div>
    }

    <!-- 3. PERMISSÃO DE LOCALIZAÇÃO (Grid 8pt) -->
    @if (store.stage() === 'permission') {
      <div class="flex min-h-screen w-screen items-center justify-center bg-warm-100 p-4 dark:bg-warm-950">
        <div class="w-full max-w-md space-y-6 rounded-[28px] border border-warm-200 bg-white p-6 shadow-2xl dark:border-warm-800 dark:bg-warm-900 sm:p-8">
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
              class="min-h-[48px] w-full rounded-full bg-brand-700 px-6 text-sm font-semibold text-white transition active:scale-[0.98] dark:bg-brand-400 dark:text-warm-1000"
            >
              Permitir localização
            </button>
            <button
              type="button"
              (click)="store.stage.set('app')"
              class="min-h-[48px] w-full rounded-full border border-warm-200 px-6 text-sm font-semibold text-warm-1000 dark:border-warm-800 dark:text-warm-50"
            >
              Agora não · explorar mesmo assim
            </button>
          </div>
        </div>
      </div>
    }

    <!-- 4. APLICATIVO PRINCIPAL (Mobile < 1024px | Desktop Split-Screen >= 1024px | Prévia Mobile 393px) -->
    @if (store.stage() === 'app') {
      @if (store.forceMobilePreview()) {
        <div class="flex min-h-screen w-screen flex-col items-center justify-center gap-6 bg-warm-200 p-6 dark:bg-[#14100E]">
          <div class="flex flex-wrap items-center justify-center gap-4">
            <span class="rounded-full bg-white px-4 py-2 text-xs font-semibold text-warm-1000 shadow-sm dark:bg-warm-900 dark:text-warm-50">
              Prévia Mobile · 393 × 852 · Grid 8pt
            </span>
            <button
              type="button"
              (click)="store.forceMobilePreview.set(false)"
              class="min-h-[48px] rounded-full bg-brand-700 px-6 text-sm font-semibold text-white shadow-md dark:bg-brand-400 dark:text-warm-1000"
            >
              ← Voltar para Desktop
            </button>
          </div>
          <div class="h-[852px] max-h-[82vh] w-[393px] max-w-full overflow-hidden rounded-[40px] border-8 border-warm-1000 bg-warm-50 shadow-2xl dark:border-warm-800">
            <app-mobile-shell />
          </div>
        </div>
      } @else {
        <!-- Desktop Split-Screen (≥ 1024px) -->
        <div class="hidden h-screen w-screen lg:flex">
          <app-desktop-shell />
        </div>
        <!-- Mobile Nativo (< 1024px) -->
        <div class="h-screen w-screen lg:hidden">
          <app-mobile-shell />
        </div>
      }
    }
  `,
})
export class AppComponent implements OnInit, OnDestroy {
  readonly store = inject(HubuntuStore);
  readonly auth = inject(AuthService);
  private splashTimer: ReturnType<typeof setTimeout> | null = null;

  openAuthFromWelcome() {
    this.store.overlay.set('perfil');
    this.store.stage.set('app');
  }

  allowLocation() {
    this.store.requestGeolocation();
    this.store.stage.set('app');
  }

  ngOnInit() {
    this.splashTimer = setTimeout(() => {
      if (this.store.stage() === 'splash') {
        this.store.stage.set('welcome');
      }
    }, 1100);
  }

  ngOnDestroy() {
    if (this.splashTimer) clearTimeout(this.splashTimer);
  }
}
