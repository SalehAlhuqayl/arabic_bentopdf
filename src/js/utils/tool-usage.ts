// Local-only tool usage history (never leaves the device).
import {
  getStoredItem,
  setStoredItem,
  removeStoredItem,
} from './safe-storage.js';

export const TOOL_USAGE_KEY = 'toolUsage';

export interface ToolUsageEntry {
  count: number;
  lastUsed: number;
}

export type ToolUsage = Record<string, ToolUsageEntry>;

const isValidEntry = (value: unknown): value is ToolUsageEntry =>
  typeof value === 'object' &&
  value !== null &&
  typeof (value as ToolUsageEntry).count === 'number' &&
  typeof (value as ToolUsageEntry).lastUsed === 'number';

export const getToolUsage = (): ToolUsage => {
  try {
    const raw = getStoredItem(TOOL_USAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return {};
    const usage: ToolUsage = {};
    for (const [id, entry] of Object.entries(parsed)) {
      if (isValidEntry(entry)) usage[id] = entry;
    }
    return usage;
  } catch {
    return {};
  }
};

export const recordToolUsage = (toolId: string, now = Date.now()): void => {
  try {
    const usage = getToolUsage();
    const entry = usage[toolId];
    usage[toolId] = { count: (entry?.count ?? 0) + 1, lastUsed: now };
    setStoredItem(TOOL_USAGE_KEY, JSON.stringify(usage));
  } catch {
    // Fail silently if storage is unavailable.
  }
};

export const getTopTools = (usage: ToolUsage, limit = 4): string[] =>
  Object.entries(usage)
    .filter(([, entry]) => entry.count > 0)
    .sort(([, a], [, b]) => b.count - a.count || b.lastUsed - a.lastUsed)
    .slice(0, limit)
    .map(([id]) => id);

export const clearToolUsage = (): void => {
  removeStoredItem(TOOL_USAGE_KEY);
};
