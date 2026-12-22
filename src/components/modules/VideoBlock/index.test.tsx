import { render, screen } from "@testing-library/react";
import VideoBlock from "./index";

describe("VideoBlock", () => {
  it("plays video files with the native player", () => {
    render(
      <VideoBlock
        url="/movie.mp4"
        title="Movie"
        copy="About it"
        poster={{ src: "/poster.jpg", alt: "" }}
      />,
    );
    const video = screen.getByLabelText("Movie");
    expect(video.tagName).toBe("VIDEO");
    expect(video?.getAttribute("poster")).toContain("url=%2Fposter.jpg");
    expect(screen.getByRole("heading", { name: "Movie" })).toBeInTheDocument();
    expect(screen.getByText("About it")).toBeInTheDocument();
  });

  it("embeds YouTube videos and can hide the title", () => {
    render(
      <VideoBlock url="https://youtu.be/dQw4w9WgXcQ" title="Clip" hideTitle />,
    );
    expect(screen.getByTitle("Clip").tagName).toBe("IFRAME");
    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
  });
});
