import { CheckIcon } from "@phosphor-icons/react/ssr";
import Badge from "@/components/modules/Badge";
import Button, { type ButtonProps } from "@/components/modules/Button";
import { EditableScope, EditableText } from "@/components/utility/Editable";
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
      {tag && (
        <Badge variant={variant}>
          <EditableText field="tag">{tag}</EditableText>
        </Badge>
      )}
      {eyebrow && (
        <p className="compare-table-eyebrow">
          <EditableText field="eyebrow">{eyebrow}</EditableText>
        </p>
      )}
      <Heading level={headingLevel} className="compare-table-heading">
        <EditableText field="heading">{heading}</EditableText>
      </Heading>
      {subheading && (
        <p>
          <EditableText field="subheading">{subheading}</EditableText>
        </p>
      )}
      <ul className="compare-table-items">
        {items.map((item, index) => (
          <li key={index}>
            <CheckIcon size={16} weight="bold" aria-hidden="true" />
            <EditableText field={`items.${index}`}>{item}</EditableText>
          </li>
        ))}
      </ul>
      {link && (
        <div className="compare-table-link">
          <EditableScope field="link">
            <Button {...link} />
          </EditableScope>
        </div>
      )}
    </article>
  );
}
