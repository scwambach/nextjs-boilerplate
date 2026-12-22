import type { ReactNode } from "react";
import { EditableText } from "@/components/utility/Editable";
import Heading from "@/components/utility/Heading";
import type { HeadingLevel } from "@/utils/types";
import "./styles.scss";

export interface SectionHeadingProps {
  heading?: string;
  headingLevel?: HeadingLevel;
  subheading?: ReactNode;
}

export default function SectionHeading({
  heading,
  headingLevel = 2,
  subheading,
}: SectionHeadingProps) {
  if (!heading && !subheading) return null;

  return (
    <div className="section-heading">
      {heading && (
        <Heading level={headingLevel}>
          <EditableText field="heading">{heading}</EditableText>
        </Heading>
      )}
      {subheading && (
        <div className="section-subheading">
          <EditableText field="subheading">{subheading}</EditableText>
        </div>
      )}
    </div>
  );
}
