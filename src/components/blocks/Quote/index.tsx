import type { ReactNode } from "react";
import { QuotesIcon } from "@phosphor-icons/react/ssr";
import Avatar from "@/components/modules/Avatar";
import BlockWrapper from "@/components/utility/BlockWrapper";
import type { ThemeColor } from "@/utils/types";
import "./styles.scss";

export interface QuoteProps {
  id?: string;
  className?: string;
  quote: ReactNode;
  person?: { name: string; title?: string; company?: string; src?: string };
  bgColor?: ThemeColor;
}

export default function Quote({
  quote,
  person,
  bgColor = "secondary",
  ...block
}: QuoteProps) {
  const role = [person?.title, person?.company].filter(Boolean).join(" @ ");

  return (
    <BlockWrapper {...block} bgColor={bgColor} container="narrow">
      <figure className="quote">
        <QuotesIcon size={40} weight="fill" aria-hidden="true" />
        <blockquote className="quote-text">{quote}</blockquote>
        {person && (
          <figcaption className="quote-person">
            <span aria-hidden="true">
              <Avatar name={person.name} src={person.src} size="large" />
            </span>
            <span>
              <strong>{person.name}</strong>
              {role && <span className="quote-role">{role}</span>}
            </span>
          </figcaption>
        )}
      </figure>
    </BlockWrapper>
  );
}
