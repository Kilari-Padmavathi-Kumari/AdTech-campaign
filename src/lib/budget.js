export const MAX_CAMPAIGN_BUDGET = 149999999;
export const MAX_CAMPAIGN_BUDGET_LABEL = "15 crore";

export function limitCampaignBudget(value) {
  const digits = value.replace(/\D/g, "");

  if (digits === "") {
    return "";
  }

  return Math.min(Number(digits), MAX_CAMPAIGN_BUDGET).toString();
}
