import { CommonModule } from '@angular/common';
import { Component, effect, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CategoryId, WalkingTour } from '../data/hubuntu.data';
import { AuthService, processAvatarFile, UserRole } from '../state/auth.service';
import { HubuntuStore } from '../state/hubuntu.store';
import { AuthPanelComponent } from './auth-panel.component';

/**
 * Painel de Roteiro a Pé (Caminhos de memória / Sabores & Axé).
 * Reutilizado no Modal Mobile e no Painel Lateral Desktop (ao lado do mapa ao vivo).
 * Grid 8pt rigoroso: p-4/p-6, gap-3/gap-4/gap-6, botões min-h-[48px], raios 16px/28px.
 */
@Component({
  selector: 'app-tour-detail-panel',
  standalone: true,
  imports: [CommonModule],
  host: { class: 'block h-full w-full min-h-0' },
  template: `
    <div class="flex h-full min-h-0 w-full flex-col bg-white dark:bg-warm-950">
      <div class="pt-safe flex shrink-0 items-center justify-between border-b border-warm-200 px-4 pb-3 dark:border-warm-800">
        <div>
          <p class="text-xs font-semibold uppercase tracking-wider text-brand-700 dark:text-brand-400">
            Roteiro a pé
          </p>
          <h2 class="font-sora text-base font-bold text-warm-1000 dark:text-warm-50">
            {{ tour().title }}
          </h2>
        </div>
        <button
          type="button"
          (click)="closed.emit()"
          aria-label="Fechar roteiro"
          class="flex h-12 w-12 items-center justify-center rounded-full bg-warm-100 text-sm font-bold text-warm-1000 dark:bg-warm-900 dark:text-warm-50"
        >
          ✕
        </button>
      </div>

      <div class="pb-safe min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain p-4 sm:p-6">
        <div class="space-y-3 rounded-2xl border border-warm-200 bg-warm-100 p-4 dark:border-warm-800 dark:bg-warm-900">
          <p class="font-literata text-base leading-6 text-warm-700 dark:text-warm-300">
            {{ tour().subtitle }}
          </p>
          <div class="flex flex-wrap gap-2 text-xs font-semibold text-warm-1000 tabular-nums dark:text-warm-50">
            <span class="rounded-full bg-white px-3 py-1 dark:bg-warm-950">⏱ {{ tour().durationLabel }}</span>
            <span class="rounded-full bg-white px-3 py-1 dark:bg-warm-950">📍 {{ tour().distanceLabel }}</span>
            <span class="rounded-full bg-white px-3 py-1 dark:bg-warm-950">{{ tour().stops.length }} paradas</span>
            <span class="rounded-full bg-white px-3 py-1 dark:bg-warm-950">{{ tour().difficulty }}</span>
          </div>

          @if (store.isTourStarted(tour().id)) {
            <div class="space-y-2 pt-2">
              <div class="flex items-center justify-between text-xs font-semibold text-warm-700 tabular-nums dark:text-warm-300">
                <span>Progresso do roteiro</span>
                <span>{{ completedCount() }}/{{ tour().stops.length }} paradas</span>
              </div>
              <div class="h-2 w-full overflow-hidden rounded-full bg-warm-200 dark:bg-warm-800">
                <div
                  class="h-full rounded-full bg-brand-700 transition-all duration-300 dark:bg-brand-400"
                  [style.width.%]="(completedCount() / tour().stops.length) * 100"
                ></div>
              </div>
            </div>
          }
        </div>

        @if (completedCount() >= tour().stops.length && store.isTourStarted(tour().id)) {
          <div class="space-y-3 rounded-2xl border border-[#3B6F4E]/40 bg-[#3B6F4E]/10 p-4">
            <p class="font-sora text-base font-bold text-[#3B6F4E] dark:text-[#7ED19D]">
              ✓ Roteiro concluído!
            </p>
            <p class="text-sm leading-6 text-warm-700 dark:text-warm-300">
              Você percorreu todas as paradas de {{ tour().title }} e registrou esses lugares no seu histórico de visitas.
            </p>
            <button
              type="button"
              (click)="store.startTour(tour())"
              class="min-h-[48px] w-full rounded-full border border-[#3B6F4E] px-4 text-sm font-semibold text-[#3B6F4E] dark:text-[#7ED19D]"
            >
              Refazer roteiro
            </button>
          </div>
        } @else {
          <div class="flex gap-3">
            @if (!store.isTourStarted(tour().id)) {
              <button
                type="button"
                (click)="store.startTour(tour())"
                class="min-h-[48px] flex-1 rounded-full bg-brand-700 px-6 text-sm font-semibold text-white transition active:scale-[0.98] dark:bg-brand-400 dark:text-warm-1000"
              >
                Começar roteiro
              </button>
            } @else {
              <button
                type="button"
                (click)="store.advanceTour(tour())"
                class="min-h-[48px] flex-1 rounded-full bg-brand-700 px-6 text-sm font-semibold text-white transition active:scale-[0.98] dark:bg-brand-400 dark:text-warm-1000"
              >
                Concluir parada {{ completedCount() + 1 }}
              </button>
            }
          </div>
        }

        <!-- Linha do tempo das paradas (8pt grid) -->
        <ol class="space-y-4">
          @for (stop of tour().stops; track stop.order; let i = $index) {
            <li
              class="rounded-2xl border p-4 transition"
              [class]="
                isCurrentStop(i)
                  ? 'border-brand-700 bg-brand-100/50 dark:border-brand-400 dark:bg-brand-600/15'
                  : 'border-warm-200 bg-white dark:border-warm-800 dark:bg-warm-950'
              "
            >
              <div class="flex items-start gap-3">
                <span
                  class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums"
                  [class]="
                    isCompletedStop(i)
                      ? 'bg-[#3B6F4E] text-white'
                      : isCurrentStop(i)
                        ? 'bg-brand-700 text-white dark:bg-brand-400 dark:text-warm-1000'
                        : 'bg-warm-100 text-warm-700 dark:bg-warm-900 dark:text-warm-300'
                  "
                >
                  {{ isCompletedStop(i) ? '✓' : stop.order }}
                </span>
                <div class="min-w-0 flex-1 space-y-2">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <span class="font-sora text-sm font-bold text-warm-1000 dark:text-warm-50">
                      {{ stop.title }}
                    </span>
                    @if (store.isTourStarted(tour().id)) {
                      <span
                        class="rounded-full px-2 py-1 text-[10px] font-bold uppercase tracking-wider"
                        [class]="
                          isCompletedStop(i)
                            ? 'bg-[#3B6F4E]/15 text-[#3B6F4E] dark:text-[#7ED19D]'
                            : isCurrentStop(i)
                              ? 'bg-brand-700 text-white dark:bg-brand-400 dark:text-warm-1000'
                              : 'bg-warm-100 text-warm-700 dark:bg-warm-900 dark:text-warm-300'
                        "
                      >
                        {{ isCompletedStop(i) ? 'CONCLUÍDA' : isCurrentStop(i) ? 'PARADA ATUAL' : 'A SEGUIR' }}
                      </span>
                    }
                  </div>
                  <p class="text-xs font-semibold text-warm-700 dark:text-warm-300">
                    {{ stop.categoryLabel }}
                    @if (stop.minutesToNext) {
                      <span class="tabular-nums"> · {{ stop.minutesToNext }} min até a próxima</span>
                    }
                  </p>
                  <p class="font-literata text-sm leading-6 text-warm-700 dark:text-warm-300">
                    {{ stop.note }}
                  </p>
                  <div class="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      (click)="openStopOnMap(stop.placeId)"
                      class="min-h-[40px] rounded-full border border-warm-200 bg-warm-100 px-4 text-xs font-semibold text-warm-1000 dark:border-warm-800 dark:bg-warm-900 dark:text-warm-50"
                    >
                      Ver no mapa
                    </button>
                    <button
                      type="button"
                      (click)="routeToStop(stop.placeId)"
                      class="min-h-[40px] rounded-full bg-warm-1000 px-4 text-xs font-semibold text-warm-150 dark:bg-warm-100 dark:text-warm-1000"
                    >
                      Traçar rota
                    </button>
                  </div>
                </div>
              </div>
            </li>
          }
        </ol>
      </div>
    </div>
  `,
})
export class TourDetailPanelComponent {
  readonly store = inject(HubuntuStore);
  tour = input.required<WalkingTour>();
  closed = output<void>();

