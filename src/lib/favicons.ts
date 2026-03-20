// Maps source name to favicon URL and clean display name
const SOURCE_DOMAINS: Record<string, string> = {
  "Google": "google.com",
  "Bing": "bing.com",
  "DuckDuckGo": "duckduckgo.com",
  "Brave": "search.brave.com",
  "Ecosia": "ecosia.org",
  "Yandex": "yandex.com",
  "Baidu": "baidu.com",
  "Yahoo": "yahoo.com",
  "GitHub": "github.com",
  "Reddit": "reddit.com",
  "Twitter": "twitter.com",
  "Facebook": "facebook.com",
  "LinkedIn": "linkedin.com",
  "YouTube": "youtube.com",
  "Pinterest": "pinterest.com",
  "Instagram": "instagram.com",
  "ChatGPT": "chatgpt.com",
  "chatgpt.com": "chatgpt.com",
  "Hacker News": "news.ycombinator.com",
  "Product Hunt": "producthunt.com",
  "Medium": "medium.com",
  "Stack Overflow": "stackoverflow.com",
  "DEV Community": "dev.to",
  "Microsoft Teams": "teams.microsoft.com",
  "vercel.com": "vercel.com",
};

export function getSourceFavicon(source: string): string | null {
  if (source === "Direct / None") return null;
  
  // Check known sources
  const domain = SOURCE_DOMAINS[source];
  if (domain) {
    return `https://icons.duckduckgo.com/ip3/${domain}.ico`;
  }
  
  // If the source looks like a domain, use it directly
  if (source.includes(".")) {
    return `https://icons.duckduckgo.com/ip3/${source}.ico`;
  }

  return null;
}

// Browser icons
const BROWSER_ICONS: Record<string, string> = {
  Chrome: "https://icons.duckduckgo.com/ip3/chrome.google.com.ico",
  Safari: "https://icons.duckduckgo.com/ip3/apple.com.ico",
  Firefox: "https://icons.duckduckgo.com/ip3/firefox.com.ico",
  "Microsoft Edge": "https://icons.duckduckgo.com/ip3/microsoft.com.ico",
  Brave: "https://icons.duckduckgo.com/ip3/brave.com.ico",
  Opera: "https://icons.duckduckgo.com/ip3/opera.com.ico",
  "Samsung Browser": "https://icons.duckduckgo.com/ip3/samsung.com.ico",
  Vivaldi: "https://icons.duckduckgo.com/ip3/vivaldi.com.ico",
};

export function getBrowserIcon(browser: string): string | null {
  return BROWSER_ICONS[browser] || null;
}

// OS icons
const OS_ICONS: Record<string, string> = {
  Windows: "https://icons.duckduckgo.com/ip3/microsoft.com.ico",
  Mac: "https://icons.duckduckgo.com/ip3/apple.com.ico",
  iOS: "https://icons.duckduckgo.com/ip3/apple.com.ico",
  Android: "https://icons.duckduckgo.com/ip3/android.com.ico",
  "GNU/Linux": "https://icons.duckduckgo.com/ip3/linux.org.ico",
  "Chrome OS": "https://icons.duckduckgo.com/ip3/chromeos.google.ico",
  Ubuntu: "https://icons.duckduckgo.com/ip3/ubuntu.com.ico",
};

export function getOSIcon(os: string): string | null {
  return OS_ICONS[os] || null;
}
