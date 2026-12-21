import type { ReactNode } from "react";
import Heading from "@/components/utility/Heading";
import type { HeadingLevel, ImageData } from "@/utils/types";
import { getEmbedUrl, getPosterUrl } from "./logic";
import "./styles.scss";

export interface VideoBlockProps {
  /** Video file, or a YouTube or Vimeo page address */
  url: string;
  title: string;
  /** Hides the title on screen but keeps it for screen readers */
  hideTitle?: boolean;
  headingLevel?: HeadingLevel;
  copy?: ReactNode;
  /** Shown before a video file plays */
  poster?: ImageData;
}

export default function VideoBlock({
  url,
  title,
  hideTitle = false,
  headingLevel = 3,
  copy,
  poster,
}: VideoBlockProps) {
  const embedUrl = getEmbedUrl(url);

  return (
    <div className="video-block">
      {embedUrl ? (
        <iframe
          src={embedUrl}
          title={title}
          className="video-block-embed"
          loading="lazy"
          allow="fullscreen; picture-in-picture; encrypted-media"
          allowFullScreen
        />
      ) : (
        <video
          controls
          preload="metadata"
          poster={getPosterUrl(poster)}
          aria-label={title}
        >
          <source src={url} />
          Your browser does not support the video element.
        </video>
      )}
      {!hideTitle && (
        <Heading level={headingLevel} className="video-block-title">{title}</Heading>
      )}
      {copy && <div className="video-block-copy">{copy}</div>}
    </div>
  );
}
