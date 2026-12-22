import * as Forms from "@/forms";
import type { FormProps } from "@/components/blocks/Form";

export interface FormSelectorProps extends Omit<FormProps, "children"> {
  /** Name of a form exported from src/forms */
  formName: keyof typeof Forms;
}

export default function FormSelector({
  formName,
  ...props
}: FormSelectorProps) {
  const SelectedForm = Forms[formName];

  // Names can come from outside the code, so an unknown one shows nothing
  return SelectedForm ? <SelectedForm {...props} /> : null;
}
