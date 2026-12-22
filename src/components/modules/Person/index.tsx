import type { ReactNode } from "react";
import ImageObject from "@/components/modules/ImageObject";
import LinkObject from "@/components/modules/LinkObject";
import { EditableMark, EditableText } from "@/components/utility/Editable";
import Heading from "@/components/utility/Heading";
import type {
  HeadingLevel,
  ImageData,
  LinkData,
  PictureLayout,
} from "@/utils/types";
import {
  getInitials,
  getColorFromName,
} from "@/components/modules/Avatar/logic";
import "./styles.scss";

export interface SocialData extends LinkData {
  icon: ReactNode;
}

export interface PersonProps {
  name: string;
  headingLevel?: HeadingLevel;
  title?: string;
  company?: string;
  /** Initials are shown without an image */
  image?: ImageData;
  /** Where the person sits, so their picture is the right size */
  layout?: PictureLayout;
  socials?: SocialData[];
  /** Where this is saved, when it comes from the people list */
  editPath?: string;
}

export default function Person({
  name,
  headingLevel = 3,
  title,
  company,
  image,
  layout = { columns: 3 },
  socials,
}: PersonProps) {
  return (
    <article className="person">
      <div
        className="person-image"
        style={image ? undefined : { backgroundColor: getColorFromName(name) }}
      >
        {image ? (
          <EditableMark field="image">
            <ImageObject {...image} cover layout={layout} place="person" />
          </EditableMark>
        ) : (
          <span aria-hidden="true">{getInitials(name)}</span>
        )}
      </div>
      <div className="person-body">
        <Heading level={headingLevel} className="person-name">
          <EditableText field="name">{name}</EditableText>
        </Heading>
        {(title || company) && (
          <p>
            {title && <EditableText field="title">{title}</EditableText>}
            {title && company && " @ "}
            {company && <EditableText field="company">{company}</EditableText>}
          </p>
        )}
        {socials && socials.length > 0 && (
          <ul className="unstyled person-socials">
            {socials.map((social, index) => (
              <li key={index}>
                <LinkObject href={social.href} ariaLabel={social.label}>
                  <EditableMark field={`socials.${index}`}>
                    {social.icon}
                  </EditableMark>
                </LinkObject>
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}
