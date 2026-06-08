export interface CategorizedVideo {
  key: string;
  name: string;
  site: string;
  type: string;
  category: string;
}

const CATEGORY_ORDER = [
  "Trailers & Teasers",
  "Behind the Scenes",
  "Interviews",
  "Featurettes",
  "Clips & Scenes",
  "Bloopers",
  "Other",
];

const TYPE_TO_CATEGORY: Record<string, string> = {
  Trailer: "Trailers & Teasers",
  Teaser: "Trailers & Teasers",
  "Behind the Scenes": "Behind the Scenes",
  Featurette: "Featurettes",
  Interview: "Interviews",
  Clip: "Clips & Scenes",
  Bloopers: "Bloopers",
  "Opening Credits": "Clips & Scenes",
};

function categorizeType(tmdbType: string): string {
  return TYPE_TO_CATEGORY[tmdbType] || "Other";
}

export function categorizeVideos(
  videos: { key: string; name: string; site: string; type: string }[],
): CategorizedVideo[] {
  const youtube = videos.filter((v) => v.site === "YouTube");
  return youtube.map((v) => ({
    ...v,
    category: categorizeType(v.type),
  }));
}

export function groupVideosByCategory(
  videos: CategorizedVideo[],
): { category: string; videos: CategorizedVideo[] }[] {
  const groups: Record<string, CategorizedVideo[]> = {};
  for (const v of videos) {
    if (!groups[v.category]) groups[v.category] = [];
    groups[v.category].push(v);
  }
  return CATEGORY_ORDER.filter((c) => groups[c]).map((category) => ({
    category,
    videos: groups[category],
  }));
}

export function getYouTubeThumbnail(key: string): string {
  return `https://img.youtube.com/vi/${key}/hqdefault.jpg`;
}

export function getYouTubeEmbedUrl(key: string, autoplay = false): string {
  const params = new URLSearchParams({
    autoplay: autoplay ? "1" : "0",
    modestbranding: "1",
    rel: "0",
    iv_load_policy: "3",
    fs: "1",
    playsinline: "1",
  });
  return `https://www.youtube.com/embed/${key}?${params}`;
}
