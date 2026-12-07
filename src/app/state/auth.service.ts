import { computed, Injectable, signal } from '@angular/core';

export type UserRole = 'explorador' | 'empreendedor';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  neighborhood: string;
  bio: string;
  avatarDataUrl: string | null;
  createdAt: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  neighborhood: string;
  bio?: string;
  avatarDataUrl?: string | null;
}

export interface UpdateProfilePayload {
  name: string;
  role: UserRole;
  neighborhood: string;
  bio: string;
}

const ACCOUNTS_KEY = 'hubuntu_accounts_v1';
const SESSION_KEY = 'hubuntu_session_user_id_v1';

/**
 * Hash simples determinístico + fallback síncrono (SHA-256 via Web Crypto quando disponível).
 * Evita salvar senhas em texto puro no localStorage.
 */
async function hashPassword(password: string): Promise<string> {
  const salted = `hubuntu::pa::${password}`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const bytes = new TextEncoder().encode(salted);
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let h = 2166136261;
  for (let i = 0; i < salted.length; i++) {
    h ^= salted.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `fnv1a_${(h >>> 0).toString(16)}`;
}

/**
 * Redimensiona e recorta (center-crop) uma foto enviada para 256×256 JPEG,
 * garantindo nitidez e tamanho compacto (~15-25 KB) para persistência local.
 */
export function processAvatarFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Selecione um arquivo de imagem (JPG, PNG ou WebP).'));
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      reject(new Error('A imagem deve ter no máximo 10 MB.'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Não foi possível ler a imagem selecionada.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Formato de imagem inválido.'));
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Erro ao processar a imagem no navegador.'));
          return;
        }
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private accounts = signal<UserAccount[]>([]);
  private sessionUserId = signal<string | null>(null);

  currentUser = computed<UserAccount | null>(() => {
    const id = this.sessionUserId();
    if (!id) return null;
    return this.accounts().find((a) => a.id === id) ?? null;
  });

  isAuthenticated = computed(() => this.currentUser() !== null);

  initials = computed(() => {
    const user = this.currentUser();
    if (!user?.name) return '';
    const parts = user.name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  });

  constructor() {
    this.hydrate();
  }

  private async hydrate() {
    try {
      const raw = localStorage.getItem(ACCOUNTS_KEY);
      const savedSession = localStorage.getItem(SESSION_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as UserAccount[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          this.accounts.set(parsed);
          if (savedSession && parsed.some((u) => u.id === savedSession)) {
            this.sessionUserId.set(savedSession);
          }
          return;
        }
      }
    } catch {
      // ignore corrupted localStorage and re-seed demo
    }

    // Conta demo pré-cadastrada (carla@hubuntu.rio / 123456)
    const demoHash = await hashPassword('123456');
    const demoAccount: UserAccount = {
      id: 'demo-carla',
      name: 'Carla Luiza',
      email: 'carla@hubuntu.rio',
      passwordHash: demoHash,
      role: 'empreendedor',
      neighborhood: 'Saúde, RJ',
      bio: 'Exploradora e afroempreendedora apaixonada pela memória viva da Pequena África.',
      avatarDataUrl: null,
      createdAt: new Date().toISOString(),
    };
    this.accounts.set([demoAccount]);
    this.persistAccounts([demoAccount]);
  }

  private persistAccounts(list: UserAccount[]) {
    try {
      localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(list));
    } catch {
      // quota exceeded fallback
    }
  }

  private persistSession(userId: string | null) {
    try {
      if (userId) localStorage.setItem(SESSION_KEY, userId);
      else localStorage.removeItem(SESSION_KEY);
    } catch {
      // ignore storage errors
    }
  }

  async register(payload: RegisterPayload): Promise<{ ok: boolean; error?: string }> {
    const email = payload.email.trim().toLowerCase();
    const name = payload.name.trim();
    if (name.length < 2) {
      return { ok: false, error: 'Informe seu nome completo.' };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { ok: false, error: 'Informe um e-mail válido.' };
    }
    if (payload.password.length < 6) {
      return { ok: false, error: 'A senha precisa ter pelo menos 6 caracteres.' };
    }
    if (this.accounts().some((a) => a.email === email)) {
      return { ok: false, error: 'Já existe uma conta cadastrada com este e-mail.' };
    }

    const passwordHash = await hashPassword(payload.password);
    const account: UserAccount = {
      id: `usr-${Date.now()}`,
      name,
      email,
      passwordHash,
      role: payload.role,
      neighborhood: payload.neighborhood.trim() || 'Pequena África, RJ',
      bio: payload.bio?.trim() || '',
      avatarDataUrl: payload.avatarDataUrl ?? null,
      createdAt: new Date().toISOString(),
    };

    const next = [account, ...this.accounts()];
    this.accounts.set(next);
    this.persistAccounts(next);
    this.sessionUserId.set(account.id);
    this.persistSession(account.id);
    return { ok: true };
  }

  async login(emailRaw: string, password: string): Promise<{ ok: boolean; error?: string }> {
    const email = emailRaw.trim().toLowerCase();
    const user = this.accounts().find((a) => a.email === email);
    if (!user) {
      return { ok: false, error: 'Nenhuma conta encontrada com este e-mail.' };
    }
    const hash = await hashPassword(password);
    if (hash !== user.passwordHash) {
      return { ok: false, error: 'Senha incorreta. Tente novamente.' };
    }
    this.sessionUserId.set(user.id);
    this.persistSession(user.id);
    return { ok: true };
  }

  async loginDemo(): Promise<{ ok: boolean; error?: string }> {
    if (!this.accounts().some((a) => a.email === 'carla@hubuntu.rio')) {
      await this.hydrate();
    }
    return this.login('carla@hubuntu.rio', '123456');
  }

  logout() {
    this.sessionUserId.set(null);
    this.persistSession(null);
  }

  updateAvatar(avatarDataUrl: string | null) {
    const cur = this.currentUser();
    if (!cur) return;
    const next = this.accounts().map((a) =>
      a.id === cur.id ? { ...a, avatarDataUrl } : a
    );
    this.accounts.set(next);
    this.persistAccounts(next);
  }

  updateProfile(patch: UpdateProfilePayload): { ok: boolean; error?: string } {
    const cur = this.currentUser();
    if (!cur) return { ok: false, error: 'Usuário não autenticado.' };
    if (patch.name.trim().length < 2) {
      return { ok: false, error: 'O nome precisa ter pelo menos 2 caracteres.' };
    }
    const next = this.accounts().map((a) =>
      a.id === cur.id
        ? {
            ...a,
            name: patch.name.trim(),
            role: patch.role,
            neighborhood: patch.neighborhood.trim() || 'Pequena África, RJ',
            bio: patch.bio.trim(),
          }
        : a
    );
    this.accounts.set(next);
    this.persistAccounts(next);
    return { ok: true };
  }

  async changePassword(
    currentPassword: string,
    newPassword: string
  ): Promise<{ ok: boolean; error?: string }> {
    const cur = this.currentUser();
    if (!cur) return { ok: false, error: 'Usuário não autenticado.' };
    const currentHash = await hashPassword(currentPassword);
    if (currentHash !== cur.passwordHash) {
      return { ok: false, error: 'Senha atual incorreta.' };
    }
    if (newPassword.length < 6) {
      return { ok: false, error: 'A nova senha deve ter pelo menos 6 caracteres.' };
    }
    const newHash = await hashPassword(newPassword);
    const next = this.accounts().map((a) =>
      a.id === cur.id ? { ...a, passwordHash: newHash } : a
    );
    this.accounts.set(next);
    this.persistAccounts(next);
    return { ok: true };
  }
}
