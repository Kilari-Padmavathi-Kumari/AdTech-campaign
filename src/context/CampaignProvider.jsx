import { useEffect } from "react";
import { CampaignContext } from "../hooks/useCampaigns";
import { useAuth } from "../auth/useAuth.js";
import { DEFAULT_USERS } from "../data/users.js";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { seedCampaigns } from "../data/seed.js";
import { getBannerAsset } from "../data/bannerAssets.js";

const STORAGE_KEY = "campaigns";
function getNumericDisplayId(index) {
  return String(index + 1);
}

function isNumericDisplayId(displayId) {
  return /^\d+$/.test(String(displayId || ""));
}

function assignOwnerDisplayIds(campaigns) {
  const ownerCounters = {};

  return campaigns.map((campaign) => {
    const ownerKey = campaign.ownerId || "unassigned";
    ownerCounters[ownerKey] = (ownerCounters[ownerKey] || 0) + 1;

    return {
      ...campaign,
      displayId: getNumericDisplayId(ownerCounters[ownerKey] - 1),
    };
  });
}

export function CampaignProvider({ children }) {
  const { currentUser } = useAuth();
  const [allCampaigns, setCampaigns] = useLocalStorage(
    STORAGE_KEY,
    []
  );

  useEffect(() => {
    setCampaigns((previousCampaigns) =>
      previousCampaigns.map((campaign) => {
        if (!campaign.bannerAssetId) return campaign;

        const asset = getBannerAsset(campaign.bannerAssetId);
        if (
          campaign.bannerAssetId === asset.id &&
          campaign.imageUrl === asset.imageUrl
        ) {
          return campaign;
        }

        return { ...campaign, bannerAssetId: asset.id, imageUrl: asset.imageUrl };
      })
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currentUserId = currentUser?.id;
  const isAdmin = currentUser?.role === "admin";
  const isSuperAdmin = currentUser?.role === "superadmin";
  const canCreateCampaign = isAdmin || isSuperAdmin;
  const campaigns = currentUserId ? allCampaigns : [];

  function canManageCampaign(campaign) {
    return Boolean(campaign) && (isAdmin || isSuperAdmin);
  }

  function addCampaign(newCampaign) {
    if (!currentUserId || !canCreateCampaign) {
      return;
    }

    setCampaigns((prevCampaigns) => {
      const nextId =
        Math.max(
          0,
          ...prevCampaigns.map((campaign) => Number(campaign.id) || 0)
        ) + 1;

      const campaign = {
        ...newCampaign,
        id: nextId.toString(),
        ownerId:
          canCreateCampaign && newCampaign.ownerId
            ? newCampaign.ownerId
            : currentUserId,
        displayId: String(
          getNumericDisplayId(
            prevCampaigns.filter(
              (campaignItem) =>
                campaignItem.ownerId ===
                (canCreateCampaign && newCampaign.ownerId
                  ? newCampaign.ownerId
                  : currentUserId)
            ).length
          )
        ),
        status: newCampaign.status || "active",
        budget: Number(newCampaign.budget),
        createdAt: new Date().toISOString(),
      };

      return [...prevCampaigns, campaign];
    });
  }

  function updateCampaign(id, updatedCampaign) {
    setCampaigns((prevCampaigns) =>
      prevCampaigns.map((campaign) =>
        campaign.id === id && canManageCampaign(campaign)
          ? {
              ...campaign,
              ...updatedCampaign,
              ownerId: campaign.ownerId,
              budget:
                updatedCampaign.budget === undefined
                  ? campaign.budget
                  : Number(updatedCampaign.budget),
              updatedAt: new Date().toISOString(),
            }
          : campaign
      )
    );
  }

  function deleteCampaign(id) {
    if (!isSuperAdmin) {
      return;
    }

    setCampaigns((prevCampaigns) =>
      prevCampaigns.filter(
        (campaign) => campaign.id !== id
      )
    );
  }

  function deleteAllCampaigns() {
    if (!isSuperAdmin) {
      return;
    }

    setCampaigns((prevCampaigns) =>
      prevCampaigns.filter((campaign) => !canManageCampaign(campaign))
    );
  }

  function resetDefaultMockData() {
    if (!isSuperAdmin) {
      return;
    }

    setCampaigns(seedCampaigns.map((campaign) => ({ ...campaign })));
  }

  function deleteActiveCampaignsByOwner(ownerId) {
    if (!isSuperAdmin) {
      return;
    }

    setCampaigns((prevCampaigns) =>
      prevCampaigns.filter(
        (campaign) =>
          campaign.ownerId !== ownerId ||
          String(campaign.status).toLowerCase() !== "active"
      )
    );
  }

  function toggleStatus(id) {
    setCampaigns((prevCampaigns) =>
      prevCampaigns.map((campaign) =>
        campaign.id === id && canManageCampaign(campaign)
          ? {
              ...campaign,
              status:
                String(campaign.status).toLowerCase() === "active"
                  ? "paused"
                  : "active",
            }
          : campaign
      )
    );
  }

  function getCampaign(id) {
    return campaigns.find((campaign) => campaign.id === id);
  }

  useEffect(() => {
    if (
      allCampaigns.length === 0 ||
      allCampaigns.every((campaign) => isNumericDisplayId(campaign.displayId))
    ) {
      return;
    }

    setCampaigns((prevCampaigns) => assignOwnerDisplayIds(prevCampaigns));
  }, [allCampaigns, setCampaigns]);

  useEffect(() => {
    if (!allCampaigns.some((campaign) => !campaign.ownerId)) {
      return;
    }

    setCampaigns((prevCampaigns) =>
      prevCampaigns.map((campaign, index) =>
        campaign.ownerId
          ? campaign
          : {
              ...campaign,
              ownerId: DEFAULT_USERS[index % DEFAULT_USERS.length].id,
            }
      )
    );
  }, [allCampaigns, setCampaigns]);

  return (
    <CampaignContext.Provider
      value={{
        campaigns,
        allCampaigns,
        addCampaign,
        updateCampaign,
        deleteCampaign,
        deleteAllCampaigns,
        resetDefaultMockData,
        deleteActiveCampaignsByOwner,
        toggleStatus,
        getCampaign,
      }}
    >
      {children}
    </CampaignContext.Provider>
  );
}
