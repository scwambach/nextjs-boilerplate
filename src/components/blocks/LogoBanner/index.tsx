import ImageObject from "@/components/modules/ImageObject";
import { EditableMark } from "@/components/utility/Editable";
import type { ImageData } from "@/utils/types";
import { classNames } from "@/utils/common";
import "./styles.scss";

export interface LogoBannerProps {
  id?: string;
  className?: string;
  backgroundImage: ImageData;
  logo: ImageData;
}

export default function LogoBanner({
  id,
  className,
  backgroundImage,
  logo,
}: LogoBannerProps) {
  return (
    <section id={id} className={classNames("logo-banner", className)}>
      <EditableMark field="backgroundImage">
        <ImageObject {...backgroundImage} cover place="background" />
      </EditableMark>
      <div className="logo-banner-logo">
        <EditableMark field="logo">
          <ImageObject {...logo} place="logoBanner" />
        </EditableMark>
      </div>
    </section>
  );
}
