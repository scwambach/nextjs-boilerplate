import Button, { type ButtonProps } from "@/components/modules/Button";
import BlockWrapper from "@/components/utility/BlockWrapper";
import { EditableScope } from "@/components/utility/Editable";
import type { BlockProps } from "@/utils/types";
import "./styles.scss";

export interface ButtonRowProps extends BlockProps {
  items: ButtonProps[];
}

export default function ButtonRow({ items, ...block }: ButtonRowProps) {
  return (
    <BlockWrapper {...block}>
      <div className="button-group button-row">
        {items.map((item, index) => (
          <EditableScope key={index} field={`items.${index}`}>
            <Button {...item} />
          </EditableScope>
        ))}
      </div>
    </BlockWrapper>
  );
}
