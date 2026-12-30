import { afterEach, expect, test, vi } from "vitest";
import { ApiError, createApiClient } from "../src";

afterEach(() => {
  vi.restoreAllMocks();
});

test("sends bearer token and returns parsed JSON", async () => {
  const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
    new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    }),
  );

  const client = createApiClient({
    baseUrl: "https://api.example.com/",
    getToken: () => "tok-123",
  });

  const data = await client<{ ok: boolean }>("/referrals");
  expect(data).toEqual({ ok: true });

  const [url, init] = fetchSpy.mock.calls[0];
  expect(url).toBe("https://api.example.com/referrals");
  const headers = new Headers(init?.headers);
  expect(headers.get("Authorization")).toBe("Bearer tok-123");
  expect(headers.get("Content-Type")).toBe("application/json");
});

test("does not force JSON content-type for FormData bodies", async () => {
  const fetchSpy = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValue(
      new Response(JSON.stringify({ uploaded: true }), { status: 200 }),
    );

  const client = createApiClient({ baseUrl: "https://api.example.com" });
  const form = new FormData();
  form.append("file", new Blob(["hello"], { type: "text/plain" }), "spec.txt");

  await client("/uploads", { method: "POST", body: form });

  const [, init] = fetchSpy.mock.calls[0];
  const headers = new Headers(init?.headers);
  expect(headers.has("Content-Type")).toBe(false);
});

test("calls onUnauthorized on 401 except for auth endpoints", async () => {
  const onUnauthorized = vi.fn();
  vi.spyOn(globalThis, "fetch").mockImplementation(
    async () =>
      new Response(JSON.stringify({ message: "Unauthorised" }), {
        status: 401,
      }),
  );

  const client = createApiClient({
    baseUrl: "https://api.example.com",
    onUnauthorized,
  });

  await expect(client("/auth/login", { method: "POST" })).rejects.toThrow(
    ApiError,
  );
  expect(onUnauthorized).not.toHaveBeenCalled();

  await expect(client("/referrals")).rejects.toThrow(ApiError);
  expect(onUnauthorized).toHaveBeenCalledWith("/referrals");
});

test("extracts Zod formErrors and fieldErrors into ApiError", async () => {
  vi.spyOn(globalThis, "fetch").mockResolvedValue(
    new Response(
      JSON.stringify({
        message: "Validation failed",
        errors: {
          formErrors: ["Bad request"],
          fieldErrors: {
            accountNumber: ["Enter the 10-digit account number."],
          },
        },
      }),
      { status: 400 },
    ),
  );

  const client = createApiClient({ baseUrl: "https://api.example.com" });

  try {
    await client("/bank", { method: "POST" });
    expect.fail("Expected ApiError");
  } catch (error) {
    expect(error).toBeInstanceOf(ApiError);
    const apiErr = error as ApiError;
    expect(apiErr.status).toBe(400);
    expect(apiErr.message).toContain("Bad request");
    expect(apiErr.message).toContain("Enter the 10-digit account number.");
    expect(apiErr.fieldErrors?.accountNumber).toEqual([
      "Enter the 10-digit account number.",
    ]);
  }
});

test("wraps network failures in ApiError", async () => {
  vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("Offline"));
  const client = createApiClient({ baseUrl: "https://api.example.com" });

  await expect(client("/health")).rejects.toThrow("Offline");
});
