import type { Config } from "jest";
import nextJest from "next/jest.js";

const createJestConfig = nextJest({
  // Provide the path to your Next.js app to load next.config.js and .env files in your test environment
  dir: "./",
});

// Add any custom config to be passed to Jest
const config: Config = {
  coverageProvider: "v8",
  testEnvironment: "jsdom",
  // Add more setup options before each test is run
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
  moduleNameMapper: {
    // The real one refuses to load outside a server
    "^server-only$": "<rootDir>/node_modules/server-only/empty.js",
    // Its default files are in a format Jest can't load
    "^vscode-languageserver-(types|textdocument)$":
      "<rootDir>/node_modules/vscode-languageserver-$1/lib/umd/main.js",
    "^@/(.*)$": "<rootDir>/src/$1",
  },
};

// createJestConfig is exported this way to ensure that next/jest can load the Next.js config which is async
export default createJestConfig(config);
