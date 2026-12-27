import type { PasswordEntry } from '@/features/vault-management';

/**
 * Normaliza una entrada descifrada. Un `.enc` es un archivo externo: no se
 * puede confiar en que tenga la forma exacta que genera la app. Se exigen
 * los campos imprescindibles y se rellenan los opcionales con valores
 * seguros para que un archivo manipulado no rompa el render.
 */
export function normalizePasswordEntry(value: unknown): PasswordEntry | null {
  if (!value || typeof value !== 'object') {
    return null;
  }

  const entry = value as Record<string, unknown>;

  if (
    typeof entry.id !== 'string' ||
    typeof entry.title !== 'string' ||
    typeof entry.username !== 'string' ||
    typeof entry.password !== 'string'
  ) {
    return null;
  }

  return {
    id: entry.id,
    title: entry.title,
    username: entry.username,
    password: entry.password,
    url: typeof entry.url === 'string' ? entry.url : '',
    category:
      typeof entry.category === 'string' && entry.category
        ? entry.category
        : 'web',
    favorite: entry.favorite === true,
  };
}