  completedCount(): number {
    return this.store.getTourCompletedCount(this.tour().id);
  }

  isCompletedStop(idx: number): boolean {
    return this.store.isTourStarted(this.tour().id) && idx < this.completedCount();
  }

  isCurrentStop(idx: number): boolean {
    return this.store.isTourStarted(this.tour().id) && idx === this.completedCount();
  }

  openStopOnMap(placeId: string) {
    this.store.selectPlace(placeId, false);
    this.closed.emit();
  }

  routeToStop(placeId: string) {
    this.store.tab.set('mapa');
    this.store.viewMode.set('map');
    this.store.startRouteTo(placeId);
    this.closed.emit();
  }
}

/**
 * Painel de Perfil completo com Login, Cadastro, Upload de Foto, Edição de Perfil e Área do Empreendedor.
 */
@Component({
  selector: 'app-perfil-panel',
  standalone: true,
  imports: [CommonModule, FormsModule, AuthPanelComponent],
  host: { class: 'block h-full w-full min-h-0' },
  template: `
    <div class="flex h-full min-h-0 w-full flex-col bg-white dark:bg-warm-950">
      <div class="pt-safe flex shrink-0 items-center justify-between border-b border-warm-200 px-4 pb-3 dark:border-warm-800">
        <h2 class="font-sora text-base font-bold text-warm-1000 dark:text-warm-50">
          {{ auth.isAuthenticated() ? 'Meu Perfil' : 'Conta hubuntu' }}
        </h2>
        <button
          type="button"
          (click)="closed.emit()"
          aria-label="Fechar perfil"
          class="flex h-12 w-12 items-center justify-center rounded-full bg-warm-100 text-sm font-bold text-warm-1000 dark:bg-warm-900 dark:text-warm-50"
        >
          ✕
        </button>
      </div>

      @if (!auth.isAuthenticated()) {
        <div class="min-h-0 flex-1 overflow-hidden">
          <app-auth-panel [showHeader]="false" />
        </div>
      } @else {
        @if (auth.currentUser(); as user) {
          <div class="pb-safe min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain p-4 sm:p-6">
            @if (feedback()) {
              <div class="flex items-center justify-between gap-3 rounded-2xl border border-[#3B6F4E]/30 bg-[#3B6F4E]/10 px-4 py-3 text-xs font-semibold text-[#3B6F4E] dark:text-[#7ED19D]">
                <span>{{ feedback() }}</span>
                <button type="button" (click)="feedback.set('')" class="font-bold">✕</button>
              </div>
            }

            @if (photoError()) {
              <div class="rounded-2xl border border-[#B43326]/30 bg-[#B43326]/10 px-4 py-3 text-xs font-semibold text-[#B43326] dark:text-[#FF8C7E]">
                {{ photoError() }}
              </div>
            }

            <!-- Cartão de Identidade + Upload de Foto -->
            <div class="space-y-4 rounded-2xl border border-warm-200 bg-warm-100 p-4 dark:border-warm-800 dark:bg-warm-900">
              <div class="flex items-center gap-4">
                <div class="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-brand-600 bg-brand-700 dark:bg-brand-400">
                  @if (user.avatarDataUrl) {
                    <img
                      [src]="user.avatarDataUrl"
                      [alt]="'Foto de ' + user.name"
                      class="h-full w-full object-cover"
                    />
                  } @else {
                    <div class="flex h-full w-full items-center justify-center font-sora text-xl font-extrabold text-white dark:text-warm-1000">
                      {{ auth.initials() }}
                    </div>
                  }
                </div>

                <div class="min-w-0 flex-1 space-y-1">
                  <h3 class="truncate font-sora text-lg font-bold text-warm-1000 dark:text-warm-50">
                    {{ user.name }}
                  </h3>
                  <p class="truncate text-xs font-medium text-warm-700 dark:text-warm-300">
                    {{ user.email }}
                  </p>
                  <p class="text-xs font-semibold text-brand-700 dark:text-brand-400">
                    {{ user.role === 'empreendedor' ? 'Afroempreendedor(a)' : 'Explorador(a)' }} · {{ user.neighborhood }}
                  </p>
                </div>
              </div>

              @if (user.bio) {
                <p class="font-literata text-sm leading-6 text-warm-700 dark:text-warm-300">
                  {{ user.bio }}
                </p>
              }

              <div class="flex flex-wrap gap-2">
                <label class="inline-flex min-h-[40px] cursor-pointer items-center justify-center rounded-full bg-warm-1000 px-4 text-xs font-semibold text-warm-150 transition hover:opacity-90 dark:bg-warm-100 dark:text-warm-1000">
                  {{ user.avatarDataUrl ? 'Trocar foto' : 'Adicionar foto' }}
                  <input
                    type="file"
                    accept="image/*"
                    (change)="onAvatarSelected($event)"
                    class="hidden"
                  />
                </label>

                @if (user.avatarDataUrl) {
                  <button
                    type="button"
                    (click)="removeAvatar()"
                    class="min-h-[40px] rounded-full border border-warm-300 bg-white px-3 text-xs font-semibold text-warm-700 dark:border-warm-700 dark:bg-warm-950 dark:text-warm-300"
                  >
                    Remover foto
                  </button>
                }

                <button
                  type="button"
                  (click)="toggleEdit(user)"
                  class="min-h-[40px] rounded-full border border-warm-300 bg-white px-4 text-xs font-semibold text-warm-1000 dark:border-warm-700 dark:bg-warm-950 dark:text-warm-50"
                >
                  {{ editOpen() ? 'Fechar edição' : 'Editar perfil' }}
                </button>
              </div>

              <!-- Formulário de Edição de Perfil e Senha -->
              @if (editOpen()) {
                <div class="space-y-4 border-t border-warm-200 pt-4 dark:border-warm-800">
                  <form (ngSubmit)="saveProfile()" class="space-y-3">
                    <div class="space-y-1">
                      <label class="block text-xs font-semibold text-warm-700 dark:text-warm-300">Nome</label>
                      <input
                        type="text"
                        name="editName"
                        [(ngModel)]="editName"
                        required
                        class="min-h-[48px] w-full rounded-2xl border border-warm-200 bg-white px-4 text-sm text-warm-1000 outline-none focus:border-brand-600 dark:border-warm-800 dark:bg-warm-950 dark:text-warm-50"
                      />
                    </div>
                    <div class="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        (click)="editRole = 'explorador'"
                        class="min-h-[48px] rounded-2xl border px-2 py-2 text-center text-xs font-semibold leading-tight"
                        [class]="editRole === 'explorador' ? 'border-warm-1000 bg-warm-1000 text-warm-150 dark:border-warm-100 dark:bg-warm-100 dark:text-warm-1000' : 'border-warm-200 bg-white text-warm-1000 dark:border-warm-800 dark:bg-warm-950 dark:text-warm-50'"
                      >
                        Explorador(a)
                      </button>
                      <button
                        type="button"
                        (click)="editRole = 'empreendedor'"
                        class="min-h-[48px] rounded-2xl border px-2 py-2 text-center text-xs font-semibold leading-tight"
                        [class]="editRole === 'empreendedor' ? 'border-warm-1000 bg-warm-1000 text-warm-150 dark:border-warm-100 dark:bg-warm-100 dark:text-warm-1000' : 'border-warm-200 bg-white text-warm-1000 dark:border-warm-800 dark:bg-warm-950 dark:text-warm-50'"
                      >
                        Empreendedor(a)
                      </button>
                    </div>
                    <div class="space-y-1">
                      <label class="block text-xs font-semibold text-warm-700 dark:text-warm-300">Bairro / Cidade</label>
                      <input
                        type="text"
                        name="editNeighborhood"
                        [(ngModel)]="editNeighborhood"
                        class="min-h-[48px] w-full rounded-2xl border border-warm-200 bg-white px-4 text-sm text-warm-1000 outline-none focus:border-brand-600 dark:border-warm-800 dark:bg-warm-950 dark:text-warm-50"
                      />
                    </div>
                    <div class="space-y-1">
                      <label class="block text-xs font-semibold text-warm-700 dark:text-warm-300">Bio</label>
                      <textarea
                        name="editBio"
                        [(ngModel)]="editBio"
                        rows="2"
                        placeholder="Conte um pouco sobre você ou seu negócio..."
                        class="w-full rounded-2xl border border-warm-200 bg-white p-3 text-sm text-warm-1000 outline-none focus:border-brand-600 dark:border-warm-800 dark:bg-warm-950 dark:text-warm-50"
                      ></textarea>
                    </div>
                    <button
                      type="submit"
                      class="min-h-[48px] w-full rounded-full bg-brand-700 px-4 text-xs font-semibold text-white dark:bg-brand-400 dark:text-warm-1000"
                    >
                      Salvar alterações
                    </button>
                  </form>

                  <form (ngSubmit)="savePassword()" class="space-y-3 border-t border-warm-200 pt-4 dark:border-warm-800">
                    <p class="font-sora text-xs font-bold uppercase tracking-wider text-warm-700 dark:text-warm-300">
                      Alterar senha
                    </p>
                    <input
                      type="password"
                      name="curPass"
                      [(ngModel)]="currentPassword"
                      placeholder="Senha atual"
                      class="min-h-[48px] w-full rounded-2xl border border-warm-200 bg-white px-4 text-sm text-warm-1000 outline-none focus:border-brand-600 dark:border-warm-800 dark:bg-warm-950 dark:text-warm-50"
                    />
                    <input
                      type="password"
                      name="newPass"
                      [(ngModel)]="newPassword"
                      placeholder="Nova senha (mín. 6 caracteres)"
                      class="min-h-[48px] w-full rounded-2xl border border-warm-200 bg-white px-4 text-sm text-warm-1000 outline-none focus:border-brand-600 dark:border-warm-800 dark:bg-warm-950 dark:text-warm-50"
                    />
                    <button
                      type="submit"
                      class="min-h-[48px] w-full rounded-full border border-warm-1000 px-4 text-xs font-semibold text-warm-1000 dark:border-warm-300 dark:text-warm-50"
                    >
                      Atualizar senha
                    </button>
                  </form>
                </div>
              }
            </div>

            <!-- Área do Empreendedor -->
            <section class="space-y-4 rounded-2xl border border-warm-200 bg-warm-100 p-4 dark:border-warm-800 dark:bg-warm-900">
              <div class="flex items-center justify-between">
                <h3 class="font-sora text-sm font-bold text-warm-1000 dark:text-warm-50">
                  Área do Empreendedor
                </h3>
                <span class="rounded-full bg-[#3B6F4E]/15 px-3 py-1 text-xs font-semibold text-[#3B6F4E] dark:text-[#7ED19D]">
                  Ativo
                </span>
              </div>
              <div class="grid grid-cols-3 gap-2 text-center">
                <div class="rounded-2xl bg-white p-3 dark:bg-warm-950">
                  <p class="font-sora text-lg font-bold text-warm-1000 tabular-nums dark:text-warm-50">
                    {{ store.businessCount() }}
                  </p>
                  <p class="text-xs text-warm-700 dark:text-warm-300">Negócios</p>
                </div>
                <div class="rounded-2xl bg-white p-3 dark:bg-warm-950">
                  <p class="font-sora text-lg font-bold text-warm-1000 tabular-nums dark:text-warm-50">
                    {{ store.contactsGenerated() }}
                  </p>
                  <p class="text-xs text-warm-700 dark:text-warm-300">Contatos</p>
                </div>
                <div class="rounded-2xl bg-white p-3 dark:bg-warm-950">
                  <p class="font-sora text-lg font-bold text-warm-1000 tabular-nums dark:text-warm-50">
                    {{ store.visitedIds().length }}
                  </p>
                  <p class="text-xs text-warm-700 dark:text-warm-300">Visitas</p>
                </div>
              </div>
              <button
                type="button"
                (click)="store.openColaborar('negocio')"
                class="min-h-[48px] w-full rounded-full bg-brand-700 px-4 text-sm font-semibold text-white transition active:scale-[0.98] dark:bg-brand-400 dark:text-warm-1000"
              >
                Cadastrar novo negócio
              </button>
            </section>

            <!-- Salvos & Quero ir -->
            <section class="space-y-3">
              <h3 class="font-sora text-base font-semibold text-warm-1000 dark:text-warm-50">
                Salvos e Quero ir ({{ store.savedPlacesList().length }})
              </h3>
              @if (store.savedPlacesList().length === 0) {
                <p class="rounded-2xl border border-warm-200 p-4 text-sm text-warm-700 dark:border-warm-800 dark:text-warm-300">
                  Você ainda não salvou lugares. Toque em um pin no mapa para salvar.
                </p>
              } @else {
                <div class="space-y-2">
                  @for (p of store.savedPlacesList(); track p.id) {
                    <button
                      type="button"
                      (click)="store.selectPlace(p.id, true)"
                      class="flex min-h-[56px] w-full items-center justify-between gap-3 rounded-2xl border border-warm-200 bg-white px-4 py-3 text-left transition hover:border-brand-600 dark:border-warm-800 dark:bg-warm-900"
                    >
                      <div class="min-w-0">
                        <p class="truncate font-sora text-sm font-semibold text-warm-1000 dark:text-warm-50">
                          {{ p.name }}
                        </p>
                        <p class="text-xs text-warm-700 dark:text-warm-300">
                          {{ store.categoryMeta[p.category].label }} · {{ p.distanceMeters }} m
                        </p>
                      </div>
                      <span class="text-xs font-bold text-brand-700 dark:text-brand-400">Abrir →</span>
                    </button>
                  }
                </div>
              }
            </section>

            <!-- Visitados -->
            <section class="space-y-3">
              <h3 class="font-sora text-base font-semibold text-warm-1000 dark:text-warm-50">
                Lugares visitados ({{ store.visitedPlacesList().length }})
              </h3>
              <div class="space-y-2">
                @for (p of store.visitedPlacesList(); track p.id) {
                  <button
                    type="button"
                    (click)="store.selectPlace(p.id, false)"
                    class="flex min-h-[56px] w-full items-center justify-between gap-3 rounded-2xl border border-warm-200 bg-warm-100 px-4 py-3 text-left dark:border-warm-800 dark:bg-warm-900"
                  >
                    <div class="min-w-0">
                      <p class="truncate font-sora text-sm font-semibold text-warm-1000 dark:text-warm-50">
                        ✓ {{ p.name }}
                      </p>
                      <p class="text-xs text-warm-700 dark:text-warm-300">{{ p.address }}</p>
                    </div>
                  </button>
                }
              </div>
            </section>

            <!-- Envios da comunidade -->
            <section class="space-y-3">
              <h3 class="font-sora text-base font-semibold text-warm-1000 dark:text-warm-50">
                Meus envios ({{ store.submissions().length }})
              </h3>
              <div class="space-y-2">
                @for (sub of store.submissions(); track sub.id) {
                  <div class="flex items-center justify-between gap-3 rounded-2xl border border-warm-200 p-4 dark:border-warm-800">
                    <div class="min-w-0">
                      <p class="truncate font-sora text-sm font-semibold text-warm-1000 dark:text-warm-50">
                        {{ sub.name }}
                      </p>
                      <p class="truncate text-xs text-warm-700 dark:text-warm-300">{{ sub.address }}</p>
                    </div>
                    <span class="shrink-0 rounded-full bg-warm-100 px-3 py-1 text-xs font-semibold text-warm-1000 dark:bg-warm-900 dark:text-warm-50">
                      {{ sub.status }}
                    </span>
                  </div>
                }
              </div>
            </section>

            <!-- Sair da conta -->
            <button
              type="button"
              (click)="logout()"
              class="min-h-[48px] w-full rounded-full border border-[#B43326]/40 px-4 text-sm font-semibold text-[#B43326] transition hover:bg-[#B43326]/10 dark:text-[#FF8C7E]"
            >
              Sair da conta
            </button>
          </div>
        }
      }
    </div>
  `,
})
export class PerfilPanelComponent {
  readonly store = inject(HubuntuStore);
  readonly auth = inject(AuthService);
  closed = output<void>();

