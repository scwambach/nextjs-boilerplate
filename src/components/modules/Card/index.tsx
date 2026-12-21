import type { ReactNode } from "react";
import Authors, { type AuthorData } from "@/components/modules/Authors";
import Badge, { type BadgeVariant } from "@/components/modules/Badge";
import Button, { type ButtonProps } from "@/components/modules/Button";
import ImageObject from "@/components/modules/ImageObject";
import LinkObject from "@/components/modules/LinkObject";
import Heading from "@/components/utility/Heading";
import type { HeadingLevel, ImageData } from "@/utils/types";
import { formatDate } from "@/utils/common";
import "./styles.scss";

export interface TagData {
  label: string;
  variant?: BadgeVariant;
}

export interface CardProps {
  title: string;
  headingLevel?: HeadingLevel;
  description?: ReactNode;
  image?: ImageData;
  icon?: ReactNode;
  tags?: TagData[];
  date?: string;
  authors?: AuthorData[];
  /** Links the title to a page */
  href?: string;
  links?: ButtonProps[];
}

export default function Card({
  title,
  headingLevel = 3,
  description,
  image,
  icon,
  tags,
  date,
  authors,
  href,
  links,
}: CardProps) {

  return (
    <article className="card">
      {image && (
        <div className="card-image">
          <ImageObject
            {...image}
            cover
            sizes="(min-width: 960px) 33vw, (min-width: 640px) 50vw, 100vw"
          />
        </div>
      )}
      <div className="card-body">
        {tags && tags.length > 0 && (
          <div className="card-tags">
            {tags.map((tag) => (
              <Badge key={tag.label} variant={tag.variant}>
                {tag.label}
              </Badge>
            ))}
          </div>
        )}
        {icon && (
          <div className="card-icon" aria-hidden="true">
            {icon}
          </div>
        )}
        {date && (
          <time dateTime={date} className="card-date">
            {formatDate(date)}
          </time>
        )}
        <Heading level={headingLevel} className="card-title">
          {href ? <LinkObject href={href}>{title}</LinkObject> : title}
        </Heading>
        {description && <div className="card-description">{description}</div>}
        {authors && <Authors authors={authors} />}
        {links && links.length > 0 && (
          <div className="button-group card-links">
            {links.map((link) => (
              <Button key={link.label} {...link} />
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
