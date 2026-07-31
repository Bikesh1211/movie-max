export type ProviderId =
  | "embedsu"
  | "embed2"
  | "multiembed"
  | "superembed"
  | "vidlink"
  | "vidsrc"
  | "custom";

export interface ProviderDef {
  name: string;
  movieUrl: (id: number) => string;
  tvUrl: (id: number, season: number, episode: number) => string;
}

function getCustomBase(): string | null {
  if (typeof process === "undefined") return null;
  return process.env.NEXT_PUBLIC_STREAMING_EMBED_URL || null;
}

const providers: Record<string, ProviderDef> = {
  embedsu: {
    name: "Embed.su",
    movieUrl: (id) => `https://embed.su/embed/movie/${id}`,
    tvUrl: (id, s, e) => `https://embed.su/embed/tv/${id}/${s}/${e}`,
  },
  embed2: {
    name: "2Embed",
    movieUrl: (id) => `https://www.2embed.cc/embed/${id}`,
    tvUrl: (id, s, e) => `https://www.2embed.cc/embedtv/${id}&s=${s}&e=${e}`,
  },
  multiembed: {
    name: "MultiEmbed",
    movieUrl: (id) =>
      `https://multiembed.mov/directstream.php?video_id=${id}&tmdb=1`,
    tvUrl: (id, s, e) =>
      `https://multiembed.mov/directstream.php?video_id=${id}&tmdb=1&s=${s}&e=${e}`,
  },
  superembed: {
    name: "SuperEmbed",
    movieUrl: (id) => `https://multiembed.mov/?video_id=${id}&tmdb=1`,
    tvUrl: (id, s, e) =>
      `https://multiembed.mov/?video_id=${id}&tmdb=1&s=${s}&e=${e}`,
  },
  vidlink: {
    name: "VidLink",
    movieUrl: (id) => `https://vidlink.pro/movie/${id}?autoPlay=true`,
    tvUrl: (id, s, e) => `https://vidlink.pro/tv/${id}/${s}/${e}?autoPlay=true`,
  },
  vidsrc: {
    name: "VidSrc",
    movieUrl: (id) => `https://vidsrc.to/embed/movie/${id}`,
    tvUrl: (id, s, e) => `https://vidsrc.to/embed/tv/${id}/${s}-${e}`,
  },
};

function getCustomProvider(): ProviderDef | null {
  const base = getCustomBase();
  if (!base) return null;
  const baseClean = base.replace(/\/+$/, "");
  return {
    name: "Custom",
    movieUrl: (id) => `${baseClean}/${id}`,
    tvUrl: (id, s, e) => `${baseClean}/${id}?season=${s}&episode=${e}`,
  };
}

export function getStreamingConfig() {
  const enabled = true;

  const fallbackOrder: ProviderId[] =
    process.env.NEXT_PUBLIC_STREAMING_FALLBACK_ORDER
      ? (process.env.NEXT_PUBLIC_STREAMING_FALLBACK_ORDER.split(",").map(
          (s) => s.trim(),
        ) as ProviderId[])
      : ["embed2", "superembed", "vidlink", "vidsrc", "embedsu", "multiembed"];

  const resolved: ProviderDef[] = [];
  for (const id of fallbackOrder) {
    if (id === "custom") {
      const c = getCustomProvider();
      if (c) resolved.push(c);
    } else if (providers[id]) {
      resolved.push(providers[id]);
    }
  }

  const custom = getCustomProvider();
  if (custom && !fallbackOrder.includes("custom")) {
    resolved.push(custom);
  }

  return { enabled, providers: resolved };
}
