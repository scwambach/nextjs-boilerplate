import type { ReactNode } from "react";
import type { BlockProps } from "@/utils/types";
import { classNames } from "@/utils/common";
import SectionHeading from "@/components/modules/SectionHeading";
import "@/styles/surfaces.scss";
import "./styles.scss";

export interface BlockWrapperProps extends BlockProps {
  children: ReactNode;
}

export default function BlockWrapper({
  id,
  className,
  bgColor,
  container = "normal",
  heading,
  headingLevel,
  subheading,
  children,
}: BlockWrapperProps) {
  return (
    <section
      id={id}
      className={classNames("block", bgColor && `block-${bgColor}`, className)}
    >
      <div className={`container block-container block-container-${container}`}>
        <SectionHeading
          heading={heading}
          headingLevel={headingLevel}
          subheading={subheading}
        />
        {children}
      </div>
    </section>
  );
}
