/** @jest-environment node */
import { revalidatePath } from "next/cache";
import { canEdit } from "@/server/auth";
import { ContentChangedError, publishDraft } from "@/server/content";
import { PUT } from "./route";

jest.mock("next/cache", () => ({ revalidatePath: jest.fn() }));
jest.mock("@/server/auth", () => ({ canEdit: jest.fn() }));
jest.mock("@/server/content", () => ({
  ContentChangedError: class extends Error {},
  publishDraft: jest.fn(),
}));

const publish = () =>
  PUT(new Request("http://localhost", { method: "PUT", body: "{}" }));

describe("publishing", () => {
  beforeEach(() => {
    jest.resetAllMocks();
    jest.mocked(canEdit).mockResolvedValue(true);
  });

  it("throws away kept pages, but only after the content is saved", async () => {
    jest.mocked(publishDraft).mockImplementation(async () => {
      expect(revalidatePath).not.toHaveBeenCalled();
    });
    expect((await publish()).status).toBe(200);
    expect(revalidatePath).toHaveBeenCalledWith("/", "layout");
  });

  it("keeps the pages when nothing was published", async () => {
    jest.mocked(publishDraft).mockRejectedValue(new ContentChangedError());
    expect((await publish()).status).toBe(409);

    jest.mocked(canEdit).mockResolvedValue(false);
    expect((await publish()).status).toBe(401);
    expect(revalidatePath).not.toHaveBeenCalled();
  });
});
