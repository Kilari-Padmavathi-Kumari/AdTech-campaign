function makeBanner(id, title, fromColor, toColor, accentColor) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="360" viewBox="0 0 960 360"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop stop-color="${fromColor}"/><stop offset="1" stop-color="${toColor}"/></linearGradient></defs><rect width="960" height="360" rx="0" fill="url(#g)"/><circle cx="790" cy="86" r="118" fill="${accentColor}" fill-opacity=".28"/><circle cx="862" cy="248" r="76" fill="#ffffff" fill-opacity=".16"/><rect x="64" y="74" width="118" height="18" rx="9" fill="#ffffff" fill-opacity=".64"/><rect x="64" y="126" width="430" height="36" rx="18" fill="#ffffff" fill-opacity=".86"/><rect x="64" y="184" width="310" height="18" rx="9" fill="#ffffff" fill-opacity=".55"/><rect x="64" y="224" width="198" height="46" rx="23" fill="#ffffff" fill-opacity=".88"/><text x="84" y="254" fill="#111827" font-family="Arial, sans-serif" font-size="21" font-weight="700">${title}</text></svg>`;

  return {
    id,
    title,
    imageUrl: `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`,
  };
}

export const BANNER_ASSETS = [
  makeBanner("search-growth", "Search Lift", "#2563eb", "#06b6d4", "#f8fafc"),
  makeBanner("social-spark", "Social Spark", "#e11d48", "#f59e0b", "#fef3c7"),
  makeBanner("brand-reach", "Brand Reach", "#059669", "#0f766e", "#ccfbf1"),
  makeBanner("retarget-flow", "Retarget Flow", "#7c3aed", "#db2777", "#ede9fe"),
  makeBanner("b2b-pulse", "B2B Pulse", "#334155", "#14b8a6", "#bfdbfe"),
  makeBanner("creator-wave", "Creator Wave", "#ca8a04", "#ea580c", "#fef9c3"),
];

export function getBannerAsset(assetId) {
  return BANNER_ASSETS.find((asset) => asset.id === assetId) || BANNER_ASSETS[0];
}
