import type { WithdrawalStatus } from "@begi-paramount/domain";
import { queryOptions } from "@tanstack/react-query";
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
