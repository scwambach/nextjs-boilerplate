import Button, { type ButtonProps } from "@/components/modules/Button";
import BlockWrapper from "@/components/utility/BlockWrapper";
import type { BlockProps } from "@/utils/types";
import "./styles.scss";

export interface ButtonRowProps extends BlockProps {
  items: ButtonProps[];
}

export default function ButtonRow({ items, ...block }: ButtonRowProps) {
  return (
    <BlockWrapper {...block}>
      <div className="button-group button-row">
        {items.map((item) => (
          <Button key={item.label} {...item} />
        ))}
      </div>
    </BlockWrapper>
  );
}