  editOpen = signal(false);
  feedback = signal('');
  photoError = signal('');

  editName = '';
  editRole: UserRole = 'explorador';
  editNeighborhood = '';
  editBio = '';
  currentPassword = '';
  newPassword = '';

  toggleEdit(user: { name: string; role: UserRole; neighborhood: string; bio: string }) {
    if (!this.editOpen()) {
      this.editName = user.name;
      this.editRole = user.role;
      this.editNeighborhood = user.neighborhood;
      this.editBio = user.bio;
    }
    this.editOpen.set(!this.editOpen());
    this.photoError.set('');
  }

  async onAvatarSelected(event: Event) {
    const inputEl = event.target as HTMLInputElement;
    const file = inputEl.files?.[0];
    if (!file) return;
    this.photoError.set('');
    try {
      const dataUrl = await processAvatarFile(file);
      this.auth.updateAvatar(dataUrl);
      this.feedback.set('Foto de perfil atualizada!');
    } catch (err) {
      this.photoError.set(err instanceof Error ? err.message : 'Erro ao atualizar foto.');
    } finally {
      inputEl.value = '';
    }
  }

  removeAvatar() {
    this.auth.updateAvatar(null);
    this.feedback.set('Foto removida.');
  }

  saveProfile() {
    const res = this.auth.updateProfile({
      name: this.editName,
      role: this.editRole,
      neighborhood: this.editNeighborhood,
      bio: this.editBio,
    });
    if (!res.ok) {
      this.photoError.set(res.error ?? 'Erro ao salvar perfil.');
      return;
    }
    this.photoError.set('');
    this.feedback.set('Perfil atualizado com sucesso!');
    this.editOpen.set(false);
  }

