const SOURCE_MAP: Record<string, string> = {
  "google.com": "Google",
  "google.co.in": "Google",
  "google.co.uk": "Google",
  "google.de": "Google",
  "google.fr": "Google",
  "google.co.jp": "Google",
  "google.ca": "Google",
  "google.com.au": "Google",
  "google.com.br": "Google",
  "bing.com": "Bing",
  "duckduckgo.com": "DuckDuckGo",
  "search.brave.com": "Brave",
  "ecosia.org": "Ecosia",
  "yandex.ru": "Yandex",
  "yandex.com": "Yandex",
  "baidu.com": "Baidu",
  "yahoo.com": "Yahoo",
  "github.com": "GitHub",
  "reddit.com": "Reddit",
  "old.reddit.com": "Reddit",
  "twitter.com": "Twitter",
  "x.com": "Twitter",
  "t.co": "Twitter",
  "facebook.com": "Facebook",
  "l.facebook.com": "Facebook",
  "m.facebook.com": "Facebook",
  "linkedin.com": "LinkedIn",
  "lnkd.in": "LinkedIn",
  "youtube.com": "YouTube",
  "m.youtube.com": "YouTube",
  "pinterest.com": "Pinterest",
  "instagram.com": "Instagram",
  "l.instagram.com": "Instagram",
  "chatgpt.com": "ChatGPT",
  "chat.openai.com": "ChatGPT",
  "news.ycombinator.com": "Hacker News",
  "producthunt.com": "Product Hunt",
  "dev.to": "DEV Community",
  "medium.com": "Medium",
  "stackoverflow.com": "Stack Overflow",
};

// Channel categorization (like Plausible's channels)
const SEARCH_ENGINES = ["Google", "Bing", "DuckDuckGo", "Brave", "Ecosia", "Yandex", "Baidu", "Yahoo"];
const SOCIAL_NETWORKS = ["Twitter", "Facebook", "LinkedIn", "Instagram", "Reddit", "Pinterest", "YouTube"];

export function getRefSource(referrer: string | null | undefined): string | null {
  if (!referrer) return null;

  try {
    const url = new URL(referrer);
    const hostname = url.hostname.replace(/^www\./, "");

    return SOURCE_MAP[hostname] || hostname;
  } catch {
    return null;
  }
}

export function getChannel(source: string | null): string {
  if (!source) return "Direct";
  if (SEARCH_ENGINES.includes(source)) return "Organic Search";
  if (SOCIAL_NETWORKS.includes(source)) return "Social";
  if (source.includes("email") || source.includes("newsletter")) return "Email";
  return "Referral";
}

export function getScreenSize(width: number | undefined): string {
  if (!width) return "(not set)";
  if (width < 576) return "Mobile";
  if (width < 992) return "Tablet";
  if (width < 1440) return "Laptop";
  if (width < 1921) return "Desktop";
  return "Ultra-wide";
}
