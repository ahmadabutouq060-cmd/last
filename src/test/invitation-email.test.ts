import { describe, expect, it } from "vitest";
import { invitationRedirectUrl } from "@/lib/invitation-email";

describe("invitationRedirectUrl", () => {
  it("uses the configured canonical origin and fixed callback path", () => {
    expect(invitationRedirectUrl("https://dentbridge.example/preview?from=unsafe#fragment")).toBe(
      "https://dentbridge.example/reset-password",
    );
  });

  it("allows local development over HTTP", () => {
    expect(invitationRedirectUrl("http://localhost:5173")).toBe(
      "http://localhost:5173/reset-password",
    );
  });

  it.each([
    undefined,
    "",
    "not a url",
    "http://dentbridge.example",
    "https://user:pass@example.com",
  ])("rejects an unsafe or missing app URL: %s", (value) => {
    expect(() => invitationRedirectUrl(value)).toThrow();
  });
});
