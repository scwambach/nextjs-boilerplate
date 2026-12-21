import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { DEFAULT_CONTENT } from "@/content/defaults";
import type { OpenEntry } from "@/components/editor/logic";
import Editor from "./index";

const post: OpenEntry = { collection: "posts", id: "welcome" };

const open = (initialEntry: OpenEntry | null = post) => {
  render(
    <Editor
      draft={{ content: DEFAULT_CONTENT, savedAt: null, liveSavedAt: null }}
      photos={[]}
      initialEntry={initialEntry}
      canSignOut={false}
    />,
  );
};
const getPanel = () => within(screen.getByRole("complementary"));
const click = (name: string) =>
  fireEvent.click(screen.getByRole("button", { name }));

beforeEach(() => {
  jest.useFakeTimers();
  window.matchMedia = jest.fn().mockReturnValue({
    matches: false,
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
  });
  window.scrollTo = jest.fn();
  Element.prototype.scrollTo = jest.fn();
  Element.prototype.scrollIntoView = jest.fn();
  Range.prototype.getBoundingClientRect = () => new DOMRect();
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  global.fetch = jest
    .fn()
    .mockResolvedValue({ ok: true, json: async () => ({ savedAt: "t1" }) });
});
afterEach(() => jest.useRealTimers());

describe("Editor", () => {
  it("types on the page, saves, and undoes", async () => {
    open();
    const heading = within(screen.getByRole("heading", { level: 1 }));
    const words = heading.getByRole("textbox");
    words.textContent = "Brand new";
    fireEvent.input(words);

    expect(getPanel().getByLabelText("Title")).toHaveValue("Brand new");
    await act(() => jest.advanceTimersByTimeAsync(800));
    expect(screen.getByText("Saved")).toBeInTheDocument();
    expect(global.fetch).toHaveBeenCalledTimes(1);

    click("Undo");
    expect(getPanel().getByLabelText("Title")).toHaveValue(
      "Welcome to the blog",
    );
    await act(() => jest.advanceTimersByTimeAsync(800));
  });

  it("opens a block's fields when it is clicked", () => {
    open();
    fireEvent.click(screen.getByText(/This is a sample post/));
    expect(
      getPanel().getByRole("heading", { name: /Text|Column/ }),
    ).toBeInTheDocument();
  });

  it("adds a block, then deletes it", async () => {
    open();
    click("Add block");
    click("Alert");
    expect(getPanel().getByRole("heading", { name: "Alert" })).toBeVisible();
    fireEvent.click(getPanel().getByRole("button", { name: "Delete" }));
    expect(getPanel().getByRole("heading", { name: "Post" })).toBeVisible();
    await act(() => jest.advanceTimersByTimeAsync(800));
  });

  it("makes a new hidden post", async () => {
    open(null);
    click("New post");
    expect(getPanel().getByLabelText("Show it on the site")).not.toBeChecked();
    expect(getPanel().getByLabelText("Page address")).toHaveValue("new-post");
    click("All content");
    expect(screen.getByText("Hidden")).toBeInTheDocument();
    await act(() => jest.advanceTimersByTimeAsync(800));
  });

  it("asks before deleting a post", async () => {
    open();
    window.confirm = jest.fn().mockReturnValue(false);
    fireEvent.click(getPanel().getByRole("button", { name: "Delete" }));
    expect(getPanel().getByLabelText("Title")).toBeInTheDocument();

    window.confirm = jest.fn().mockReturnValue(true);
    fireEvent.click(getPanel().getByRole("button", { name: "Delete" }));
    expect(screen.getByText("Your content")).toBeInTheDocument();
    expect(screen.queryByText("Welcome to the blog")).toBeNull();
    await act(() => jest.advanceTimersByTimeAsync(800));
  });

  it("publishes and shows the visitors' view", async () => {
    open();
    fireEvent.change(getPanel().getByLabelText("Title"), {
      target: { value: "Published title" },
    });
    await act(async () => click("Publish"));
    expect(global.fetch).toHaveBeenLastCalledWith(
      "/api/edit/publish",
      expect.anything(),
    );
    expect(screen.getByRole("button", { name: "Published" })).toBeDisabled();

    click("Preview");
    expect(screen.queryByRole("complementary")).toBeNull();
    expect(document.querySelector("[data-edit-path]")).toBeNull();
  });

  it("edits the header, and opens a dropdown when its link is picked", async () => {
    open(null);
    fireEvent.click(screen.getByRole("button", { name: /^Header/ }));
    expect(getPanel().queryByRole("button", { name: "Delete" })).toBeNull();

    fireEvent.click(getPanel().getByRole("button", { name: "Blocks" }));
    click("Add dropdown link");
    const toggle = screen.getByRole("button", { name: "More in Blocks" });
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    fireEvent.change(getPanel().getByLabelText("Words"), {
      target: { value: "Fresh" },
    });
    expect(screen.getByText("Fresh")).toBeVisible();
    await act(() => jest.advanceTimersByTimeAsync(800));
  });

  it("opens the footer from a page, with a way back", () => {
    open();
    fireEvent.click(screen.getByText("All rights reserved."));
    expect(getPanel().getByRole("heading", { name: "Footer" })).toBeVisible();
    fireEvent.click(getPanel().getByRole("button", { name: "Post" }));
    expect(getPanel().getByRole("heading", { name: "Post" })).toBeVisible();
  });

  it("deletes the event that was clicked, not the page it is on", async () => {
    open({ collection: "pages", id: "blocks" });
    fireEvent.click(screen.getByText("Workshop"));
    window.confirm = jest.fn().mockReturnValue(true);
    fireEvent.click(getPanel().getByRole("button", { name: "Delete" }));
    expect(window.confirm).toHaveBeenCalledWith('Delete "Workshop"?');
    expect(screen.queryByText("Workshop")).toBeNull();
    expect(getPanel().getByLabelText("Page title")).toHaveValue("Blocks");
    await act(() => jest.advanceTimersByTimeAsync(800));
  });

  it("previews an event by itself", () => {
    open({ collection: "events", id: "workshop" });
    expect(getPanel().getByLabelText("Title")).toHaveValue("Workshop");
  });
});
