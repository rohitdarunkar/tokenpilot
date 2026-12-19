import { getPublicReport, type PublicReport, type StorageConfig } from "./storage";

/** Server-only: builds the storage config from env. Returns null when Supabase is not configured. */
export function getStorage(): StorageConfig | null {
  const url = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRoleKey) return null;
  return { url: url.replace(/\/$/, ""), serviceRoleKey, fetchFn: fetch };
}

export async function loadPublicReport(id: string): Promise<PublicReport | null> {
  const cfg = getStorage();
  if (!cfg) return null;
  try {
    return await getPublicReport(cfg, id);
  } catch {
    return null;
  }
}
