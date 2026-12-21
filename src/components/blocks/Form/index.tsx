"use client";

import type { FormEvent, ReactNode } from "react";
import Button from "@/components/modules/Button";
import BlockWrapper from "@/components/utility/BlockWrapper";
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
        <Button type="submit" label={submitLabel} />
      </form>
    </BlockWrapper>
  );
}
