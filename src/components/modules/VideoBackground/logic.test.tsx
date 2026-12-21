import { startVideo, toggleVideo } from "./logic";

const setReducedMotion = (matches: boolean) => {
  window.matchMedia = jest.fn().mockReturnValue({ matches });
};

const createVideo = (paused: boolean) =>
  ({
    paused,
    play: jest.fn().mockRejectedValue(new Error("blocked")),
    pause: jest.fn(),
  }) as unknown as HTMLVideoElement;

describe("VideoBackground logic", () => {
  it("starts the video", () => {
    setReducedMotion(false);
    const video = createVideo(true);
    startVideo(video);
    expect(video.play).toHaveBeenCalled();
  });

  it("respects reduced motion", () => {
    setReducedMotion(true);
    const video = createVideo(true);
    startVideo(video);
    expect(video.play).not.toHaveBeenCalled();
  });

  it("toggles between playing and paused", () => {
    const paused = createVideo(true);
    toggleVideo(paused);
    expect(paused.play).toHaveBeenCalled();

    const playing = createVideo(false);
    toggleVideo(playing);
    expect(playing.pause).toHaveBeenCalled();
  });

  it("ignores a missing video", () => {
    expect(() => {
      startVideo(null);
      toggleVideo(null);
    }).not.toThrow();
  });
});
