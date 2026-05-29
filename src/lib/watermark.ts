// Server-side: fetch an image URL and embed a diagonal text watermark using Canvas API via node-canvas
// For Vercel Edge/Node, we use a lightweight approach: return the URL with a query param
// and apply the watermark client-side in the Results component via canvas overlay.
// This file exports the helper to mark a URL as "needs watermark".

export function markWatermark(url: string): string {
  return url + (url.includes('?') ? '&' : '?') + 'wm=1'
}
