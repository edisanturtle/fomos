export function resolveAssetUrl(url: string, assetBaseUrl?: string): string {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:")) {
    return url;
  }
  const base = assetBaseUrl ? assetBaseUrl.replace(/\/$/, "") : "";
  const normalized = url.startsWith("/") ? url : `/${url}`;
  return `${base}${normalized}`;
}
