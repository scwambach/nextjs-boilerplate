import type { ReactNode } from "react";
import { EditableMark, EditableText } from "@/components/utility/Editable";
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
  /** Name of the field holding the video's address */
  videoField?: string;
}

export default function VideoBlock({
  url,
  title,
  hideTitle = false,
  headingLevel = 3,
  copy,
  poster,
  videoField = "url",
}: VideoBlockProps) {
  const embedUrl = getEmbedUrl(url);

  return (
    <div className="video-block">
      <EditableMark field={videoField}>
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
      </EditableMark>
      {!hideTitle && (
        <Heading level={headingLevel} className="video-block-title">
          <EditableText field="title">{title}</EditableText>
        </Heading>
      )}
      {copy && <div className="video-block-copy">{copy}</div>}
    </div>
  );
}