  async savePassword() {
    this.photoError.set('');
    const res = await this.auth.changePassword(this.currentPassword, this.newPassword);
    if (!res.ok) {
      this.photoError.set(res.error ?? 'Erro ao atualizar senha.');
      return;
    }
    this.currentPassword = '';
    this.newPassword = '';
    this.feedback.set('Senha atualizada com sucesso!');
  }

  logout() {
    this.editOpen.set(false);
    this.feedback.set('');
    this.auth.logout();
  }
}

/**
 * Painel Menu / Acessibilidade / Linha do tempo da Pequena África.
 */
@Component({
  selector: 'app-menu-panel',
  standalone: true,
  imports: [CommonModule],
  host: { class: 'block h-full w-full min-h-0' },
  template: `
    <div class="flex h-full min-h-0 w-full flex-col bg-white dark:bg-warm-950">
      <div class="pt-safe flex shrink-0 items-center justify-between border-b border-warm-200 px-4 pb-3 dark:border-warm-800">
        <span class="font-sora text-lg font-extrabold tracking-[-0.03em] text-warm-1000 dark:text-warm-150">
          hubuntu
        </span>
        <button
          type="button"
          (click)="closed.emit()"
          aria-label="Fechar menu"
          class="flex h-12 w-12 items-center justify-center rounded-full bg-warm-100 text-sm font-bold text-warm-1000 dark:bg-warm-900 dark:text-warm-50"
        >
          ✕
        </button>
      </div>

      <div class="pb-safe min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain p-4 sm:p-6">
        <!-- Preferências & Acessibilidade -->
        <section class="space-y-3">
          <h3 class="font-sora text-base font-semibold text-warm-1000 dark:text-warm-50">
            Aparência e acessibilidade
          </h3>
          <div class="divide-y divide-warm-200 rounded-2xl border border-warm-200 bg-warm-100 px-4 dark:divide-warm-800 dark:border-warm-800 dark:bg-warm-900">
            <div class="flex min-h-[56px] items-center justify-between gap-4 py-3">
              <div>
                <p class="text-sm font-semibold text-warm-1000 dark:text-warm-50">Modo escuro</p>
                <p class="text-xs text-warm-700 dark:text-warm-300">Paleta noturna com terracota clara</p>
              </div>
              <button
                type="button"
                (click)="store.isDark.set(!store.isDark())"
                [attr.aria-pressed]="store.isDark()"
                class="min-h-[40px] min-w-[72px] rounded-full px-4 text-xs font-bold transition"
                [class]="store.isDark() ? 'bg-brand-400 text-warm-1000' : 'bg-white text-warm-1000 border border-warm-200'"
              >
                {{ store.isDark() ? 'Ativo' : 'Off' }}
              </button>
            </div>
            <div class="flex min-h-[56px] items-center justify-between gap-4 py-3">
              <div>
                <p class="text-sm font-semibold text-warm-1000 dark:text-warm-50">Reduzir transparência</p>
                <p class="text-xs text-warm-700 dark:text-warm-300">Troca Liquid Glass por superfícies sólidas</p>
              </div>
              <button
                type="button"
                (click)="store.reduceTransparency.set(!store.reduceTransparency())"
                [attr.aria-pressed]="store.reduceTransparency()"
                class="min-h-[40px] min-w-[72px] rounded-full px-4 text-xs font-bold transition"
                [class]="store.reduceTransparency() ? 'bg-brand-700 text-white dark:bg-brand-400 dark:text-warm-1000' : 'bg-white text-warm-1000 border border-warm-200 dark:bg-warm-950 dark:text-warm-50 dark:border-warm-800'"
              >
                {{ store.reduceTransparency() ? 'Ativo' : 'Off' }}
              </button>
            </div>
            <div class="flex min-h-[56px] items-center justify-between gap-4 py-3">
              <div>
                <p class="text-sm font-semibold text-warm-1000 dark:text-warm-50">Mapa offline</p>
                <p class="text-xs text-warm-700 dark:text-warm-300">Pacote local da Pequena África pronto</p>
              </div>
              <button
                type="button"
                (click)="store.isOffline.set(!store.isOffline())"
                [attr.aria-pressed]="store.isOffline()"
                class="min-h-[40px] min-w-[72px] rounded-full px-4 text-xs font-bold transition"
                [class]="store.isOffline() ? 'bg-brand-700 text-white dark:bg-brand-400 dark:text-warm-1000' : 'bg-white text-warm-1000 border border-warm-200 dark:bg-warm-950 dark:text-warm-50 dark:border-warm-800'"
              >
                {{ store.isOffline() ? 'Ativo' : 'Off' }}
              </button>
            </div>
          </div>
        </section>

        <!-- Linha do tempo Pequena África -->
        <section class="space-y-4">
          <h3 class="font-sora text-base font-semibold text-warm-1000 dark:text-warm-50">
            História da Pequena África
          </h3>
          <div class="space-y-4 border-l-2 border-brand-600/40 pl-4">
            @for (m of store.timeline; track m.year) {
              <div class="space-y-1">
                <span class="inline-block rounded-full bg-brand-100 px-3 py-1 text-xs font-bold text-brand-700 tabular-nums dark:bg-brand-600/25 dark:text-brand-400">
                  {{ m.year }}
                </span>
                <h4 class="font-sora text-sm font-bold text-warm-1000 dark:text-warm-50">
                  {{ m.title }}
                </h4>
                <p class="font-literata text-sm leading-6 text-warm-700 dark:text-warm-300">
                  {{ m.narrative }}
                </p>
              </div>
            }
          </div>
        </section>

        <!-- Sobre o hubuntu -->
        <section class="space-y-2 rounded-2xl border border-warm-200 bg-warm-100 p-4 dark:border-warm-800 dark:bg-warm-900">
          <h3 class="font-sora text-sm font-bold text-warm-1000 dark:text-warm-50">Sobre o hubuntu</h3>
          <p class="font-literata text-sm leading-6 text-warm-700 dark:text-warm-300">
            Guia digital vivo de memória, cultura e afroempreendedorismo da Pequena África (Saúde, Gamboa e Santo Cristo), desenvolvido por Alex e Wallace com apoio SEBRAE Supernova.
          </p>
          <p class="text-xs font-medium text-warm-700 dark:text-warm-400">
            Grid oficial 8pt · WCAG AA · Vidro para navegar, não para ler.
          </p>
        </section>
      </div>
    </div>
  `,
})
export class MenuPanelComponent {
  readonly store = inject(HubuntuStore);
  closed = output<void>();
}

