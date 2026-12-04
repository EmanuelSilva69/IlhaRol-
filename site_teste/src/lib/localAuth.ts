import { INITIAL_USER_PROFILE } from "../data/mockUser";
import type { AuthMode, UserProfile, UserRole } from "../types/event";

export const LOCAL_ACCOUNTS_KEY = "ilharole:local-accounts:v1";
export const DEMO_EMAIL = "produtor@example.com";
export const DEMO_PASSWORD = "demo1234";
export const DEMO_PROFILE: UserProfile = {
  ...INITIAL_USER_PROFILE,
  id: "user-demo",
  organizerId: "user-demo",
  email: DEMO_EMAIL,
};

export interface LocalAccount {
  email: string;
  password: string;
  profile: UserProfile;
}

export interface LocalAuthResult {
  token: string;
  profile: UserProfile;
  mode: AuthMode;
}

export class LocalAuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "LocalAuthError";
  }
}

export function isLocalAuthError(error: unknown): error is LocalAuthError {
  return error instanceof LocalAuthError;
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function readLocalAccounts(): LocalAccount[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(LOCAL_ACCOUNTS_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(
      (item): item is LocalAccount =>
        Boolean(item) &&
        typeof item === "object" &&
        typeof (item as LocalAccount).email === "string" &&
        typeof (item as LocalAccount).password === "string" &&
        Boolean((item as LocalAccount).profile),
    );
  } catch {
    return [];
  }
}

function writeLocalAccounts(accounts: LocalAccount[]): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(LOCAL_ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // Sem persistência disponível: a conta ainda funciona nesta sessão.
  }
}

export function demoLogin(): LocalAuthResult {
  const account = readLocalAccounts().find(
    (item) => item.email === DEMO_EMAIL,
  );
  return {
    token: "local:demo",
    profile: account?.profile ?? { ...DEMO_PROFILE },
    mode: "demo",
  };
}

export function loginLocal(
  email: string,
  password: string,
): LocalAuthResult {
  const normalized = normalizeEmail(email);

  if (normalized === DEMO_EMAIL) {
    const account = readLocalAccounts().find(
      (item) => item.email === DEMO_EMAIL,
    );
    if (password !== DEMO_PASSWORD && account?.password !== password) {
      throw new LocalAuthError("E-mail ou senha não conferem.");
    }
    return {
      token: "local:demo",
      profile: account?.profile ?? { ...DEMO_PROFILE },
      mode: "demo",
    };
  }

  const account = readLocalAccounts().find(
    (item) => item.email === normalized,
  );
  if (!account) {
    throw new LocalAuthError(
      "Não encontramos essa conta neste navegador. Use a conta de demonstração ou crie uma conta.",
    );
  }
  if (account.password !== password) {
    throw new LocalAuthError("E-mail ou senha não conferem.");
  }

  return {
    token: `local:${account.profile.id}`,
    profile: account.profile,
    mode: "local",
  };
}

export function registerLocal(input: {
  name: string;
  email: string;
  password: string;
  neighborhood: string;
  interests: string[];
  role?: UserRole;
}): LocalAuthResult {
  const email = normalizeEmail(input.email);
  if (email === DEMO_EMAIL) {
    throw new LocalAuthError(
      "Este e-mail é reservado para a conta de demonstração.",
    );
  }
  if (input.password.length < 8) {
    throw new LocalAuthError("A senha precisa ter pelo menos 8 caracteres.");
  }

  const accounts = readLocalAccounts();
  if (accounts.some((item) => item.email === email)) {
    throw new LocalAuthError(
      "Já existe uma conta com este e-mail neste navegador. Entre com ela.",
    );
  }

  const now = new Date();
  const profile: UserProfile = {
    id: `local-${now.getTime()}`,
    organizerId: `local-${now.getTime()}`,
    name: input.name.trim(),
    email,
    neighborhood: input.neighborhood,
    interests: input.interests,
    bio: "",
    role: input.role ?? "visitor",
    memberSince: now.toISOString().slice(0, 10),
    notificationPreferences: {
      newEvents: true,
      eventChanges: true,
      weeklySummary: false,
    },
  };

  writeLocalAccounts([...accounts, { email, password: input.password, profile }]);

  return {
    token: `local:${profile.id}`,
    profile,
    mode: "local",
  };
}

export function forgotLocalPassword(email: string): { message: string } {
  void email;
  return {
    message:
      "Se este e-mail estiver cadastrado, você receberá as instruções para redefinir a senha.",
  };
}

export function changeLocalPassword(
  email: string,
  currentPassword: string,
  nextPassword: string,
): void {
  const normalized = normalizeEmail(email);
  const accounts = readLocalAccounts();
  const index = accounts.findIndex((item) => item.email === normalized);

  if (nextPassword.length < 8) {
    throw new LocalAuthError("A nova senha precisa ter pelo menos 8 caracteres.");
  }

  if (index >= 0) {
    if (accounts[index].password !== currentPassword) {
      throw new LocalAuthError("Senha atual não confere.");
    }
    accounts[index] = { ...accounts[index], password: nextPassword };
    writeLocalAccounts(accounts);
    return;
  }

  if (normalized === DEMO_EMAIL && currentPassword === DEMO_PASSWORD) {
    writeLocalAccounts([
      ...accounts,
      {
        email: DEMO_EMAIL,
        password: nextPassword,
        profile: { ...DEMO_PROFILE, email: DEMO_EMAIL },
      },
    ]);
    return;
  }

  throw new LocalAuthError(
    "Senha atual não confere. Entre novamente para atualizar seus dados.",
  );
}

/** Mantém o perfil da conta local em sincronia com as edições do Perfil. */
export function syncLocalAccountProfile(profile: UserProfile): void {
  const accounts = readLocalAccounts();
  const index = accounts.findIndex(
    (item) => item.profile.id === profile.id || item.email === profile.email,
  );
  if (index < 0) {
    return;
  }
  accounts[index] = { ...accounts[index], profile };
  writeLocalAccounts(accounts);
}
