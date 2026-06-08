const WIKIPEDIA_API = "https://en.wikipedia.org/w/api.php";
const USER_AGENT = "MovieMax/1.0";

interface WikiSection {
  index: string;
  line: string;
  toclevel: number;
}

interface WikiPageRef {
  title: string;
  pageid: number;
}

const FACT_SECTION_MAP: Record<string, string> = {
  Production: "production",
  Development: "production",
  "Pre-production": "production",
  Filming: "production",
  "Post-production": "production",
  "Visual effects": "production",
  Music: "production",
  Soundtrack: "production",
  Casting: "production",
  Writing: "production",
  "Deleted scenes": "deleted_scenes",
  "Alternate ending": "alternate_endings",
  "Alternate endings": "alternate_endings",
  "Alternate versions": "alternate_endings",
  Ending: "alternate_endings",
  Inspiration: "inspirations",
  Background: "inspirations",
  "Historical accuracy": "real_life_events",
  Accuracy: "real_life_events",
  Trivia: "trivia",
  Release: "release",
  "Home media": "release",
  Marketing: "release",
  Themes: "analysis",
  Analysis: "analysis",
  Controversy: "controversy",
  "Cultural impact": "cultural_impact",
  Legacy: "cultural_impact",
};

async function fetchJSON(url: string): Promise<unknown> {
  const res = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
  if (!res.ok) throw new Error(`Wikipedia API error: ${res.status}`);
  return res.json();
}

export async function searchMoviePage(
  title: string,
  year?: string,
): Promise<WikiPageRef | null> {
  const query = year ? `${title} ${year} film` : `${title} film`;
  const url = `${WIKIPEDIA_API}?action=query&list=search&srsearch=${encodeURIComponent(query)}&srlimit=5&format=json`;
  const data = (await fetchJSON(url)) as {
    query?: { search?: { title: string; pageid: number }[] };
  };
  const results = data?.query?.search;
  if (!results || results.length === 0) return null;

  for (const r of results) {
    const titleLower = title.toLowerCase();
    const resultLower = r.title.toLowerCase();
    if (resultLower === titleLower) return r;
  }
  for (const r of results) {
    const resultLower = r.title.toLowerCase();
    if (!resultLower.includes("(soundtrack)") && !resultLower.includes("(album)")) {
      return r;
    }
  }
  return results[0];
}

export async function getSectionList(title: string): Promise<WikiSection[]> {
  const url = `${WIKIPEDIA_API}?action=parse&page=${encodeURIComponent(title)}&prop=sections&format=json`;
  const data = (await fetchJSON(url)) as {
    parse?: { sections?: WikiSection[] };
    error?: { code: string };
  };
  if (data.error) return [];
  return data?.parse?.sections || [];
}

export async function getSectionContent(
  title: string,
  sectionIndex: string,
): Promise<string> {
  const url = `${WIKIPEDIA_API}?action=parse&page=${encodeURIComponent(title)}&prop=text&section=${sectionIndex}&format=json`;
  const data = (await fetchJSON(url)) as {
    parse?: { text?: { "*"?: string } };
  };
  let html = data?.parse?.text?.["*"] || "";
  html = html.replace(/<[^>]+>/g, " ");
  html = html.replace(/&#91;\s*\d+\s*&#93;/g, "");
  html = html.replace(/&#1[56]\d\d;/g, "");
  html = html.replace(/\.mw-parser-output[^}]+}/g, "");
  html = html.replace(/@media[^}]+}/g, "");
  html = html.replace(/html[^}]+}/g, "");
  html = html.replace(/\s+/g, " ").trim();
  return html;
}

export interface MovieFact {
  id: string;
  type: string;
  heading: string;
  content: string;
  sourceUrl: string;
}

export async function extractMovieFacts(
  pageTitle: string,
  movieTitle: string,
): Promise<MovieFact[]> {
  const sections = await getSectionList(pageTitle);
  const facts: MovieFact[] = [];

  const mappedSections = sections
    .filter((s) => s.toclevel === 1 || s.toclevel === 2)
    .filter((s) => {
      const key = s.line.trim();
      return FACT_SECTION_MAP[key] && key !== "Plot" && key !== "Cast" && key !== "Reception" && key !== "Accolades" && key !== "Box office";
    });

  for (const section of mappedSections) {
    const key = section.line.trim();
    const type = FACT_SECTION_MAP[key] || "other";
    const content = await getSectionContent(pageTitle, section.index);
    if (content.length < 50) continue;

    facts.push({
      id: `wiki-${section.index}`,
      type,
      heading: section.line.trim(),
      content,
      sourceUrl: `https://en.wikipedia.org/wiki/${encodeURIComponent(pageTitle)}#${encodeURIComponent(section.line.trim())}`,
    });
  }

  return facts;
}
