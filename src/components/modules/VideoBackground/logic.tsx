/**
 * Plays a video. Browsers may refuse, which leaves the poster showing.
 * @param video - Video element
 */
const playVideo = (video: HTMLVideoElement) => {
  video.play().catch(() => {});
};

/**
 * Starts a background video unless the visitor prefers reduced motion
 * @param video - Video element
 */
export const startVideo = (video: HTMLVideoElement | null) => {
  if (!video) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  playVideo(video);
};

/**
 * Switches a video between playing and paused
 * @param video - Video element
 */
export const toggleVideo = (video: HTMLVideoElement | null) => {
  if (!video) return;
  if (video.paused) {
    playVideo(video);
  } else {
    video.pause();
  }
};
