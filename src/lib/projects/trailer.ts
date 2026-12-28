const watchUrl = "https://www.youtube.com/watch?v=";
const hosts = new Set(["youtube.com", "www.youtube.com", "m.youtube.com", "music.youtube.com", "www.youtube-nocookie.com"]);

export function youtubeId(value: string | null | undefined): string | null {
  const url = value ? URL.parse(value) : null;
  if (!url || !["https:", "http:"].includes(url.protocol)) return null;

  const [first, second] = url.pathname.split("/").filter(Boolean);
  let id: string | null | undefined;
  if (url.hostname === "youtu.be") id = first;
  else if (hosts.has(url.hostname)) {
    id = first === "watch" ? url.searchParams.get("v") : ["embed", "shorts", "live"].includes(first) ? second : null;
  }
  return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
}

export function trailerUrl(id: string) {
  return watchUrl + id;
}
