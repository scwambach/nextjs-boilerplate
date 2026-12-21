import Button, { type ButtonProps } from "@/components/modules/Button";
import VideoBlock, {
  type VideoBlockProps,
} from "@/components/modules/VideoBlock";
import BlockWrapper from "@/components/utility/BlockWrapper";
import Grid from "@/components/utility/Grid";
import type { BlockProps, ColumnCount } from "@/utils/types";
import { getChildHeadingLevel } from "@/utils/common";
import "./styles.scss";

export interface VideosProps extends BlockProps {
  items: VideoBlockProps[];
  columns?: ColumnCount;
  button?: ButtonProps;
}

export default function Videos({
  items,
  columns = 2,
  button,
  headingLevel = 2,
  ...block
}: VideosProps) {
  return (
    <BlockWrapper {...block} headingLevel={headingLevel}>
      <Grid columns={columns}>
        {items.map((item, index) => (
          <VideoBlock
            key={`${item.url}-${index}`}
            headingLevel={
              block.heading ? getChildHeadingLevel(headingLevel) : headingLevel
            }
            {...item}
          />
        ))}
      </Grid>
      {button && (
        <div className="videos-button">
          <Button {...button} />
        </div>
      )}
    </BlockWrapper>
  );
}
