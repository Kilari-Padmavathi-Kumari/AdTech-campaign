import { useState } from "react";
import { Link } from "react-router-dom";
import { Edit, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../../auth/useAuth.js";
import { useCampaigns } from "../../hooks/useCampaigns.js";
import { formatCurrency } from "../../lib/formatter.js";
import { getBannerAsset } from "../../data/bannerAssets.js";
import EmptyState from "../atoms/empty.jsx";

const STATUS_STYLES = {
  active: "border-green-200 bg-green-100 text-green-700",
  paused: "border-yellow-200 bg-yellow-100 text-yellow-700",
};

const DEFAULT_PLATFORM_OPTIONS = [
  "Google Search",
  "Facebook",
  "Instagram",
  "LinkedIn",
];

const STATUS_FILTER_OPTIONS = [
  { label: "All", value: "all" },
  { label: "Active", value: "active" },
  { label: "Paused", value: "paused" },
];

const STATUS_SORT_ORDER = {
  active: 0,
  paused: 1,
};

export default function CampaignList() {
  const { currentUser } = useAuth();
  const { campaigns, deleteCampaign, updateCampaign } = useCampaigns();
  const [search, setSearch] = useState("");
  const [platformFilter, setPlatformFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [campaignToDelete, setCampaignToDelete] = useState(null);
  const isAdmin = currentUser?.role === "admin";
  const isSuperAdmin = currentUser?.role === "superadmin";
  const canCreateCampaign = isAdmin || isSuperAdmin;
  const canToggleCampaignStatus = isAdmin || isSuperAdmin;
  const usesSerialCampaignIds = ["admin", "superadmin"].includes(
    currentUser?.role
  );

  function confirmDeleteCampaign(campaign) {
    setCampaignToDelete(campaign);
  }

  function getCampaignListId(campaign, index) {
    return usesSerialCampaignIds ? index + 1 : campaign.displayId || campaign.id;
  }

  function getCampaignSearchId(campaign) {
    return usesSerialCampaignIds ? campaign.id : campaign.displayId || campaign.id;
  }

  function getCampaignOrder(campaign) {
    return Number(campaign.displayId || campaign.id) || Number.MAX_SAFE_INTEGER;
  }

  function confirmDeleteAllCampaigns() {
    const deletableCampaigns = isSuperAdmin ? filteredCampaigns : [];

    if (deletableCampaigns.length === 0) {
      toast.error("No campaigns to delete");
      return;
    }

    toast.custom(
      (toastItem) => (
        <div
          className="pointer-events-auto w-80 max-w-[calc(100vw-2rem)] rounded-lg bg-white p-4 shadow-xl dark:bg-slate-900"
          onClick={(e) => e.stopPropagation()}
        >
          <p className="font-bold text-gray-900 dark:text-slate-100">
            Should I delete all the list?
          </p>

          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                toast.dismiss(toastItem.id);
              }}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              No
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                deletableCampaigns.forEach((campaign) =>
                  deleteCampaign(campaign.id)
                );
                setCampaignToDelete(null);
                toast.dismiss(toastItem.id);
                toast.success("All campaigns deleted successfully");
              }}
              className="rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
            >
              Yes
            </button>
          </div>
        </div>
      ),
      {
        duration: Infinity,
        position: "top-center",
        style: {
          left: "50%",
          margin: 0,
          position: "fixed",
          top: "50%",
          transform: "translate(-50%, -50%)",
        },
      }
    );
  }

  const platformOptions = [
    ...new Set([
      ...DEFAULT_PLATFORM_OPTIONS,
      ...campaigns.map((campaign) => campaign.platform).filter(Boolean),
    ]),
  ];

  const filteredCampaigns = campaigns
    .filter((campaign) => {
      const searchTerm = search.toLowerCase().trim();
      const matchesSearch =
        campaign.name.toLowerCase().includes(searchTerm) ||
        String(getCampaignSearchId(campaign))
          .toLowerCase()
          .includes(searchTerm);
      const matchesPlatform =
        platformFilter === "all" || campaign.platform === platformFilter;
      const matchesStatus =
        statusFilter === "all" ||
        String(campaign.status).toLowerCase() === statusFilter;

      return matchesSearch && matchesPlatform && matchesStatus;
    })
    .sort((firstCampaign, secondCampaign) => {
      const firstOrder = getCampaignOrder(firstCampaign);
      const secondOrder = getCampaignOrder(secondCampaign);

      if (!usesSerialCampaignIds) {
        return firstOrder - secondOrder;
      }

      const firstStatus = String(firstCampaign.status).toLowerCase();
      const secondStatus = String(secondCampaign.status).toLowerCase();

      const statusOrder =
        (STATUS_SORT_ORDER[firstStatus] ?? 99) -
        (STATUS_SORT_ORDER[secondStatus] ?? 99);

      return statusOrder || firstOrder - secondOrder;
    });
  const canBulkDelete = isSuperAdmin && filteredCampaigns.length > 0;

  return (
    <div className="mx-auto flex min-h-full max-w-7xl flex-col overflow-visible p-3 sm:p-4 lg:h-full lg:min-h-0 lg:overflow-hidden lg:p-6">
      <div className="mb-6 flex shrink-0 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">Campaigns</h1>
          <p className="text-gray-500 dark:text-slate-400">Manage all your campaigns</p>
        </div>

        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          {canCreateCampaign && (
            <Link
              to="/campaigns/new"
              className="w-full rounded-lg bg-indigo-600 px-5 py-2 text-center text-white hover:bg-indigo-700 sm:w-auto"
            >
              + Create Campaign
            </Link>
          )}

          {isSuperAdmin && (
            <button
              type="button"
              onClick={confirmDeleteAllCampaigns}
              className="w-full rounded-lg bg-red-600 px-5 py-2 text-center font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-red-300 sm:w-auto"
              disabled={!canBulkDelete}
            >
              Delete All
            </button>
          )}
        </div>
      </div>

      <div className="mb-6 flex shrink-0 flex-col gap-3 sm:flex-row">
        <input
          type="text"
          placeholder="Search Campaign..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-lg border border-gray-200 bg-white p-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        />

        <select
          value={platformFilter}
          onChange={(e) => setPlatformFilter(e.target.value)}
          className="w-full rounded-lg border border-gray-200 bg-white p-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 sm:w-56"
          aria-label="Filter campaigns by platform"
        >
          <option value="all">All Platforms</option>
          {platformOptions.map((platform) => (
            <option key={platform} value={platform}>
              {platform}
            </option>
          ))}
        </select>
      </div>

      <div className="mb-6 grid w-full shrink-0 grid-cols-3 gap-2 rounded-lg bg-gray-200 p-1 dark:bg-slate-800 lg:w-fit">
        {STATUS_FILTER_OPTIONS.map((status) => {
          const isActive = statusFilter === status.value;

          return (
            <button
              key={status.value}
              type="button"
              onClick={() => setStatusFilter(status.value)}
              className={`rounded-md px-3 py-2 text-sm font-semibold transition ${
                isActive
                  ? "bg-indigo-600 text-white shadow"
                  : "text-gray-700 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-700"
              }`}
            >
              {status.label}
            </button>
          );
        })}
      </div>

      {filteredCampaigns.length === 0 ? (
        <EmptyState
          title="No Campaigns Found"
          message={
            statusFilter === "all"
              ? "Create your first campaign."
              : `No ${statusFilter} campaigns found.`
          }
        />
      ) : (
        <div className="flex-1 lg:min-h-0">
          <div className="grid gap-3 md:hidden">
            {filteredCampaigns.map((campaign, index) => {
              const status = String(campaign.status).toLowerCase();

              return (
                <article
                  key={campaign.id}
                  className="rounded-lg bg-white p-4 shadow dark:bg-slate-900"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase text-gray-500 dark:text-slate-400">
                        ID {getCampaignListId(campaign, index)}
                      </p>
                      <Link
                        to={`/campaigns/${campaign.id}`}
                        className="mt-1 block break-words text-base font-bold text-indigo-600 hover:underline"
                      >
                        {campaign.name}
                      </Link>
                    </div>

                    {canToggleCampaignStatus ? (
                      <select
                        value={status}
                        onChange={(e) =>
                          updateCampaign(campaign.id, { status: e.target.value })
                        }
                        className={`w-fit max-w-full shrink-0 rounded-full border px-3 py-1 text-sm font-semibold capitalize outline-none ${
                          STATUS_STYLES[status] || STATUS_STYLES.active
                        }`}
                      >
                        <option value="active">Active</option>
                        <option value="paused">Paused</option>
                      </select>
                    ) : (
                      <span
                        className={`w-fit shrink-0 rounded-full border px-3 py-1 text-sm font-semibold capitalize ${
                          STATUS_STYLES[status] || STATUS_STYLES.active
                        }`}
                      >
                        {status}
                      </span>
                    )}
                  </div>

                  <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                    <div className="col-span-2 overflow-hidden rounded-lg">
                      <img
                        src={campaign.imageUrl || getBannerAsset(campaign.bannerAssetId).imageUrl}
                        alt={`${campaign.name} banner`}
                        className="aspect-[8/3] w-full object-cover"
                      />
                    </div>
                    <div>
                      <dt className="text-gray-500 dark:text-slate-400">
                        Platform
                      </dt>
                      <dd className="mt-1 font-semibold">{campaign.platform}</dd>
                    </div>
                    <div>
                      <dt className="text-gray-500 dark:text-slate-400">
                        Audience
                      </dt>
                      <dd className="mt-1 font-semibold">{campaign.ageGroup}</dd>
                    </div>
                    <div className="col-span-2">
                      <dt className="text-gray-500 dark:text-slate-400">
                        Budget
                      </dt>
                      <dd className="mt-1 break-words font-semibold">
                        {formatCurrency(campaign.budget)}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-4 flex items-center justify-end gap-2">
                    {isSuperAdmin ? (
                      <>
                        <Link
                          to={`/campaigns/${campaign.id}/edit`}
                          state={{ activeNav: "campaigns" }}
                          className="rounded-lg p-2 text-green-600 transition hover:bg-green-50"
                          title="Edit campaign"
                          aria-label="Edit campaign"
                        >
                          <Edit size={18} />
                        </Link>

                        <button
                          type="button"
                          onClick={() => confirmDeleteCampaign(campaign)}
                          className="rounded-lg p-2 text-red-600 transition hover:bg-red-50"
                          title="Delete campaign"
                          aria-label="Delete campaign"
                        >
                          <Trash2 size={18} />
                        </button>
                      </>
                    ) : canToggleCampaignStatus ? (
                      <Link
                        to={`/campaigns/${campaign.id}/edit`}
                        state={{ activeNav: "campaigns" }}
                        className="rounded-lg p-2 text-green-600 transition hover:bg-green-50"
                        title="Edit campaign"
                        aria-label="Edit campaign"
                      >
                        <Edit size={18} />
                      </Link>
                    ) : (
                      <span className="text-sm font-semibold text-gray-400">
                        Read only
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          <div className="campaign-list-scrollbar hidden overflow-x-auto rounded-xl bg-white shadow dark:bg-slate-900 md:block lg:h-full lg:overflow-y-scroll lg:[scrollbar-gutter:stable]">
          <table className="w-full min-w-[900px]">
            <thead className="sticky top-0 z-10 bg-gray-100 dark:bg-slate-800">
              <tr>
                <th className="p-4 text-left">Banner</th>
                <th className="p-4 text-left">Campaign</th>
                <th className="p-4 text-left">Platform</th>
                <th className="p-4 text-left">Audience</th>
                <th className="p-4 text-right">Budget ({"\u20B9"})</th>
                <th className="p-4 text-center">Status</th>
                <th className="p-4 text-center">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredCampaigns.map((campaign, index) => {
                const status = String(campaign.status).toLowerCase();

                return (
                  <tr
                    key={campaign.id}
                    className="border-t border-gray-100 hover:bg-gray-50 dark:border-slate-800 dark:hover:bg-slate-800/70"
                  >
                    <td className="p-4">
                      <img
                        src={campaign.imageUrl || getBannerAsset(campaign.bannerAssetId).imageUrl}
                        alt={`${campaign.name} banner`}
                        className="h-14 w-32 rounded-md object-cover"
                      />
                    </td>

                    <td className="max-w-72 p-4 align-top font-medium">
                      <span className="mb-1 block text-xs font-semibold text-gray-500 dark:text-slate-400">
                        ID {getCampaignListId(campaign, index)}
                      </span>
                      <Link
                        to={`/campaigns/${campaign.id}`}
                        className="block whitespace-normal break-words leading-snug text-indigo-600 transition hover:text-indigo-700 hover:underline"
                      >
                        {campaign.name}
                      </Link>
                    </td>
                    <td className="p-4">{campaign.platform}</td>
                    <td className="p-4">{campaign.ageGroup}</td>

                    <td className="p-4 text-right">
                      {formatCurrency(campaign.budget)}
                    </td>

                    <td className="p-4 text-center">
                      {canToggleCampaignStatus ? (
                        <select
                          value={status}
                          onChange={(e) =>
                            updateCampaign(campaign.id, { status: e.target.value })
                          }
                          className={`rounded-full border px-3 py-1 text-sm font-semibold capitalize outline-none ${
                            STATUS_STYLES[status] || STATUS_STYLES.active
                          }`}
                        >
                          <option value="active">Active</option>
                          <option value="paused">Paused</option>
                        </select>
                      ) : (
                        <span
                          className={`inline-flex rounded-full border px-3 py-1 text-sm font-semibold capitalize ${
                            STATUS_STYLES[status] || STATUS_STYLES.active
                          }`}
                        >
                          {status}
                        </span>
                      )}
                    </td>

                    <td className="p-4">
                      <div className="flex justify-center gap-2">
                        {canToggleCampaignStatus ? (
                          <>
                            <Link
                              to={`/campaigns/${campaign.id}/edit`}
                              state={{ activeNav: "campaigns" }}
                              className="rounded-lg p-2 text-green-600 transition hover:bg-green-50"
                              title="Edit campaign"
                              aria-label="Edit campaign"
                            >
                              <Edit size={18} />
                            </Link>

                            {isSuperAdmin && (
                              <button
                                type="button"
                                onClick={() => confirmDeleteCampaign(campaign)}
                                className="rounded-lg p-2 text-red-600 transition hover:bg-red-50"
                                title="Delete campaign"
                                aria-label="Delete campaign"
                              >
                                <Trash2 size={18} />
                              </button>
                            )}
                          </>
                        ) : (
                          <span className="text-sm font-semibold text-gray-400">
                            Read only
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          </div>
        </div>
      )}

      {campaignToDelete && (
        <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="pointer-events-auto w-96 max-w-[calc(100vw-2rem)] rounded-lg bg-white p-6 text-center shadow-2xl dark:bg-slate-900">
            <h2 className="text-lg font-bold text-gray-900 dark:text-slate-100">
              Delete Campaign?
            </h2>

            <p className="mt-3 text-sm text-gray-600 dark:text-slate-300">
              Should I delete{" "}
              <span className="font-bold text-gray-900 dark:text-white">
                {campaignToDelete.name}
              </span>{" "}
              permanently?
            </p>

            <div className="mt-6 flex justify-center gap-3">
              <button
                type="button"
                onClick={() => setCampaignToDelete(null)}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() => {
                  deleteCampaign(campaignToDelete.id);
                  toast.success(`${campaignToDelete.name} deleted successfully`);
                  setCampaignToDelete(null);
                }}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
