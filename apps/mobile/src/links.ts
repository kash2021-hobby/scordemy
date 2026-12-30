/** A student screen that a link can open. */
export type StudentLink =
  | { screen: "home" }
  | { screen: "journey" }
  | { screen: "gk" }
  | { screen: "you" }
  | { screen: "batch"; courseId?: string }
  | { screen: "mocks"; mockId?: string }
  | { screen: "watch"; courseId: string; videoId: string }
  | { screen: "notes"; fileId: string; title?: string; pages?: number };

function decode(value: string) {
  try {
    return decodeURIComponent(value.replace(/\+/g, " "));
  } catch {
    return "";
  }
}

/**
 * Reads the same paths as the website, or null when the link is not a student screen.
 * Works for scordemy://batch, https://…/student/batch, /student/batch (Home cards)
 * and exp://…/--/batch (Expo Go).
 */
export function parseStudentLink(raw: string | null | undefined): StudentLink | null {
  if (!raw) return null;
  const [address, search = ""] = raw.split("#")[0].split("?");
  let path: string;
  if (/^scordemy:\/\//i.test(address)) path = address.replace(/^scordemy:\/\/+/i, "");
  else if (/^exps?:\/\//i.test(address)) path = address.split("/--/")[1] ?? "";
  else {
    path = address.replace(/^https?:\/\/[^/]*/i, "");
    // Web addresses must be under /student. The rest of the site is not for the app.
    if (!/^\/student(\/|$)/.test(path)) return null;
  }
  const parts = path.split("/").filter(Boolean);
  if (parts[0] === "student") parts.shift();
  else if (parts.length === 0) return null;
  if (parts.length > 1) return null;

  const query: Record<string, string> = {};
  for (const pair of search.split("&")) {
    const at = pair.indexOf("=");
    if (at > 0) query[decode(pair.slice(0, at))] = decode(pair.slice(at + 1));
  }

  switch (parts[0] ?? "home") {
    case "home":
      return { screen: "home" };
    case "journey":
      return { screen: "journey" };
    case "gk":
      return { screen: "gk" };
    case "you":
      return { screen: "you" };
    case "batch":
      return { screen: "batch", courseId: query.courseId || undefined };
    case "mocks":
      return { screen: "mocks", mockId: query.mock || undefined };
    case "watch":
      return query.courseId && query.videoId
        ? { screen: "watch", courseId: query.courseId, videoId: query.videoId }
        : { screen: "batch", courseId: query.courseId || undefined };
    case "notes":
      return query.fileId
        ? {
            screen: "notes",
            fileId: query.fileId,
            title: query.title || undefined,
            pages: Number(query.pages) > 0 ? Number(query.pages) : undefined,
          }
        : null;
    default:
      return null;
  }
}
