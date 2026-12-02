// Backup file: everything the app stores, in one JSON file the person can keep
// (Google Drive, email to themselves...) and load back on a new phone.
// Pure functions only; reading and writing storage lives in storage.ts.

export const BACKUP_APP = 'gym-plan';
export const BACKUP_VERSION = 1;

export interface BackupFile {
  app: typeof BACKUP_APP;
  version: typeof BACKUP_VERSION;
  savedAt: string;
  /** Storage key -> stored value (already parsed JSON). */
  data: Record<string, unknown>;
}

export function makeBackup(data: Record<string, unknown>, now: Date): BackupFile {
  return { app: BACKUP_APP, version: BACKUP_VERSION, savedAt: now.toISOString(), data };
}

export function backupFileName(now: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `1111-fitness-backup-${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}.json`;
}

export type ParseResult = { ok: true; backup: BackupFile } | { ok: false; error: string };

/** Checks a backup file's text. Only keys this app knows about are kept. */
export function parseBackup(text: string, knownKeys: readonly string[]): ParseResult {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, error: "This isn't an 11:11 Fitness backup file." };
  }
  const b = raw as Partial<BackupFile>;
  if (!b || typeof b !== 'object' || b.app !== BACKUP_APP || typeof b.data !== 'object' || b.data === null) {
    return { ok: false, error: "This isn't an 11:11 Fitness backup file." };
  }
  if (b.version !== BACKUP_VERSION) {
    return { ok: false, error: 'This backup was made by a newer version of the app. Update the app and try again.' };
  }
  const data: Record<string, unknown> = {};
  for (const key of knownKeys) if (key in b.data) data[key] = (b.data as Record<string, unknown>)[key];
  if (Object.keys(data).length === 0) return { ok: false, error: 'This backup is empty.' };
  return { ok: true, backup: { app: BACKUP_APP, version: BACKUP_VERSION, savedAt: String(b.savedAt ?? ''), data } };
}
