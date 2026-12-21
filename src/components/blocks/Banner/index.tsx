import type { ReactNode } from "react";
import Authors, { type AuthorData } from "@/components/modules/Authors";
import Badge from "@/components/modules/Badge";
import Breadcrumbs, {
  type BreadcrumbsProps,
} from "@/components/modules/Breadcrumbs";
import Button, { type ButtonProps } from "@/components/modules/Button";
import type { TagData } from "@/components/modules/Card";
import ImageObject from "@/components/modules/ImageObject";
import VideoBackground from "@/components/modules/VideoBackground";
import Heading from "@/components/utility/Heading";
import type { HeadingLevel, ImageData, ThemeColor } from "@/utils/types";
import { classNames, formatDate } from "@/utils/common";
import "@/styles/surfaces.scss";
import "./styles.scss";

export interface BannerProps {
  id?: string;
  className?: string;
  heading: string;
  headingLevel?: HeadingLevel;
  subheading?: ReactNode;
  message?: ReactNode;
  bgColor?: ThemeColor;
  backgroundImage?: ImageData;
  /** Video file that plays silently behind the content */
  backgroundVideo?: string;
  foregroundImage?: ImageData;
  /** Puts the content in a box instead of filling the page width */
  contained?: boolean;
  crumbs?: BreadcrumbsProps;
  tags?: TagData[];
  date?: string;
  authors?: AuthorData[];
  links?: ButtonProps[];
}

export default function Banner({
  id,
  className,
  heading,
  headingLevel = 2,
  subheading,
  message,
  bgColor = "primary",
  backgroundImage,
  backgroundVideo,
  foregroundImage,
  contained = false,
  crumbs,
  tags,
  date,
  authors,
  links,
}: BannerProps) {
  const hasMedia = Boolean(backgroundImage || backgroundVideo);
  const surface = hasMedia ? "banner-media" : `block-${bgColor}`;

  const background = (
    <>
      {backgroundVideo ? (
        <VideoBackground url={backgroundVideo} poster={backgroundImage} />
      ) : (
        backgroundImage && <ImageObject {...backgroundImage} cover />
      )}
    </>
  );

  return (
    <section
      id={id}
      className={classNames(
        "banner",
        contained ? "banner-contained" : surface,
        className,
      )}
    >
      {!contained && background}
      <div className="container banner-container">
        <div
          className={classNames(
            "banner-inner",
            contained && surface,
            foregroundImage && "banner-split",
          )}
        >
          {contained && background}
          <div className="banner-content">
            {crumbs && <Breadcrumbs {...crumbs} />}
            {tags && tags.length > 0 && (
              <div className="banner-tags">
                {tags.map((tag) => (
                  <Badge key={tag.label} variant={tag.variant}>
                    {tag.label}
                  </Badge>
                ))}
              </div>
            )}
            {date && <time dateTime={date}>{formatDate(date)}</time>}
            <Heading level={headingLevel} className="banner-heading">
              {heading}
            </Heading>
            {subheading && (
              <div className="banner-subheading">{subheading}</div>
            )}
            {message && <div className="banner-message">{message}</div>}
            {authors && <Authors authors={authors} />}
            {links && links.length > 0 && (
              <div className="button-group">
                {links.map((link) => (
                  <Button key={link.label} {...link} />
                ))}
              </div>
            )}
          </div>
          {foregroundImage && (
            <div className="banner-foreground">
              <ImageObject
                {...foregroundImage}
                sizes="(min-width: 768px) 50vw, 100vw"
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
