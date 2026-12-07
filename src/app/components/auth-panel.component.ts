import { CommonModule } from '@angular/common';
import { Component, computed, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService, processAvatarFile, UserRole } from '../state/auth.service';

/**
 * Tela/Painel de Autenticação (Entrar + Criar conta com foto de perfil).
 * Segue rigorosamente o Grid 8pt (p-4/p-6, gap-4/gap-6, alvos 48px, raios 16px/28px).
 */
@Component({
  selector: 'app-auth-panel',
  standalone: true,
  imports: [CommonModule, FormsModule],
  host: { class: 'block h-full w-full min-h-0' },
  template: `
    <div class="flex h-full min-h-0 w-full flex-col bg-white dark:bg-warm-950">
      @if (showHeader()) {
        <div class="pt-safe flex shrink-0 items-center justify-between border-b border-warm-200 px-4 pb-3 dark:border-warm-800">
          <span class="font-sora text-base font-extrabold tracking-[-0.03em] text-warm-1000 dark:text-warm-150">
            hubuntu · Conta
          </span>
          <button
            type="button"
            (click)="closed.emit()"
            aria-label="Fechar autenticação"
            class="flex h-12 w-12 items-center justify-center rounded-full bg-warm-100 text-sm font-bold text-warm-1000 dark:bg-warm-900 dark:text-warm-50"
          >
            ✕
          </button>
        </div>
      }

      <div class="pb-safe min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain p-4 sm:p-6">
        <div class="space-y-2">
          <h2 class="font-sora text-xl font-bold text-warm-1000 dark:text-warm-50">
            {{ mode() === 'login' ? 'Entrar no hubuntu' : 'Criar seu perfil' }}
          </h2>
          <p class="font-literata text-sm leading-6 text-warm-700 dark:text-warm-300">
            {{
              mode() === 'login'
                ? 'Acesse seus lugares salvos, roteiros e negócios cadastrados na Pequena África.'
                : 'Personalize seu perfil com foto para salvar roteiros, interagir com a comunidade e divulgar negócios afro.'
            }}
          </p>
        </div>

        <!-- Seletor Entrar | Criar conta (h-12 = 48px, p-1 = 4px) -->
        <div class="grid grid-cols-2 gap-2 rounded-2xl bg-warm-100 p-1 dark:bg-warm-900">
          <button
            type="button"
            (click)="switchMode('login')"
            class="min-h-[48px] rounded-xl text-sm font-semibold transition"
            [class]="
              mode() === 'login'
                ? 'bg-white text-warm-1000 shadow-sm dark:bg-warm-950 dark:text-warm-50'
                : 'text-warm-700 dark:text-warm-300'
            "
          >
            Entrar
          </button>
          <button
            type="button"
            (click)="switchMode('register')"
            class="min-h-[48px] rounded-xl text-sm font-semibold transition"
            [class]="
              mode() === 'register'
                ? 'bg-white text-warm-1000 shadow-sm dark:bg-warm-950 dark:text-warm-50'
                : 'text-warm-700 dark:text-warm-300'
            "
          >
            Criar conta
          </button>
        </div>

        @if (error()) {
          <div class="rounded-2xl border border-[#B43326]/30 bg-[#B43326]/10 p-4 text-xs font-semibold text-[#B43326] dark:text-[#FF8C7E]">
            {{ error() }}
          </div>
        }

        <!-- FORMULÁRIO DE LOGIN -->
        @if (mode() === 'login') {
          <form (ngSubmit)="onLogin()" class="space-y-4">
            <div class="space-y-2">
              <label class="block text-xs font-semibold text-warm-700 dark:text-warm-300">
                E-mail
              </label>
              <input
                type="email"
                name="loginEmail"
                autocomplete="email"
                [(ngModel)]="loginEmail"
                required
                placeholder="voce@email.com"
                class="min-h-[48px] w-full rounded-2xl border border-warm-200 bg-warm-100 px-4 text-sm text-warm-1000 outline-none focus:border-brand-600 dark:border-warm-800 dark:bg-warm-900 dark:text-warm-50"
              />
            </div>

            <div class="space-y-2">
              <label class="block text-xs font-semibold text-warm-700 dark:text-warm-300">
                Senha
              </label>
              <div class="relative flex items-center">
                <input
                  [type]="showPassword() ? 'text' : 'password'"
                  name="loginPassword"
                  autocomplete="current-password"
                  [(ngModel)]="loginPassword"
                  required
                  placeholder="Digite sua senha"
                  class="min-h-[48px] w-full rounded-2xl border border-warm-200 bg-warm-100 pl-4 pr-14 text-sm text-warm-1000 outline-none focus:border-brand-600 dark:border-warm-800 dark:bg-warm-900 dark:text-warm-50"
                />
                <button
                  type="button"
                  (click)="showPassword.set(!showPassword())"
                  [attr.aria-label]="showPassword() ? 'Ocultar senha' : 'Mostrar senha'"
                  class="absolute right-1 flex h-12 w-12 items-center justify-center rounded-xl text-warm-700 dark:text-warm-300"
                >
                  @if (showPassword()) {
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                  } @else {
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                  }
                </button>
              </div>
            </div>

            <button
              type="submit"
              [disabled]="busy()"
              class="min-h-[48px] w-full rounded-full bg-brand-700 px-6 text-sm font-semibold text-white transition active:scale-[0.98] disabled:opacity-60 dark:bg-brand-400 dark:text-warm-1000"
            >
              {{ busy() ? 'Entrando...' : 'Entrar' }}
            </button>

            <div class="relative py-2 text-center">
              <div class="absolute inset-x-0 top-1/2 h-px bg-warm-200 dark:bg-warm-800"></div>
              <span class="relative bg-white px-3 text-xs text-warm-700 dark:bg-warm-950 dark:text-warm-400">
                ou teste rapidamente
              </span>
            </div>

            <button
              type="button"
              (click)="onDemoLogin()"
              class="min-h-[48px] w-full rounded-full border border-warm-200 bg-warm-100 px-4 py-3 text-center text-xs font-semibold leading-snug text-warm-1000 transition hover:border-brand-600 dark:border-warm-800 dark:bg-warm-900 dark:text-warm-50"
            >
              Entrar com conta demo (Carla · carla&#64;hubuntu.rio)
            </button>
          </form>
        }

        <!-- FORMULÁRIO DE CADASTRO (COM FOTO) -->
        @if (mode() === 'register') {
          <form (ngSubmit)="onRegister()" class="space-y-4">
            <!-- Upload de Foto de Perfil -->
            <div class="flex items-center gap-4 rounded-2xl border border-warm-200 bg-warm-100 p-4 dark:border-warm-800 dark:bg-warm-900">
              <div class="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-brand-600 bg-white dark:bg-warm-950">
                @if (avatarPreview()) {
                  <img
                    [src]="avatarPreview()"
                    alt="Prévia da foto de perfil"
                    class="h-full w-full object-cover"
                  />
                } @else {
                  <div class="flex h-full w-full items-center justify-center font-sora text-xl font-extrabold text-brand-700 dark:text-brand-400">
                    {{ regInitials() || '📷' }}
                  </div>
                }
              </div>

              <div class="min-w-0 flex-1 space-y-2">
                <p class="font-sora text-sm font-bold text-warm-1000 dark:text-warm-50">
                  Foto de perfil
                </p>
                <p class="text-xs text-warm-700 dark:text-warm-300">
                  JPG, PNG ou WebP · ajustada automaticamente
                </p>
                <div class="flex flex-wrap gap-2">
                  <label class="inline-flex min-h-[40px] cursor-pointer items-center justify-center rounded-full bg-warm-1000 px-4 text-xs font-semibold text-warm-150 transition hover:opacity-90 dark:bg-warm-100 dark:text-warm-1000">
                    {{ avatarPreview() ? 'Trocar foto' : 'Escolher foto' }}
                    <input
                      type="file"
                      accept="image/*"
                      (change)="onFileSelected($event)"
                      class="hidden"
                    />
                  </label>
                  @if (avatarPreview()) {
                    <button
                      type="button"
                      (click)="avatarPreview.set(null)"
                      class="min-h-[40px] rounded-full border border-warm-300 px-3 text-xs font-semibold text-warm-700 dark:border-warm-700 dark:text-warm-300"
                    >
                      Remover
                    </button>
                  }
                </div>
              </div>
            </div>

            <div class="space-y-2">
              <label class="block text-xs font-semibold text-warm-700 dark:text-warm-300">
                Nome completo *
              </label>
              <input
                type="text"
                name="regName"
                autocomplete="name"
                [ngModel]="regName()"
                (ngModelChange)="regName.set($event)"
                required
                placeholder="Ex.: Wallace Santos"
                class="min-h-[48px] w-full rounded-2xl border border-warm-200 bg-warm-100 px-4 text-sm text-warm-1000 outline-none focus:border-brand-600 dark:border-warm-800 dark:bg-warm-900 dark:text-warm-50"
              />
            </div>

            <div class="space-y-2">
              <label class="block text-xs font-semibold text-warm-700 dark:text-warm-300">
                E-mail *
              </label>
              <input
                type="email"
                name="regEmail"
                autocomplete="email"
                [(ngModel)]="regEmail"
                required
                placeholder="voce@email.com"
                class="min-h-[48px] w-full rounded-2xl border border-warm-200 bg-warm-100 px-4 text-sm text-warm-1000 outline-none focus:border-brand-600 dark:border-warm-800 dark:bg-warm-900 dark:text-warm-50"
              />
            </div>

            <div class="space-y-2">
              <label class="block text-xs font-semibold text-warm-700 dark:text-warm-300">
                Como você usa o hubuntu?
              </label>
              <div class="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  (click)="regRole = 'explorador'"
                  class="min-h-[48px] rounded-2xl border px-2 py-2 text-center text-xs font-semibold leading-tight transition"
                  [class]="
                    regRole === 'explorador'
                      ? 'border-warm-1000 bg-warm-1000 text-warm-150 dark:border-warm-100 dark:bg-warm-100 dark:text-warm-1000'
                      : 'border-warm-200 bg-white text-warm-1000 dark:border-warm-800 dark:bg-warm-900 dark:text-warm-50'
                  "
                >
                  Explorador(a)
                </button>
                <button
                  type="button"
                  (click)="regRole = 'empreendedor'"
                  class="min-h-[48px] rounded-2xl border px-2 py-2 text-center text-xs font-semibold leading-tight transition"
                  [class]="
                    regRole === 'empreendedor'
                      ? 'border-warm-1000 bg-warm-1000 text-warm-150 dark:border-warm-100 dark:bg-warm-100 dark:text-warm-1000'
                      : 'border-warm-200 bg-white text-warm-1000 dark:border-warm-800 dark:bg-warm-900 dark:text-warm-50'
                  "
                >
                  Empreendedor(a)
                </button>
              </div>
            </div>

            <div class="space-y-2">
              <label class="block text-xs font-semibold text-warm-700 dark:text-warm-300">
                Bairro / Cidade
              </label>
              <input
                type="text"
                name="regNeighborhood"
                [(ngModel)]="regNeighborhood"
                placeholder="Ex.: Saúde, Gamboa, Rio de Janeiro"
                class="min-h-[48px] w-full rounded-2xl border border-warm-200 bg-warm-100 px-4 text-sm text-warm-1000 outline-none focus:border-brand-600 dark:border-warm-800 dark:bg-warm-900 dark:text-warm-50"
              />
            </div>

            <div class="space-y-2">
              <label class="block text-xs font-semibold text-warm-700 dark:text-warm-300">
                Senha * (mínimo 6 caracteres)
              </label>
              <div class="relative flex items-center">
                <input
                  [type]="showPassword() ? 'text' : 'password'"
                  name="regPassword"
                  autocomplete="new-password"
                  [ngModel]="regPassword()"
                  (ngModelChange)="regPassword.set($event)"
                  required
                  placeholder="Crie uma senha"
                  class="min-h-[48px] w-full rounded-2xl border border-warm-200 bg-warm-100 pl-4 pr-14 text-sm text-warm-1000 outline-none focus:border-brand-600 dark:border-warm-800 dark:bg-warm-900 dark:text-warm-50"
                />
                <button
                  type="button"
                  (click)="showPassword.set(!showPassword())"
                  [attr.aria-label]="showPassword() ? 'Ocultar senha' : 'Mostrar senha'"
                  class="absolute right-1 flex h-12 w-12 items-center justify-center rounded-xl text-warm-700 dark:text-warm-300"
                >
                  @if (showPassword()) {
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                  } @else {
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                  }
                </button>
              </div>
              @if (regPassword().length > 0) {
                <div class="flex items-center gap-2">
                  <div class="h-1 flex-1 overflow-hidden rounded-full bg-warm-200 dark:bg-warm-800">
                    <div
                      class="h-full rounded-full transition-all"
                      [style.width.%]="passwordStrength().pct"
                      [style.backgroundColor]="passwordStrength().color"
                    ></div>
                  </div>
                  <span class="text-xs font-semibold" [style.color]="passwordStrength().color">
                    {{ passwordStrength().label }}
                  </span>
                </div>
              }
            </div>

            <div class="space-y-2">
              <label class="block text-xs font-semibold text-warm-700 dark:text-warm-300">
                Confirmar senha *
              </label>
              <input
                [type]="showPassword() ? 'text' : 'password'"
                name="regConfirmPassword"
                autocomplete="new-password"
                [(ngModel)]="regConfirmPassword"
                required
                placeholder="Repita sua senha"
                class="min-h-[48px] w-full rounded-2xl border border-warm-200 bg-warm-100 px-4 text-sm text-warm-1000 outline-none focus:border-brand-600 dark:border-warm-800 dark:bg-warm-900 dark:text-warm-50"
              />
            </div>

            <button
              type="submit"
              [disabled]="busy()"
              class="min-h-[48px] w-full rounded-full bg-brand-700 px-6 text-sm font-semibold text-white transition active:scale-[0.98] disabled:opacity-60 dark:bg-brand-400 dark:text-warm-1000"
            >
              {{ busy() ? 'Criando perfil...' : 'Criar perfil e entrar' }}
            </button>
          </form>
        }
      </div>
    </div>
  `,
})
export class AuthPanelComponent {
  readonly auth = inject(AuthService);