/**
 * Painel Colaborar (Cadastrar negócio / Sugerir lugar / Correção).
 */
@Component({
  selector: 'app-colaborar-panel',
  standalone: true,
  imports: [CommonModule, FormsModule],
  host: { class: 'block h-full w-full min-h-0' },
  template: `
    <div class="flex h-full min-h-0 w-full flex-col bg-white dark:bg-warm-950">
      <div class="pt-safe flex shrink-0 items-center justify-between border-b border-warm-200 px-4 pb-3 dark:border-warm-800">
        <h2 class="font-sora text-base font-bold text-warm-1000 dark:text-warm-50">
          Colaborar com o mapa
        </h2>
        <button
          type="button"
          (click)="closed.emit()"
          aria-label="Fechar formulário"
          class="flex h-12 w-12 items-center justify-center rounded-full bg-warm-100 text-sm font-bold text-warm-1000 dark:bg-warm-900 dark:text-warm-50"
        >
          ✕
        </button>
      </div>

      <div class="pb-safe min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain p-4 sm:p-6">
        @if (submitted()) {
          <div class="space-y-4 rounded-2xl border border-[#3B6F4E]/40 bg-[#3B6F4E]/10 p-6 text-center">
            <div class="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#3B6F4E] text-xl font-bold text-white">
              ✓
            </div>
            <h3 class="font-sora text-lg font-bold text-warm-1000 dark:text-warm-50">
              Contribuição enviada!
            </h3>
            <p class="text-sm leading-6 text-warm-700 dark:text-warm-300">
              Obrigado por fortalecer o mapa da Pequena África. Você pode acompanhar o status no seu Perfil.
            </p>
            <button
              type="button"
              (click)="resetAndClose()"
              class="min-h-[48px] w-full rounded-full bg-brand-700 px-6 text-sm font-semibold text-white dark:bg-brand-400 dark:text-warm-1000"
            >
              Voltar ao mapa
            </button>
          </div>
        } @else {
          <!-- Tipo de contribuição -->
          <div class="grid grid-cols-3 gap-2">
            <button
              type="button"
              (click)="store.colaborarKind.set('negocio')"
              class="min-h-[48px] rounded-2xl border px-3 text-xs font-semibold transition"
              [class]="store.colaborarKind() === 'negocio' ? 'border-brand-700 bg-brand-700 text-white dark:border-brand-400 dark:bg-brand-400 dark:text-warm-1000' : 'border-warm-200 bg-warm-100 text-warm-1000 dark:border-warm-800 dark:bg-warm-900 dark:text-warm-50'"
            >
              Negócio
            </button>
            <button
              type="button"
              (click)="store.colaborarKind.set('lugar')"
              class="min-h-[48px] rounded-2xl border px-3 text-xs font-semibold transition"
              [class]="store.colaborarKind() === 'lugar' ? 'border-brand-700 bg-brand-700 text-white dark:border-brand-400 dark:bg-brand-400 dark:text-warm-1000' : 'border-warm-200 bg-warm-100 text-warm-1000 dark:border-warm-800 dark:bg-warm-900 dark:text-warm-50'"
            >
              Novo lugar
            </button>
            <button
              type="button"
              (click)="store.colaborarKind.set('correcao')"
              class="min-h-[48px] rounded-2xl border px-3 text-xs font-semibold transition"
              [class]="store.colaborarKind() === 'correcao' ? 'border-brand-700 bg-brand-700 text-white dark:border-brand-400 dark:bg-brand-400 dark:text-warm-1000' : 'border-warm-200 bg-warm-100 text-warm-1000 dark:border-warm-800 dark:bg-warm-900 dark:text-warm-50'"
            >
              Correção
            </button>
          </div>

          <form (ngSubmit)="submit()" class="space-y-4">
            <div class="space-y-2">
              <label class="block text-xs font-semibold text-warm-700 dark:text-warm-300">
                Nome do negócio ou lugar *
              </label>
              <input
                type="text"
                name="name"
                [(ngModel)]="name"
                required
                placeholder="Ex.: Ateliê Axé da Gamboa"
                class="min-h-[48px] w-full rounded-2xl border border-warm-200 bg-warm-100 px-4 text-sm text-warm-1000 outline-none focus:border-brand-600 dark:border-warm-800 dark:bg-warm-900 dark:text-warm-50"
              />
            </div>

            <div class="space-y-2">
              <label class="block text-xs font-semibold text-warm-700 dark:text-warm-300">
                Categoria
              </label>
              <div class="grid grid-cols-2 gap-2">
                @for (cat of store.categories; track cat) {
                  <button
                    type="button"
                    (click)="category = cat"
                    class="min-h-[48px] rounded-2xl border px-3 text-xs font-semibold transition"
                    [class]="category === cat ? 'border-warm-1000 bg-warm-1000 text-warm-150 dark:border-warm-100 dark:bg-warm-100 dark:text-warm-1000' : 'border-warm-200 bg-white text-warm-1000 dark:border-warm-800 dark:bg-warm-900 dark:text-warm-50'"
                  >
                    {{ store.categoryMeta[cat].label }}
                  </button>
                }
              </div>
            </div>

            <div class="space-y-2">
              <label class="block text-xs font-semibold text-warm-700 dark:text-warm-300">
                Endereço na Pequena África *
              </label>
              <input
                type="text"
                name="address"
                [(ngModel)]="address"
                required
                placeholder="Rua, número e bairro (Saúde, Gamboa...)"
                class="min-h-[48px] w-full rounded-2xl border border-warm-200 bg-warm-100 px-4 text-sm text-warm-1000 outline-none focus:border-brand-600 dark:border-warm-800 dark:bg-warm-900 dark:text-warm-50"
              />
            </div>

            <div class="space-y-2">
              <label class="block text-xs font-semibold text-warm-700 dark:text-warm-300">
                Instagram ou WhatsApp
              </label>
              <input
                type="text"
                name="contact"
                [(ngModel)]="contact"
                placeholder="@perfil ou (21) 99999-0000"
                class="min-h-[48px] w-full rounded-2xl border border-warm-200 bg-warm-100 px-4 text-sm text-warm-1000 outline-none focus:border-brand-600 dark:border-warm-800 dark:bg-warm-900 dark:text-warm-50"
              />
            </div>

            <div class="space-y-2">
              <label class="block text-xs font-semibold text-warm-700 dark:text-warm-300">
                História, horário ou observação
              </label>
              <textarea
                name="notes"
                [(ngModel)]="notes"
                rows="3"
                placeholder="Conte um pouco sobre o espaço ou o que deve ser atualizado..."
                class="w-full rounded-2xl border border-warm-200 bg-warm-100 p-4 text-sm text-warm-1000 outline-none focus:border-brand-600 dark:border-warm-800 dark:bg-warm-900 dark:text-warm-50"
              ></textarea>
            </div>

            @if (error()) {
              <p class="text-xs font-semibold text-[#B43326]">{{ error() }}</p>
            }

            <button
              type="submit"
              class="min-h-[48px] w-full rounded-full bg-brand-700 px-6 text-sm font-semibold text-white transition active:scale-[0.98] dark:bg-brand-400 dark:text-warm-1000"
            >
              Enviar contribuição
            </button>
          </form>
        }
      </div>
    </div>
  `,
})
export class ColaborarPanelComponent {
  readonly store = inject(HubuntuStore);
  closed = output<void>();

  name = '';
  category: CategoryId = 'gastronomia';
  address = '';
  contact = '';
  notes = '';
  submitted = signal(false);
  error = signal('');

  constructor() {
    effect(() => {
      const prefill = this.store.colaborarPlaceName();
      if (prefill) this.name = prefill;
    });
  }

  submit() {
    if (!this.name.trim() || !this.address.trim()) {
      this.error.set('Preencha o nome e o endereço para continuar.');
      return;
    }
    this.error.set('');
    this.store.addSubmission({
      kind: this.store.colaborarKind(),
      name: this.name.trim(),
      category: this.category,
      address: this.address.trim(),
      contact: this.contact.trim() || 'Não informado',
      notes: this.notes.trim(),
    });
    this.submitted.set(true);
  }

  resetAndClose() {
    this.name = '';
    this.address = '';
    this.contact = '';
    this.notes = '';
    this.submitted.set(false);
    this.closed.emit();
  }
}
