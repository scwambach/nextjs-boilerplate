import "@testing-library/jest-dom";

// jsdom leaves this out, but every browser has it
global.structuredClone ??= (value: unknown) =>
  JSON.parse(JSON.stringify(value));

// Fixed sizes, so changing src/image-sizes.ts never breaks a test
jest.mock("@/image-sizes", () => {
  const actual = jest.requireActual("@/image-sizes");
  return {
    ...actual,
    LARGEST_RENDER: 2048,
    IMAGE_SIZES: {
      ...actual.IMAGE_SIZES,
      card: { render: "auto", width: "full", shape: 16 / 9 },
      gallery: { render: "auto", width: "full", shape: 1 },
      eventPoster: { render: "auto", width: 160, shape: 16 / 9 },
      videoPoster: { render: 1280 },
      videoBackground: { render: 2048 },
      text: { render: "auto", width: "full" },
      headerLogo: { render: "auto", height: 44, width: 192 },
      logoRow: { render: "auto", height: 48, width: "full" },
      logoBanner: { render: "auto", width: 320 },
      avatarSmall: { render: "auto", width: 32 },
      avatarMedium: { render: "auto", width: 48 },
      avatarLarge: { render: "auto", width: 64 },
    },
  };
});
