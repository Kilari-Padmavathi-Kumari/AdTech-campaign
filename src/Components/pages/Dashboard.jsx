import { Link } from "react-router-dom";
import { PlusCircle } from "lucide-react";

import { useCampaigns } from "../../hooks/useCampaigns.js";
import { useAuth } from "../../auth/useAuth.js";
import { formatCurrency } from "../../lib/formatter.js";

import EmptyState from "../common/EmptyState.jsx";
import TopCampaignBarChart from "../common/TopCampaignBarChart.jsx";

export default function Dashboard() {
  const { campaigns } = useCampaigns();
  const { currentUser } = useAuth();

  const totalCampaigns = campaigns.length;
  const activeCampaigns = campaigns.filter(
    (campaign) => String(campaign.status).toLowerCase() === "active"
  ).length;

  const totalBudget = campaigns.reduce(
    (sum, campaign) => sum + Number(campaign.budget),
    0
  );
  const topCampaigns = campaigns
    .filter((campaign) => String(campaign.status).toLowerCase() === "active")
    .sort((a, b) => Number(b.budget) - Number(a.budget))
    .slice(0, 5);
  const canCreateCampaign = ["admin", "superadmin"].includes(currentUser?.role);

  return (
    <div className="flex min-h-full flex-col overflow-visible p-3 sm:p-4 lg:h-full lg:min-h-0 lg:overflow-hidden lg:p-6">
      <div className="mb-6 flex shrink-0 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-gray-500 dark:text-slate-400">
            Analytics
          </p>

          <h1 className="text-2xl font-bold sm:text-3xl">
            Campaign Dashboard
          </h1>
        </div>

        {canCreateCampaign && (
          <Link
            to="/campaigns/new"
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-white transition hover:bg-emerald-700 sm:w-auto"
          >
            <PlusCircle size={18} />
            Create Campaign
          </Link>
        )}
      </div>


      <div className="grid shrink-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-lg bg-white p-5 shadow dark:bg-slate-900">
          <p className="text-gray-500 dark:text-slate-400">
            Total Campaigns
          </p>

          <h2 className="mt-2 text-3xl font-bold">
            {totalCampaigns}
          </h2>
        </div>

        <div className="rounded-lg bg-white p-5 shadow dark:bg-slate-900">
          <p className="text-gray-500 dark:text-slate-400">
            Active Campaigns
          </p>

          <h2 className="mt-2 text-3xl font-bold">
            {activeCampaigns}
          </h2>
        </div>

        <div className="rounded-lg bg-white p-5 shadow dark:bg-slate-900">
          <p className="text-gray-500 dark:text-slate-400">
            Total Budget
          </p>

          <h2 className="mt-2 text-3xl font-bold">
            {formatCurrency(totalBudget)}
          </h2>
        </div>
      </div>

      <div className="mt-6 grid min-h-0 flex-1 grid-cols-1 gap-6">
        <div className="flex min-h-[420px] flex-col rounded-lg bg-white p-4 shadow dark:bg-slate-900 sm:p-5 lg:min-h-0">
          <h2 className="mb-6 shrink-0 text-xl font-semibold">
            Top 5 Active Campaigns
          </h2>

          {topCampaigns.length > 0 ? (
            <div className="min-h-[320px] flex-1 lg:min-h-0">
              <TopCampaignBarChart data={topCampaigns} />
            </div>
          ) : (
            <EmptyState
              title="No Campaigns Found"
              message="Active campaigns will appear here."
              className="border-0 bg-transparent p-6 text-gray-400 dark:bg-transparent dark:text-slate-500"
            />
          )}
        </div>
      </div>
    </div>
  );
}

