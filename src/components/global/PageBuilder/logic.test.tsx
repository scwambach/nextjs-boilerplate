import { isValidElement } from "react";
import { DEFAULT_CONTENT } from "@/content/defaults";
import { getAuthors, getPostCards, getProps } from "./logic";

describe("getProps", () => {
  it("leaves out empty fields and half-finished objects", () => {
    expect(
      getProps(
        [
          { name: "a", label: "A", type: "text" },
          {
            name: "link",
            label: "Link",
            type: "object",
            fields: [
              { name: "label", label: "Label", type: "text", required: true },
              { name: "href", label: "Href", type: "url", required: true },
            ],
          },
          {
            name: "items",
            label: "Items",
            type: "list",
            item: "text",
            itemLabel: "Item",
            starter: "",
          },
        ],
        { a: "", link: { label: "Go" } },
        "x",
      ),
    ).toEqual({ items: [] });
  });

  it("turns HTML and icon names into elements", () => {
    const props = getProps(
      [
        { name: "body", label: "Body", type: "rich" },
        { name: "icon", label: "Icon", type: "icon" },
      ],
      { body: "<p>Hi</p>", icon: "star" },
      "x",
    );
    expect(isValidElement(props.body)).toBe(true);
    expect(isValidElement(props.icon)).toBe(true);
  });
});

describe("getPostCards", () => {
  it("shows published posts, newest first, with their real places", () => {
    const [first, second] = DEFAULT_CONTENT.posts;
    const cards = getPostCards({
      ...DEFAULT_CONTENT,
      posts: [
        { ...first, date: "2020-01-01" },
        { ...first, id: "hidden", published: undefined },
        second,
      ],
    });
    expect(cards.map(({ editPath }) => editPath)).toEqual([
      "/posts.2",
      "/posts.0",
    ]);
    expect(cards[0].href).toBe("/blog/a-second-sample-post");
  });
});

it("skips authors who were deleted", () => {
  expect(getAuthors(["gone", "bob-johnson"], DEFAULT_CONTENT.people)).toEqual([
    { name: "Bob Johnson", src: undefined },
  ]);
});
