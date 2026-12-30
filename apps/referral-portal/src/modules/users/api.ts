import type {
  UserSchemaInput,
  UserStatusInput,
} from "@begi-paramount/contracts";
import type { AdminUser } from "@begi-paramount/domain";
import { type ApiResponse, apiClient } from "#/lib/api-client";

export async function fetchUsers(): Promise<AdminUser[]> {
  const res = await apiClient<ApiResponse<AdminUser[]>>("/users");
  return res.data;
}

export async function fetchUser(id: string): Promise<AdminUser> {
  const res = await apiClient<ApiResponse<AdminUser>>(`/users/${id}`);
  return res.data;
}

export async function saveAdminUser(
  input: UserSchemaInput,
): Promise<AdminUser> {
  const endpoint = input.id ? `/users/${input.id}` : "/users";
  const method = input.id ? "PUT" : "POST";
  const res = await apiClient<ApiResponse<AdminUser>>(endpoint, {
    method,
    body: JSON.stringify(input),
  });
  return res.data;
}

export async function updateAdminUserStatus(
  id: string,
  status: Exclude<UserStatusInput, "invited">,
): Promise<AdminUser> {
  const res = await apiClient<ApiResponse<AdminUser>>(`/users/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
  return res.data;
}
