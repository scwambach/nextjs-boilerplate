import type { ReactNode } from "react";
import ImageObject from "@/components/modules/ImageObject";
import LinkObject from "@/components/modules/LinkObject";
import Heading from "@/components/utility/Heading";
import type { HeadingLevel, ImageData, LinkData } from "@/utils/types";
import { getInitials, getColorFromName } from "@/components/modules/Avatar/logic";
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
  socials?: SocialData[];
}

export default function Person({
  name,
  headingLevel = 3,
  title,
  company,
  image,
  socials,
}: PersonProps) {
  const role = [title, company].filter(Boolean).join(" @ ");

  return (
    <article className="person">
      <div
        className="person-image"
        style={image ? undefined : { backgroundColor: getColorFromName(name) }}
      >
        {image ? (
          <ImageObject {...image} cover sizes="(min-width: 640px) 33vw, 100vw" />
        ) : (
          <span aria-hidden="true">{getInitials(name)}</span>
        )}
      </div>
      <div className="person-body">
        <Heading level={headingLevel} className="person-name">{name}</Heading>
        {role && <p>{role}</p>}
        {socials && socials.length > 0 && (
          <ul className="unstyled person-socials">
            {socials.map((social) => (
              <li key={social.href}>
                <LinkObject href={social.href} ariaLabel={social.label}>
                  {social.icon}
                </LinkObject>
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}
