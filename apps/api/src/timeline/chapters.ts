const LINE = /^(\d+):(\d{2})\s+(.+)$/;

export type ParsedChapter = { n: number; title: string; startS: number };

/** Parse lines of `mm:ss Title`. Empty input yields no chapters. */
export function parseChapters(text: string | undefined): ParsedChapter[] {
  if (!text?.trim()) return [];
  const chapters: ParsedChapter[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    const match = LINE.exec(line);
    if (!match) {
      throw new Error(`Chapter line must look like "7:35 Friction": ${line}`);
    }
    const minutes = Number(match[1]);
    const seconds = Number(match[2]);
    if (seconds > 59) {
      throw new Error(`Chapter seconds must be 00–59: ${line}`);
    }
    chapters.push({
      n: chapters.length + 1,
      title: match[3].trim(),
      startS: minutes * 60 + seconds,
    });
  }
  return chapters;
}
