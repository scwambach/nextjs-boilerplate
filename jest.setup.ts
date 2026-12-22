import "@testing-library/jest-dom";

// jsdom leaves this out, but every browser has it
global.structuredClone ??= (value: unknown) =>
  JSON.parse(JSON.stringify(value));
