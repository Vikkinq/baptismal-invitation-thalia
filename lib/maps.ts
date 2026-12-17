export function mapUrls(name: string, address: string) {
  const q = encodeURIComponent(`${name}, ${address}`);
  return {
    embed: `https://www.google.com/maps?q=${q}&output=embed`,
    directions: `https://www.google.com/maps/dir/?api=1&destination=${q}`,
  };
}