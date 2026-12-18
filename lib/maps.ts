export type Coords = { lat: number; lng: number };

export function mapUrls(name: string, address: string, coords?: Coords) {
  const q = coords
    ? `${coords.lat},${coords.lng}`
    : encodeURIComponent(`${name}, ${address}`);

  return {
    embed: `https://www.google.com/maps?q=${q}&z=17&output=embed`,
    directions: `https://www.google.com/maps/dir/?api=1&destination=${q}`,
  };
}