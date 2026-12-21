const SPAN = 0.005;

/**
 * Gets an OpenStreetMap embed address, which needs no API key
 * @param lat - Latitude
 * @param lng - Longitude
 * @returns Map address centered on a marker
 */
export const getMapUrl = (lat: number, lng: number): string => {
  const box = [lng - SPAN, lat - SPAN, lng + SPAN, lat + SPAN]
    .map((value) => value.toFixed(5))
    .join(",");
  const query = new URLSearchParams({
    bbox: box,
    layer: "mapnik",
    marker: `${lat},${lng}`,
  });
  return `https://www.openstreetmap.org/export/embed.html?${query}`;
};

/**
 * Gets a Google Maps directions link
 * @param lat - Latitude
 * @param lng - Longitude
 * @returns Directions address
 */
export const getDirectionsUrl = (lat: number, lng: number): string =>
  `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
