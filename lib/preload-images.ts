export function preloadImages(urls: string[]) {
  if (typeof window === "undefined") return;
  for (const src of urls) {
    const img = new window.Image();
    img.src = src;
  }
}