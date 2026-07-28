
export type UserActionType = "login" | "property_viewed" | "pdf_generated" | "template_used";

export interface UserLogEntry {
  timestamp: string; // ISO format
  userEmail: string;
  action: UserActionType;
  details?: Record<string, any>;
}

const LOG_STORAGE_KEY = "userActionLogs";

// Garde-fou : évite une croissance illimitée du localStorage.
const MAX_LOG_ENTRIES = 500;

function safeParseLogs(raw: string | null): UserLogEntry[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    // Données corrompues : on repart d'une liste vide plutôt que de crasher.
    return [];
  }
}

export function logUserAction(
  userEmail: string,
  action: UserActionType,
  details?: Record<string, any>
) {
  const entry: UserLogEntry = {
    timestamp: new Date().toISOString(),
    userEmail,
    action,
    details,
  };
  const logs = safeParseLogs(localStorage.getItem(LOG_STORAGE_KEY));
  logs.push(entry);
  // On ne conserve que les entrées les plus récentes.
  const trimmed = logs.slice(-MAX_LOG_ENTRIES);
  localStorage.setItem(LOG_STORAGE_KEY, JSON.stringify(trimmed));
}

// API to fetch all logs (for future migration)
export function getUserLogs(): UserLogEntry[] {
  return safeParseLogs(localStorage.getItem(LOG_STORAGE_KEY));
}

export function clearUserLogs() {
  localStorage.removeItem(LOG_STORAGE_KEY);
}
