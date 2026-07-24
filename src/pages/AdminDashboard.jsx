import { useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { PlusCircle, Search } from "lucide-react";
import toast from "react-hot-toast";

import { useAuth } from "../auth/useAuth.js";
import { useCampaigns } from "../hooks/useCampaigns.js";
import { formatCurrency } from "../lib/formatter.js";
import { getUserLabel } from "../lib/userDisplay.js";
import EmptyState from "../components/EmptyState.jsx";
import DashboardStatCard from "../components/DashboardStatCard.jsx";
import UserCampaignCard from "../components/UserCampaignCard.jsx";
import UserSummaryCard from "../components/UserSummaryCard.jsx";
import UserCampaignTable from "../components/UserCampaignTable.jsx";
import UserSummaryTable from "../components/UserSummaryTable.jsx";
import AddUserFormModal from "../components/AddUserFormModal.jsx";
import TopCampaignBarChart from "../components/TopCampaignBarChart.jsx";

export default function AdminDashboard({ showAnalytics = true }) {
  const location = useLocation();
  const { users, currentUser, deleteUser } = useAuth();
  const {
    allCampaigns,
    deleteCampaign,
    deleteActiveCampaignsByOwner,
    resetDefaultMockData,
    updateCampaign,
  } = useCampaigns();
  const [search, setSearch] = useState("");
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const isSuperAdmin = currentUser?.role === "superadmin";
  const isAdmin = currentUser?.role === "admin";
  const canToggleStatus = isAdmin || isSuperAdmin;
  const editState =
    location.pathname === "/super-admin"
      ? { activeNav: "super-admin" }
      : { activeNav: "admin" };
  const regularUsers = useMemo(
    () => users.filter((user) => user.role !== "superadmin"),
    [users]
  );
  const userSummaries = useMemo(
    () =>
      regularUsers.map((user, index) => {
        const campaigns = allCampaigns.filter(
          (campaign) => campaign.ownerId === user.id
        );
        const totalBudget = campaigns.reduce(
          (sum, campaign) => sum + Number(campaign.budget || 0),
          0
        );

        return {
          ...user,
          displayId: user.displayId || String(index + 1),
          campaignCount: campaigns.length,
          totalBudget,
        };
      }),
    [allCampaigns, regularUsers]
  );

  const userById = useMemo(
    () => Object.fromEntries(users.map((user) => [user.id, user])),
    [users]
  );

  const selectedUser = selectedUserId ? userById[selectedUserId] : null;
  const selectedUserLabel = getUserLabel(selectedUser);

  const filteredCampaigns = allCampaigns.filter((campaign) => {
    const searchTerm = search.toLowerCase().trim();
    const owner = userById[campaign.ownerId];
    const matchesUser = campaign.ownerId === selectedUserId;
    const matchesSearch =
      searchTerm === "" ||
      campaign.name.toLowerCase().includes(searchTerm) ||
      campaign.platform.toLowerCase().includes(searchTerm) ||
      String(campaign.displayId || campaign.id)
        .toLowerCase()
        .includes(searchTerm) ||
      getUserLabel(owner).toLowerCase().includes(searchTerm);

    return matchesUser && matchesSearch;
  });

  const analyticsCampaigns = allCampaigns;
  const totalBudget = analyticsCampaigns.reduce(
    (sum, campaign) => sum + Number(campaign.budget || 0),
    0
  );
  const activeCampaigns = analyticsCampaigns.filter(
    (campaign) => String(campaign.status).toLowerCase() === "active"
  ).length;
  const showDashboardAnalytics =
    showAnalytics && ["admin", "superadmin"].includes(currentUser?.role);
  const topCampaigns = analyticsCampaigns
    .filter((campaign) => String(campaign.status).toLowerCase() === "active")
    .sort((a, b) => Number(b.budget || 0) - Number(a.budget || 0))
    .slice(0, 5);

  function handleDeleteUser(userId) {
    const user = userById[userId];
    const activeCampaignCount = allCampaigns.filter(
      (campaign) =>
        campaign.ownerId === userId &&
        String(campaign.status).toLowerCase() === "active"
    ).length;
    const result = deleteUser(userId);

    if (!result.ok) {
      toast.error(result.message);
      return;
    }

    deleteActiveCampaignsByOwner(userId);

    if (selectedUserId === userId) {
      setSelectedUserId(null);
      setSearch("");
    }

    toast.success(
      `${getUserLabel(user)} deleted. ${activeCampaignCount} active campaign${
        activeCampaignCount === 1 ? "" : "s"
      } deleted.`
    );
  }

  function confirmDeleteUser(userId) {
    const user = userById[userId];

    toast.custom(
      (toastItem) => (
        <div
          className="pointer-events-auto w-80 max-w-[calc(100vw-2rem)] rounded-lg bg-white p-4 shadow-xl dark:bg-slate-900"
          onClick={(event) => event.stopPropagation()}
        >
          <p className="font-bold text-gray-900 dark:text-slate-100">
            Should I delete {getUserLabel(user)} permanently?
          </p>
          <p className="mt-2 break-words text-sm text-gray-600 dark:text-slate-300">
            This user will be removed from the super admin list.
          </p>

          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                toast.dismiss(toastItem.id);
              }}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                toast.dismiss(toastItem.id);
                handleDeleteUser(userId);
              }}
              className="rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
            >
              Delete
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

  function handleDeleteCampaign(campaign) {
    deleteCampaign(campaign.id);
    toast.success(`${campaign.name} deleted successfully`);
  }

  function confirmDeleteCampaign(campaign) {
    toast.custom(
      (toastItem) => (
        <div
          className="pointer-events-auto w-80 max-w-[calc(100vw-2rem)] rounded-lg bg-white p-4 shadow-xl dark:bg-slate-900"
          onClick={(event) => event.stopPropagation()}
        >
          <p className="font-bold text-gray-900 dark:text-slate-100">
            Should I delete {campaign.name} permanently?
          </p>
          <p className="mt-2 break-words text-sm text-gray-600 dark:text-slate-300">
            This campaign will be removed from this user&apos;s campaign list.
          </p>

          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                toast.dismiss(toastItem.id);
              }}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                toast.dismiss(toastItem.id);
                handleDeleteCampaign(campaign);
              }}
              className="rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
            >
              Delete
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

  function handleCampaignStatusChange(campaignId, status) {
    updateCampaign(campaignId, { status });
    toast.success("Campaign status updated");
  }

  function handleResetDefaultMockData() {
    resetDefaultMockData();
    setSelectedUserId(showAnalytics ? null : "admin-1");
    setSearch("");
    toast.success("Mock data restored successfully.");
  }

  function confirmResetDefaultMockData() {
    toast.custom(
      (toastItem) => (
        <div
          className="pointer-events-auto w-80 max-w-[calc(100vw-2rem)] rounded-lg bg-white p-4 shadow-xl dark:bg-slate-900"
          onClick={(event) => event.stopPropagation()}
        >
          <h2 className="font-bold text-gray-900 dark:text-slate-100">
            Reset Mock Data
          </h2>
          <p className="mt-2 text-sm text-gray-600 dark:text-slate-300">
            {
              "This will load the default sample campaigns into the application. Continue?"
            }
          </p>

          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                toast.dismiss(toastItem.id);
              }}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                toast.dismiss(toastItem.id);
                handleResetDefaultMockData();
              }}
              className="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              Continue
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

  return (
    <div className="mx-auto flex min-h-full min-w-0 max-w-7xl flex-col overflow-x-hidden p-3 sm:p-4 lg:p-6">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-gray-500 dark:text-slate-400">
            {isSuperAdmin ? "Full Application Control" : "Admin Monitoring"}
          </p>
          <h1 className="text-2xl font-bold sm:text-3xl">
            {isSuperAdmin ? "Super Admin Dashboard" : "Admin Dashboard"}
          </h1>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Link
            to="/campaigns/new"
            className="flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow transition hover:bg-emerald-700"
          >
            <PlusCircle size={18} />
            Create Campaign
          </Link>

          {isSuperAdmin && (
            <button
              type="button"
              onClick={() => setIsAddUserOpen(true)}
              className="flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow transition hover:bg-emerald-700"
            >
              Add User
            </button>
          )}

          {isSuperAdmin && (
            <button
              type="button"
              onClick={confirmResetDefaultMockData}
              className="rounded-lg border border-gray-300 px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Reset Mock Data
            </button>
          )}
        </div>
      </div>

      {isAddUserOpen && <AddUserFormModal onClose={() => setIsAddUserOpen(false)} />}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DashboardStatCard label="Total Users" value={regularUsers.length} />
        <DashboardStatCard label="Total Campaigns" value={analyticsCampaigns.length} />
        <DashboardStatCard label="Active Campaigns" value={activeCampaigns} />
        <DashboardStatCard label="Total Budget" value={formatCurrency(totalBudget)} />
      </div>

      {showDashboardAnalytics && (
        <section className="mt-6 grid min-h-0 grid-cols-1 gap-6">
          <div className="flex min-h-[340px] flex-col rounded-lg bg-white p-4 shadow dark:bg-slate-900 sm:min-h-[420px] sm:p-5">
            <h2 className="mb-6 shrink-0 text-xl font-semibold">
              Top 5 Active Campaigns
            </h2>

            {topCampaigns.length > 0 ? (
              <div className="min-h-[260px] flex-1 sm:min-h-[320px]">
                <TopCampaignBarChart data={topCampaigns} />
              </div>
            ) : (
              <EmptyState
                title="No Campaigns Found"
                message="Top active campaigns will appear here after active campaigns are created."
                className="border-0 bg-transparent p-6 text-gray-400 dark:bg-transparent dark:text-slate-500"
              />
            )}
          </div>
        </section>
      )}

      {!showAnalytics && (
        <section className="mt-6 flex min-h-0 flex-1 flex-col">
          <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold">
                {selectedUser ? `${selectedUserLabel} Campaigns` : "Users"}
              </h2>
              {selectedUser && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedUserId(null);
                    setSearch("");
                  }}
                  className="mt-1 text-sm font-semibold text-emerald-600 hover:underline"
                >
                  Back to users
                </button>
              )}
            </div>

            {selectedUser && (
              <label className="relative w-full sm:w-80">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  size={18}
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search selected user's campaigns"
                  className="w-full rounded-lg border border-gray-200 bg-white py-3 pl-10 pr-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </label>
            )}
          </div>

          {!selectedUser && (
            <div className="grid min-w-0 gap-3 md:grid-cols-2 xl:hidden">
              {userSummaries.map((user) => (
                <UserSummaryCard
                  key={user.id}
                  user={user}
                  isSuperAdmin={isSuperAdmin}
                  onSelectUser={setSelectedUserId}
                  onDeleteUser={confirmDeleteUser}
                />
              ))}
            </div>
          )}

          {!selectedUser && (
            <UserSummaryTable
              users={userSummaries}
              isSuperAdmin={isSuperAdmin}
              onSelectUser={setSelectedUserId}
              onDeleteUser={confirmDeleteUser}
            />
          )}

          {!selectedUser ? null : filteredCampaigns.length === 0 ? (
            <EmptyState
              title="No Campaigns Found"
              message={
                search.trim()
                  ? `No campaigns match your search for ${selectedUserLabel}.`
                  : `${selectedUserLabel} has not created any campaigns yet.`
              }
            />
          ) : (
            <div>
              <div className="grid min-w-0 gap-3 md:grid-cols-2 xl:hidden">
                {filteredCampaigns.map((campaign) => (
                  <UserCampaignCard
                    key={campaign.id}
                    campaign={campaign}
                    formatCurrency={formatCurrency}
                    canManage={isSuperAdmin}
                    canToggleStatus={canToggleStatus}
                    editState={editState}
                    onDeleteCampaign={confirmDeleteCampaign}
                    onStatusChange={handleCampaignStatusChange}
                  />
                ))}
              </div>

              <UserCampaignTable
                campaigns={filteredCampaigns}
                formatCurrency={formatCurrency}
                canManage={isSuperAdmin}
                canToggleStatus={canToggleStatus}
                editState={editState}
                onDeleteCampaign={confirmDeleteCampaign}
                onStatusChange={handleCampaignStatusChange}
              />
            </div>
          )}
        </section>
      )}

    </div>
  );
}

