import { getExplanation, getMistakes, getSuggestions } from "./intellisense";

const names = {
  parts: ["card", "card-title"],
  variables: { "--color-primary": "#647aea" },
};

/** The | is the cursor */
const suggest = (text: string) =>
  getSuggestions(text.replace("|", ""), text.indexOf("|"), names);
const getLabels = (text: string) =>
  suggest(text).items.map(({ label }) => label);

describe("getSuggestions", () => {
  it("suggests properties for the block itself", () => {
    const { from, items } = suggest("top: 0;\nbackg|");
    expect(from).toBe(8);
    const background = items.find(({ label }) => label === "background");
    expect(background).toMatchObject({ kind: "property", isSnippet: true });
    expect(background?.insert).toBe("background: ${};");
    expect(background?.info).toBeTruthy();
    expect(background?.info).not.toMatch(/https:/);
  });

  it("suggests only values that fit the property", () => {
    const labels = getLabels("display: |");
    expect(labels).toEqual(expect.arrayContaining(["flex", "grid"]));
    expect(labels).not.toContain("center");
    expect(getLabels("h2 { align-items: c| }")).toContain("center");
    expect(getLabels("display:fl|")).toContain("flex");
  });

  it("knows SCSS variables, mixins and at-rules", () => {
    expect(getLabels("$gold: #fc0;\ncolor: $|")).toEqual(["$gold"]);
    expect(getLabels("@inc|")).toContain("@include");
    expect(getLabels("@mixin big { top: 0; }\n@include |")).toContain("big");
  });

  it("knows the names on this site", () => {
    expect(getLabels(".ca|")).toEqual([".card", ".card-title"]);
    expect(getLabels("|")).toEqual(expect.arrayContaining(["color", ".card"]));
    expect(suggest("color: --|").items[0]).toMatchObject({
      insert: "var(--color-primary)",
      detail: "#647aea",
    });
    expect(suggest("color: var(--|)").items[0].insert).toBe("--color-primary");
  });
});

it("explains a property", () => {
  expect(getExplanation("display: grid;", 3)).toMatchObject({
    from: 0,
    words: expect.stringMatching(/box/),
  });
  expect(getExplanation("h2 { top: 0; }", 1)).toBeNull();
});

it("finds mistakes in the right spot", () => {
  const text = "top: 0;\ncolr: red;";
  expect(getMistakes(text)).toEqual([
    expect.objectContaining({
      from: 8,
      to: 12,
      message: expect.stringMatching(/colr/),
    }),
  ]);
  expect(getMistakes('@use "sass:math";\nh2 { }')).toEqual([]);
});
