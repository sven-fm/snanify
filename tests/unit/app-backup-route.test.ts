import { afterEach, describe, expect, it, vi } from "vitest";

/* The route itself: switched off without the app's Clerk secret, and a token
   the verifier refuses is a 401. The database is never reached. */

const h = vi.hoisted(() => ({ verifyToken: vi.fn() }));

vi.mock("@/db", () => ({ db: {} }));
vi.mock("@vercel/blob", () => ({ put: vi.fn(), del: vi.fn(), list: vi.fn() }));
vi.mock("@clerk/nextjs/server", () => ({ verifyToken: h.verifyToken }));

import { DELETE, GET, PUT } from "@/app/api/app/v1/backup/route";

const req = (method: string, token = "token-a") =>
  new Request("https://www.snanify.com/api/app/v1/backup", { method, headers: { authorization: `Bearer ${token}` } });

afterEach(() => {
  vi.unstubAllEnvs();
  h.verifyToken.mockReset();
});

describe("the backup route", () => {
  it("answers 503 while CLERK_APP_SECRET_KEY is unset, whatever the website's key", async () => {
    vi.stubEnv("CLERK_APP_SECRET_KEY", "");
    vi.stubEnv("CLERK_SECRET_KEY", "sk_test_website");
    expect((await GET(req("GET"))).status).toBe(503);
    expect((await PUT(req("PUT"))).status).toBe(503);
    expect((await DELETE(req("DELETE"))).status).toBe(503);
    expect(h.verifyToken).not.toHaveBeenCalled();
  });

  it("verifies against the app's secret, and a refused or subjectless token is a 401", async () => {
    vi.stubEnv("CLERK_APP_SECRET_KEY", "sk_test_app");
    h.verifyToken.mockRejectedValueOnce(new Error("bad signature"));
    expect((await GET(req("GET", "bad"))).status).toBe(401);
    expect(h.verifyToken).toHaveBeenCalledWith("bad", expect.objectContaining({ secretKey: "sk_test_app" }));
    h.verifyToken.mockResolvedValueOnce({ sub: "" });
    expect((await GET(req("GET", "empty"))).status).toBe(401);
  });

  it("refuses a DELETE without a token, before the database", async () => {
    vi.stubEnv("CLERK_APP_SECRET_KEY", "sk_test_app");
    const bare = new Request("https://www.snanify.com/api/app/v1/backup", { method: "DELETE" });
    expect((await DELETE(bare)).status).toBe(401);
    expect(h.verifyToken).not.toHaveBeenCalled();
  });
});
