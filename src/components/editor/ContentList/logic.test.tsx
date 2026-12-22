import { DEFAULT_CONTENT } from "@/content/defaults";
import { getRows } from "./logic";

const getTitles = (search: string) =>
  getRows(DEFAULT_CONTENT, "posts", search).map(({ title }) => title);

it("describes each kind of content", () => {
  const [page] = getRows(DEFAULT_CONTENT, "pages");
  expect(page).toMatchObject({ detail: "/blocks", isHidden: false });
  const [person, other] = getRows(DEFAULT_CONTENT, "people");
  expect(person).toMatchObject({ title: "Jane Smith", detail: "Designer" });
  expect(person.picture).toMatch(/photo/);
  expect(other).toMatchObject({ picture: undefined, isHidden: false });
  expect(getRows(DEFAULT_CONTENT, "events")[0].detail).toMatch(/2026/);
});

it("marks hidden pages", () => {
  const pages = [{ ...DEFAULT_CONTENT.pages[0], published: undefined }];
  const rows = getRows({ ...DEFAULT_CONTENT, pages }, "pages");
  expect(rows[0].isHidden).toBe(true);
});

it("searches without caring about capitals", () => {
  expect(getTitles(" WELCOME ")).toEqual(["Welcome to the blog"]);
  expect(getTitles("nope")).toEqual([]);
  expect(getTitles("")).toHaveLength(2);
});
