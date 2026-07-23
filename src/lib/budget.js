export const MAX_CAMPAIGN_BUDGET = 10000000;
export const MAX_CAMPAIGN_BUDGET_LABEL = "1 crore";

export function limitCampaignBudget(value) {
  const digits = value.replace(/\D/g, "");

  if (digits === "") {
    return "";
  }

  return Math.min(Number(digits), MAX_CAMPAIGN_BUDGET).toString();
}
