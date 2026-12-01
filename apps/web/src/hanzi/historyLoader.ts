import type { ComponentType } from 'react';

export type HistoryView = ComponentType<{ glyph: string }>;

/** Upper bound for one chunk fetch attempt; a stalled request becomes an error with retry. */
export const HISTORY_LOAD_TIMEOUT_MS = 8000;

let loaded: HistoryView | null = null;

/** Already-loaded view (warm path: render synchronously, no spinner). */
export const loadedHistoryView = (): HistoryView | null => loaded;

/**
 * Loads the history view chunk with a hard timeout. Success is memoised; failure and timeout are
 * NOT, so "Thử lại" starts a fresh attempt. `importer` is injectable for tests.
 */
export function loadHistoryView(
  timeoutMs = HISTORY_LOAD_TIMEOUT_MS,
  importer: () => Promise<{ default: HistoryView }> = () => import('./HanziHistoryView'),
): Promise<HistoryView> {
  if (loaded) return Promise.resolve(loaded);
  return new Promise<HistoryView>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('history-chunk-timeout')), timeoutMs);
    importer().then(
      (m) => {
        clearTimeout(timer);
        loaded = m.default;
        resolve(m.default);
      },
      (e) => {
        clearTimeout(timer);
        reject(e);
      },
    );
  });
}

/** Idle/hover prefetch; errors are swallowed (the visible load path reports them). */
export function prefetchHistoryView(): void {
  void loadHistoryView().catch(() => undefined);
}