  showHeader = input<boolean>(true);
  initialMode = input<'login' | 'register'>('login');
  authenticated = output<void>();
  closed = output<void>();

  mode = signal<'login' | 'register'>('login');
  showPassword = signal(false);
  busy = signal(false);
  error = signal('');

  // Login fields
  loginEmail = '';
  loginPassword = '';

  // Register fields
  regName = signal('');
  regEmail = '';
  regRole: UserRole = 'explorador';
  regNeighborhood = 'Saúde, RJ';
  regPassword = signal('');
  regConfirmPassword = '';
  avatarPreview = signal<string | null>(null);

  regInitials = computed(() => {
    const trimmed = this.regName().trim();
    if (!trimmed) return '';
    const parts = trimmed.split(/\s+/);
    return parts.length === 1
      ? parts[0].slice(0, 2).toUpperCase()
      : `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  });

  passwordStrength = computed(() => {
    const p = this.regPassword();
    if (p.length < 6) return { label: 'Curta', pct: 30, color: '#B43326' };
    const hasNum = /\d/.test(p);
    const hasUpper = /[A-Z]/.test(p);
    const hasSym = /[^A-Za-z0-9]/.test(p);
    const score = (p.length >= 8 ? 1 : 0) + (hasNum ? 1 : 0) + (hasUpper ? 1 : 0) + (hasSym ? 1 : 0);
    if (score >= 3) return { label: 'Forte', pct: 100, color: '#3B6F4E' };
    return { label: 'Boa', pct: 66, color: '#A57519' };
  });

  switchMode(next: 'login' | 'register') {
    this.mode.set(next);
    this.error.set('');
  }

  async onFileSelected(event: Event) {
    const inputEl = event.target as HTMLInputElement;
    const file = inputEl.files?.[0];
    if (!file) return;
    this.error.set('');
    try {
      const dataUrl = await processAvatarFile(file);
      this.avatarPreview.set(dataUrl);
    } catch (err) {
      this.error.set(err instanceof Error ? err.message : 'Erro ao carregar foto.');
    } finally {
      inputEl.value = '';
    }
  }

  async onLogin() {
    this.error.set('');
    this.busy.set(true);
    try {
      const res = await this.auth.login(this.loginEmail, this.loginPassword);
      if (!res.ok) {
        this.error.set(res.error ?? 'Não foi possível entrar.');
        return;
      }
      this.authenticated.emit();
    } finally {
      this.busy.set(false);
    }
  }

  async onDemoLogin() {
    this.error.set('');
    this.busy.set(true);
    try {
      const res = await this.auth.loginDemo();
      if (!res.ok) {
        this.error.set(res.error ?? 'Não foi possível entrar na conta demo.');
        return;
      }
      this.authenticated.emit();
    } finally {
      this.busy.set(false);
    }
  }

  async onRegister() {
    this.error.set('');
    if (this.regPassword() !== this.regConfirmPassword) {
      this.error.set('As senhas não conferem.');
      return;
    }
    this.busy.set(true);
    try {
      const res = await this.auth.register({
        name: this.regName(),
        email: this.regEmail,
        password: this.regPassword(),
        role: this.regRole,
        neighborhood: this.regNeighborhood,
        avatarDataUrl: this.avatarPreview(),
      });
      if (!res.ok) {
        this.error.set(res.error ?? 'Não foi possível criar a conta.');
        return;
      }
      this.authenticated.emit();
    } finally {
      this.busy.set(false);
    }
  }
}
