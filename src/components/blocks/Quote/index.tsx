import type { ReactNode } from "react";
import { QuotesIcon } from "@phosphor-icons/react/ssr";
import Avatar from "@/components/modules/Avatar";
import BlockWrapper from "@/components/utility/BlockWrapper";
import { EditableMark, EditableText } from "@/components/utility/Editable";
import type { ThemeColor } from "@/utils/types";
import "./styles.scss";

export interface QuoteProps {
  id?: string;
  className?: string;
  quote: ReactNode;
  person?: {
    name: string;
    title?: string;
    company?: string;
    src?: string;
    /** Which part of the photo to keep in view */
    position?: string;
  };
  bgColor?: ThemeColor;
}

export default function Quote({
  quote,
  person,
  bgColor = "secondary",
  ...block
}: QuoteProps) {
  return (
    <BlockWrapper {...block} bgColor={bgColor} container="narrow">
      <figure className="quote">
        <QuotesIcon size={40} weight="fill" aria-hidden="true" />
        <blockquote className="quote-text">
          <EditableText field="quote">{quote}</EditableText>
        </blockquote>
        {person && (
          <figcaption className="quote-person">
            <span aria-hidden="true">
              <EditableMark field="person.photo">
                <Avatar
                  name={person.name}
                  src={person.src}
                  position={person.position}
                  size="large"
                />
              </EditableMark>
            </span>
            <span>
              <strong>
                <EditableText field="person.name">{person.name}</EditableText>
              </strong>
              {(person.title || person.company) && (
                <span className="quote-role">
                  {person.title && (
                    <EditableText field="person.title">
                      {person.title}
                    </EditableText>
                  )}
                  {person.title && person.company && " @ "}
                  {person.company && (
                    <EditableText field="person.company">
                      {person.company}
                    </EditableText>
                  )}
                </span>
              )}
            </span>
          </figcaption>
        )}
      </figure>
    </BlockWrapper>
  );
}
