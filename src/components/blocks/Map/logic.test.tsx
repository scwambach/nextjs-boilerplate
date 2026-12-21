import { getDirectionsUrl, getMapUrl } from "./logic";

describe("Map logic", () => {
  it("centers the map on the marker", () => {
    const query = new URL(getMapUrl(38, -87)).searchParams;
    expect(query.get("bbox")).toBe("-87.00500,37.99500,-86.99500,38.00500");
    expect(query.get("marker")).toBe("38,-87");
  });

  it("links to directions", () => {
    expect(getDirectionsUrl(38, -87)).toBe(
      "https://www.google.com/maps/dir/?api=1&destination=38,-87",
    );
  });
});
