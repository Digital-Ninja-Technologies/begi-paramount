import { queryOptions } from "@tanstack/react-query";
import type { WithdrawalStatus } from "@workspace/engine";
import { fetchWithdrawals } from "./api";

export const withdrawalKeys = {
  all: ["withdrawals"] as const,
  list: (status?: WithdrawalStatus) =>
    [...withdrawalKeys.all, "list", status] as const,
};

export const withdrawalsQueryOptions = (status?: WithdrawalStatus) =>
  queryOptions({
    queryKey: withdrawalKeys.list(status),
    queryFn: () => fetchWithdrawals(status),
  });
