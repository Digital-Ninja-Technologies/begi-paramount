import { queryOptions } from "@tanstack/react-query";
import { fetchCommissionRules } from "./api";

export const ruleKeys = {
  all: ["rules"] as const,
  list: () => [...ruleKeys.all, "list"] as const,
};

export const commissionRulesQueryOptions = () =>
  queryOptions({
    queryKey: ruleKeys.list(),
    queryFn: fetchCommissionRules,
  });
