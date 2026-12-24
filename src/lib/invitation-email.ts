/** Build invitation links from a configured canonical origin, never the request Host header. */
export function invitationRedirectUrl(appUrl: string | undefined): string {
  if (!appUrl?.trim()) throw new Error("APP_URL is not configured.");

  let url: URL;
  try {
    url = new URL(appUrl.trim());
  } catch {
    throw new Error("APP_URL must be a valid absolute URL.");
  }

  const localHttp =
    url.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  if ((url.protocol !== "https:" && !localHttp) || url.username || url.password)
    throw new Error("APP_URL must use HTTPS, except for local development.");

  return `${url.origin}/reset-password`;
}
