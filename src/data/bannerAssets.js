export const BANNER_ASSETS = [
  {
    id: "mega-sale",
    title: "Mega Sale",
    imageUrl: "/banners/mega-sale.svg",
  },
  {
    id: "social-boost",
    title: "Social Boost",
    imageUrl: "/banners/social-boost.svg",
  },
  {
    id: "search-campaign",
    title: "Search Campaign",
    imageUrl: "/banners/search-campaign.svg",
  },
  {
    id: "business-growth",
    title: "Business Growth",
    imageUrl: "/banners/business-growth.svg",
  },
  {
    id: "summer-vacation",
    title: "Summer Vacation",
    imageUrl: "/banners/summer-vacation.svg",
  },
  {
    id: "fit-life",
    title: "Fit Life",
    imageUrl: "/banners/fit-life.svg",
  },
  {
    id: "food-express",
    title: "Food Express",
    imageUrl: "/banners/food-express.svg",
  },
  {
    id: "learn-online",
    title: "Learn Online",
    imageUrl: "/banners/learn-online.svg",
  },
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
