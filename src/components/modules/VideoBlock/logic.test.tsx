import { getEmbedUrl, getPosterUrl } from "./logic";

describe("getEmbedUrl", () => {
  const youTube = "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ";

  it.each([
    ["https://www.youtube.com/watch?v=dQw4w9WgXcQ", youTube],
    ["https://www.youtube.com/watch?list=abc&v=dQw4w9WgXcQ", youTube],
    ["https://youtu.be/dQw4w9WgXcQ?t=5", youTube],
    ["https://www.youtube.com/shorts/dQw4w9WgXcQ", youTube],
    ["https://vimeo.com/123456", "https://player.vimeo.com/video/123456"],
    ["https://example.com/movie.mp4", null],
    ["https://example.com/?u=https://youtu.be/dQw4w9WgXcQ", null],
  ])("handles %s", (url, expected) => {
    expect(getEmbedUrl(url)).toBe(expected);
  });
});

describe("getPosterUrl", () => {
  it("reads addresses and imported images", () => {
    expect(getPosterUrl()).toBeUndefined();
    expect(getPosterUrl({ src: "/a.jpg", alt: "" })).toBe("/a.jpg");
    expect(
      getPosterUrl({ src: { src: "/b.jpg", width: 1, height: 1 }, alt: "" }),
    ).toBe("/b.jpg");
  });
});
