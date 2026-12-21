import { fireEvent, render, screen } from "@testing-library/react";
import VideoBackground from "./index";

beforeEach(() => {
  window.matchMedia = jest.fn().mockReturnValue({ matches: true });
});

describe("VideoBackground", () => {
  it("hides the video from screen readers but offers a control", () => {
    const { container } = render(<VideoBackground url="/bg.mp4" />);
    const video = container.querySelector("video") as HTMLVideoElement;
    expect(video).toHaveAttribute("aria-hidden", "true");

    fireEvent.play(video);
    expect(
      screen.getByRole("button", { name: "Pause background video" }),
    ).toBeInTheDocument();

    fireEvent.pause(video);
    expect(
      screen.getByRole("button", { name: "Play background video" }),
    ).toBeInTheDocument();
  });
});
