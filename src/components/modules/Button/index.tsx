import type { MouseEventHandler, ReactNode } from "react";
import LinkObject from "@/components/modules/LinkObject";
import { EditableText } from "@/components/utility/Editable";
import { classNames } from "@/utils/common";
import "./styles.scss";

export type ButtonVariant = "primary" | "secondary" | "tertiary";

export interface ButtonProps {
  label: string;
  /** Renders a link that looks like a button */
  href?: string;
  variant?: ButtonVariant;
  icon?: ReactNode;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  onClick?: MouseEventHandler<HTMLButtonElement>;
}

export default function Button({
  label,
  href,
  variant = "primary",
  icon,
  type = "button",
  disabled,
  onClick,
}: ButtonProps) {
  const className = classNames(
    "button",
    "button-object",
    variant !== "primary" && variant,
  );
  const content = (
    <>
      <EditableText field="label">{label}</EditableText>
      {icon && (
        <span className="button-icon" aria-hidden="true">
          {icon}
        </span>
      )}
    </>
  );

  if (href) {
    return (
      <LinkObject href={href} className={className}>
        {content}
      </LinkObject>
    );
  }

  return (
    <button
      type={type}
      className={className}
      disabled={disabled}
      onClick={onClick}
    >
      {content}
    </button>
  );
}
