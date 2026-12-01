import { describe, expect, it, vi } from 'vitest';
import { loadHistoryView } from './historyLoader';

describe('loadHistoryView', () => {
  // Order matters: module state memoises the first success.
  it('rejects when the import fails', async () => {
    await expect(loadHistoryView(50, () => Promise.reject(new Error('x')))).rejects.toThrow('x');
  });

  it('rejects a stalled import after the timeout, then a retry can succeed and is memoised', async () => {
    vi.useFakeTimers();
    const never = () => new Promise<{ default: never }>(() => undefined);
    const p = loadHistoryView(50, never);
    const assertion = expect(p).rejects.toThrow('history-chunk-timeout');
    await vi.advanceTimersByTimeAsync(60);
    await assertion;
    vi.useRealTimers();
    const View = (() => null) as never;
    const ok = await loadHistoryView(50, () => Promise.resolve({ default: View }));
    expect(ok).toBe(View);
    const importer = vi.fn();
    expect(await loadHistoryView(50, importer)).toBe(View);
    expect(importer).not.toHaveBeenCalled();
  });
});
