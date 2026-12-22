import { getMapLink, getTimeText } from "./logic";

describe("Event logic", () => {
  it("describes event times", () => {
    expect(getTimeText("19:00")).toBe("Starts at 7:00 PM");
    expect(getTimeText("19:00", "21:30")).toBe("7:00 PM - 9:30 PM");
  });

  it("encodes the address in map links", () => {
    expect(getMapLink("1 Main St & 2nd")).toBe(
      "https://www.google.com/maps/search/?api=1&query=1%20Main%20St%20%26%202nd",
    );
  });
});
