"use client";

import type { FormEvent, ReactNode } from "react";
import Button from "@/components/modules/Button";
import BlockWrapper from "@/components/utility/BlockWrapper";
import { EditableScope } from "@/components/utility/Editable";
import type { BlockProps } from "@/utils/types";
import { handleSubmit } from "./logic";
import "./styles.scss";

export interface FormProps extends BlockProps {
  children: ReactNode;
  submitLabel?: string;
  onSubmit?: (e: FormEvent<HTMLFormElement>) => void;
}

export default function Form({
  children,
  submitLabel = "Submit",
  onSubmit,
  ...block
}: FormProps) {
  return (
    <BlockWrapper {...block}>
      <form className="form" onSubmit={handleSubmit(onSubmit)}>
        {children}
        <EditableScope field="" aliases={{ label: "submitLabel" }}>
          <Button type="submit" label={submitLabel} />
        </EditableScope>
      </form>
    </BlockWrapper>
  );
}
