import { DEFAULT_CONTENT } from "@/content/defaults";
import { createAutosave, type SaveStatus } from "./autosave";

const respond = (status: number, data = {}) => ({
  ok: status < 400,
  status,
  json: async () => data,
});

const version = (title: string) => ({
  ...DEFAULT_CONTENT,
  people: [{ id: title, name: title }],
});

describe("createAutosave", () => {
  const fetchMock = jest.fn();
  let statuses: SaveStatus[];

  const create = () =>
    createAutosave({
      content: DEFAULT_CONTENT,
      savedAt: "t0",
      onStatus: (status) => statuses.push(status),
      onSaved: jest.fn(),
    });
  const getBody = (call: number) =>
    JSON.parse(fetchMock.mock.calls[call][1].body);

  beforeEach(() => {
    jest.useFakeTimers();
    statuses = [];
    fetchMock.mockReset();
    global.fetch = fetchMock;
  });
  afterEach(() => jest.useRealTimers());

  it("waits for a pause, then saves once", async () => {
    fetchMock.mockResolvedValue(respond(200, { savedAt: "t1" }));
    const autosave = create();
    autosave.update(version("a"));
    autosave.update(version("ab"));
    expect(fetchMock).not.toHaveBeenCalled();

    await jest.advanceTimersByTimeAsync(800);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(getBody(0)).toMatchObject({
      basedOn: "t0",
      content: { people: [{ name: "ab" }] },
    });
    expect(statuses.at(-1)).toBe("saved");
  });

  it("saves changes made during a save, one save at a time", async () => {
    let finish: (value: unknown) => void = () => {};
    fetchMock
      .mockReturnValueOnce(new Promise((resolve) => (finish = resolve)))
      .mockResolvedValueOnce(respond(200, { savedAt: "t2" }));
    const autosave = create();
    autosave.update(version("a"));
    const saving = autosave.save();
    autosave.update(version("b"));
    await jest.advanceTimersByTimeAsync(800);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    finish(respond(200, { savedAt: "t1" }));
    await saving;
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(getBody(1)).toMatchObject({ basedOn: "t1" });
  });

  it("stops for good when something else changed the content", async () => {
    fetchMock.mockResolvedValue(respond(409));
    const autosave = create();
    autosave.update(version("a"));
    await jest.advanceTimersByTimeAsync(800);
    autosave.update(version("b"));
    await jest.advanceTimersByTimeAsync(20_000);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(statuses.at(-1)).toBe("changed");
  });

  it("tries again after a problem", async () => {
    fetchMock
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce(respond(200, { savedAt: "t1" }));
    const autosave = create();
    autosave.update(version("a"));
    await jest.advanceTimersByTimeAsync(800);
    expect(statuses.at(-1)).toBe("error");
    await jest.advanceTimersByTimeAsync(5000);
    expect(statuses.at(-1)).toBe("saved");
  });

  it("saves before publishing, and won't publish if that fails", async () => {
    fetchMock.mockResolvedValue(respond(200, { savedAt: "t1" }));
    const autosave = create();
    autosave.update(version("a"));
    expect(await autosave.publish()).toBe(true);
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      "/api/edit/content",
      "/api/edit/publish",
    ]);
    expect(getBody(1)).toEqual({ basedOn: "t1" });

    fetchMock.mockResolvedValue(respond(401));
    autosave.update(version("b"));
    expect(await autosave.publish()).toBe(false);
    expect(statuses.at(-1)).toBe("signed-out");
  });
});
