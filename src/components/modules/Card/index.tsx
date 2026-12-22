import type { ReactNode } from "react";
import Authors, { type AuthorData } from "@/components/modules/Authors";
import Badge, { type BadgeVariant } from "@/components/modules/Badge";
import Button, { type ButtonProps } from "@/components/modules/Button";
import ImageObject from "@/components/modules/ImageObject";
import LinkObject from "@/components/modules/LinkObject";
import {
  EditableMark,
  EditableScope,
  EditableText,
} from "@/components/utility/Editable";
import Heading from "@/components/utility/Heading";
import type { HeadingLevel, ImageData, PictureLayout } from "@/utils/types";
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
  /** Where the card sits, so its picture is the right size */
  layout?: PictureLayout;
  icon?: ReactNode;
  tags?: TagData[];
  date?: string;
  authors?: AuthorData[];
  /** Links the title to a page */
  href?: string;
  links?: ButtonProps[];
  /** Where this is saved, when it comes from a list like the blog posts */
  editPath?: string;
}

export default function Card({
  title,
  headingLevel = 3,
  description,
  image,
  layout = { columns: 3 },
  icon,
  tags,
  date,
  authors,
  href,
  links,
}: CardProps) {
  const titleText = <EditableText field="title">{title}</EditableText>;

  return (
    <article className="card">
      {image && (
        <div className="card-image">
          <EditableMark field="image">
            <ImageObject {...image} cover layout={layout} shape={16 / 9} />
          </EditableMark>
        </div>
      )}
      <div className="card-body">
        {tags && tags.length > 0 && (
          <div className="card-tags">
            {tags.map((tag, index) => (
              <Badge key={index} variant={tag.variant}>
                <EditableText field={`tags.${index}.label`}>
                  {tag.label}
                </EditableText>
              </Badge>
            ))}
          </div>
        )}
        {icon && (
          <div className="card-icon" aria-hidden="true">
            <EditableMark field="icon">{icon}</EditableMark>
          </div>
        )}
        {date && (
          <time dateTime={date} className="card-date">
            <EditableMark field="date">{formatDate(date)}</EditableMark>
          </time>
        )}
        <Heading level={headingLevel} className="card-title">
          {href ? <LinkObject href={href}>{titleText}</LinkObject> : titleText}
        </Heading>
        {description && (
          <div className="card-description">
            <EditableText field="description">{description}</EditableText>
          </div>
        )}
        {authors && (
          <EditableMark field="authors">
            <Authors authors={authors} />
          </EditableMark>
        )}
        {links && links.length > 0 && (
          <div className="button-group card-links">
            {links.map((link, index) => (
              <EditableScope key={index} field={`links.${index}`}>
                <Button {...link} />
              </EditableScope>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
