import ImageObject from "@/components/modules/ImageObject";
import BlockWrapper from "@/components/utility/BlockWrapper";
import { EditableMark } from "@/components/utility/Editable";
import type { BlockProps, ImageData } from "@/utils/types";
import "./styles.scss";

export interface LogoRowProps extends BlockProps {
  items: ImageData[];
}

export default function LogoRow({ items, ...block }: LogoRowProps) {
  return (
    <BlockWrapper {...block}>
      <ul className="logo-row">
        {items.map((item, index) => (
          <li key={index}>
            <EditableMark field={`items.${index}`}>
              <ImageObject {...item} place="logoRow" />
            </EditableMark>
          </li>
        ))}
      </ul>
    </BlockWrapper>
  );
}
