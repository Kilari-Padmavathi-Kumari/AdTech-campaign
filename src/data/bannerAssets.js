function makeBanner(id, title, fromColor, toColor, accentColor) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="360" viewBox="0 0 960 360"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop stop-color="${fromColor}"/><stop offset="1" stop-color="${toColor}"/></linearGradient><filter id="s"><feDropShadow dx="0" dy="18" stdDeviation="18" flood-opacity=".22"/></filter></defs><rect width="960" height="360" fill="url(#g)"/><path d="M0 285 C170 230 300 335 470 275 C650 210 760 250 960 176 L960 360 L0 360 Z" fill="#ffffff" fill-opacity=".16"/><circle cx="784" cy="88" r="110" fill="${accentColor}" fill-opacity=".36"/><circle cx="874" cy="234" r="72" fill="#ffffff" fill-opacity=".2"/><rect x="60" y="58" width="480" height="244" rx="30" fill="#ffffff" fill-opacity=".18" filter="url(#s)"/><rect x="90" y="92" width="130" height="20" rx="10" fill="#ffffff" fill-opacity=".68"/><text x="90" y="164" fill="#ffffff" font-family="Arial, sans-serif" font-size="48" font-weight="800">${title}</text><rect x="90" y="194" width="360" height="16" rx="8" fill="#ffffff" fill-opacity=".55"/><rect x="90" y="226" width="250" height="16" rx="8" fill="#ffffff" fill-opacity=".42"/><rect x="90" y="262" width="164" height="44" rx="22" fill="#ffffff"/><text x="118" y="291" fill="#111827" font-family="Arial, sans-serif" font-size="18" font-weight="800">Launch Now</text><rect x="650" y="138" width="180" height="116" rx="24" fill="#ffffff" fill-opacity=".88" filter="url(#s)"/><rect x="680" y="166" width="82" height="14" rx="7" fill="${fromColor}" fill-opacity=".75"/><rect x="680" y="198" width="120" height="14" rx="7" fill="${toColor}" fill-opacity=".75"/><rect x="680" y="230" width="70" height="14" rx="7" fill="${accentColor}" fill-opacity=".75"/></svg>`;

  return {
    id,
    title,
    imageUrl: `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`,
  };
}

function makeDottedBanner(id, title, fromColor, toColor, accentColor) {
  const dots = Array.from({ length: 6 }, (_, row) =>
    Array.from({ length: 5 }, (_, col) => {
      const cx = 700 + col * 46;
      const cy = 40 + row * 46;
      return `<circle cx="${cx}" cy="${cy}" r="5" fill="#ffffff" fill-opacity=".35"/>`;
    }).join("")
  ).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="360" viewBox="0 0 960 360"><defs><linearGradient id="g2" x1="0" x2="1" y1="1" y2="0"><stop stop-color="${fromColor}"/><stop offset="1" stop-color="${toColor}"/></linearGradient><filter id="s2"><feDropShadow dx="0" dy="18" stdDeviation="18" flood-opacity=".2"/></filter></defs><rect width="960" height="360" fill="url(#g2)"/><polygon points="600,0 960,0 960,360 720,360" fill="${accentColor}" fill-opacity=".22"/>${dots}<rect x="64" y="58" width="500" height="244" rx="30" fill="#111827" fill-opacity=".22" filter="url(#s2)"/><rect x="100" y="90" width="128" height="20" rx="10" fill="#ffffff" fill-opacity=".65"/><text x="100" y="164" fill="#ffffff" font-family="Arial, sans-serif" font-size="48" font-weight="800">${title}</text><rect x="100" y="194" width="330" height="16" rx="8" fill="#ffffff" fill-opacity=".52"/><rect x="100" y="226" width="235" height="16" rx="8" fill="#ffffff" fill-opacity=".38"/><rect x="100" y="262" width="160" height="44" rx="22" fill="#ffffff"/><text x="128" y="291" fill="#111827" font-family="Arial, sans-serif" font-size="18" font-weight="800">Explore</text><circle cx="744" cy="194" r="78" fill="#ffffff" fill-opacity=".86" filter="url(#s2)"/><path d="M704 200 L732 226 L786 160" fill="none" stroke="${fromColor}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  return {
    id,
    title,
    imageUrl: `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`,
  };
}

export const BANNER_ASSETS = [
  makeBanner("mega-sale", "Mega Sale", "#f43f5e", "#f97316", "#fff1f2"),
  makeBanner("social-boost", "Social Boost", "#8b5cf6", "#ec4899", "#f5d0fe"),
  makeBanner("search-campaign", "Search Campaign", "#2563eb", "#06b6d4", "#e0f2fe"),
  makeBanner("business-growth", "Business Growth", "#059669", "#65a30d", "#dcfce7"),
  makeBanner("summer-vacation", "Summer Vacation", "#0ea5e9", "#fbbf24", "#fef3c7"),
  makeBanner("fit-life", "Fit Life", "#16a34a", "#0d9488", "#d1fae5"),
  makeDottedBanner("food-express", "Food Express", "#ea580c", "#facc15", "#fff7ed"),
  makeDottedBanner("learn-online", "Learn Online", "#4338ca", "#0ea5e9", "#eef2ff"),
];

const LEGACY_BANNER_ID_MAP = {
  "search-growth": "search-campaign",
  "social-spark": "social-boost",
  "brand-reach": "business-growth",
  "retarget-flow": "social-boost",
  "b2b-pulse": "business-growth",
  "creator-wave": "social-boost",
};

export function getBannerAsset(assetId) {
  const resolvedId = LEGACY_BANNER_ID_MAP[assetId] || assetId;
  return (
    BANNER_ASSETS.find((asset) => asset.id === resolvedId) || BANNER_ASSETS[0]
  );
}
