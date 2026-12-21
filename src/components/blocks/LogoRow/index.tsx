import ImageObject from "@/components/modules/ImageObject";
import BlockWrapper from "@/components/utility/BlockWrapper";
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
            <ImageObject {...item} sizes="240px" />
          </li>
        ))}
      </ul>
    </BlockWrapper>
  );
}
