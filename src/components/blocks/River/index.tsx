import type { ReactNode } from "react";
import Button, { type ButtonProps } from "@/components/modules/Button";
import ImageObject from "@/components/modules/ImageObject";
import VideoBlock from "@/components/modules/VideoBlock";
import BlockWrapper from "@/components/utility/BlockWrapper";
import {
  EditableMark,
  EditableScope,
  EditableText,
} from "@/components/utility/Editable";
import Heading from "@/components/utility/Heading";
import type { BlockProps, ImageData } from "@/utils/types";
import { classNames, getChildHeadingLevel } from "@/utils/common";
import "./styles.scss";

export interface RiverItem {
  title: string;
  description: ReactNode;
  image?: ImageData;
  /** Shown instead of the image, which becomes the video's poster */
  videoUrl?: string;
  links?: ButtonProps[];
}

export interface RiverProps extends BlockProps {
  items: RiverItem[];
  /** Starts with the picture on the right */
  reverse?: boolean;
}

export default function River({
  items,
  reverse = false,
  headingLevel = 2,
  ...block
}: RiverProps) {
  return (
    <BlockWrapper {...block} headingLevel={headingLevel}>
      {items.map((item, index) => (
        <EditableScope key={index} field={`items.${index}`}>
          <div
            className={classNames(
              "river-row",
              (index % 2 === 1) !== reverse && "river-row-reverse",
            )}
          >
            {item.videoUrl ? (
              <VideoBlock
                url={item.videoUrl}
                title={item.title}
                hideTitle
                poster={item.image}
                videoField="videoUrl"
              />
            ) : (
              item.image && (
                <div className="river-image">
                  <EditableMark field="image">
                    <ImageObject
                      {...item.image}
                      cover
                      layout={{
                        container: block.container,
                        columns: 2,
                        columnsFrom: 768,
                      }}
                      shape={16 / 9}
                    />
                  </EditableMark>
                </div>
              )
            )}
            <div className="river-copy">
              <Heading
                level={
                  block.heading
                    ? getChildHeadingLevel(headingLevel)
                    : headingLevel
                }
                className="river-title"
              >
                <EditableText field="title">{item.title}</EditableText>
              </Heading>
              <div className="river-description">{item.description}</div>
              {item.links && item.links.length > 0 && (
                <div className="button-group">
                  {item.links.map((link, linkIndex) => (
                    <EditableScope key={linkIndex} field={`links.${linkIndex}`}>
                      <Button {...link} />
                    </EditableScope>
                  ))}
                </div>
              )}
            </div>
          </div>
        </EditableScope>
      ))}
    </BlockWrapper>
  );
}
