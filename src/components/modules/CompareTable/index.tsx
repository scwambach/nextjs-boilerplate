import { CheckIcon } from "@phosphor-icons/react/ssr";
import Badge from "@/components/modules/Badge";
import Button, { type ButtonProps } from "@/components/modules/Button";
import Heading from "@/components/utility/Heading";
import type { HeadingLevel, ThemeColor } from "@/utils/types";
import { classNames } from "@/utils/common";
import "./styles.scss";

export interface CompareTableProps {
  heading: string;
  headingLevel?: HeadingLevel;
  eyebrow?: string;
  subheading?: string;
  items: string[];
  link?: ButtonProps;
  highlight?: boolean;
  tag?: string;
  variant?: ThemeColor;
}

export default function CompareTable({
  heading,
  headingLevel = 3,
  eyebrow,
  subheading,
  items,
  link,
  highlight = false,
  tag,
  variant = "primary",
}: CompareTableProps) {

  return (
    <article
      className={classNames(
        "compare-table",
        `compare-table-${variant}`,
        highlight && "compare-table-highlight",
      )}
    >
      {tag && <Badge variant={variant}>{tag}</Badge>}
      {eyebrow && <p className="compare-table-eyebrow">{eyebrow}</p>}
      <Heading level={headingLevel} className="compare-table-heading">{heading}</Heading>
      {subheading && <p>{subheading}</p>}
      <ul className="compare-table-items">
        {items.map((item) => (
          <li key={item}>
            <CheckIcon size={16} weight="bold" aria-hidden="true" />
            {item}
          </li>
        ))}
      </ul>
      {link && (
        <div className="compare-table-link">
          <Button {...link} />
        </div>
      )}
    </article>
  );
}
