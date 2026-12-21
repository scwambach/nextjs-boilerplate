import { getAddressText, getPhoneLink } from "./logic";

describe("ContactBlock logic", () => {
  it("formats an address", () => {
    expect(
      getAddressText({
        street: "1 Main St",
        city: "Evansville",
        state: "IN",
        zip: "47708",
      }),
    ).toBe("1 Main St, Evansville, IN 47708");
  });

  it("builds phone links", () => {
    expect(getPhoneLink("(812) 555-0100")).toBe("tel:8125550100");
    expect(getPhoneLink("+1 812 555 0100")).toBe("tel:+18125550100");
  });
});
