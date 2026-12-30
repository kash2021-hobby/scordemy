/**
 * Sends the furthest page the student has reached, one request at a time. Pages
 * turned while a request is on its way go out together in the next one.
 */
export function pageReporter(send: (page: number) => Promise<unknown>) {
  let best = 0;
  let sent = 0;
  let sending: Promise<void> | null = null;

  async function run() {
    while (sent < best) {
      const page = best;
      try {
        await send(page);
      } catch {
        return; // The next page turned tries again.
      }
      sent = page;
    }
  }

  return {
    reached(page: number) {
      if (page > best) best = page;
      if (sent >= best || sending) return;
      sending = run().finally(() => {
        sending = null;
      });
    },
    /** Resolves when nothing is on its way, so the list we go back to is up to date. */
    settled(): Promise<void> {
      return sending ?? Promise.resolve();
    },
  };
}
