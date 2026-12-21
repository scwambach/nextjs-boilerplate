import ImageObject from "@/components/modules/ImageObject";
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
      <ImageObject {...backgroundImage} cover />
      <div className="logo-banner-logo">
        <ImageObject {...logo} sizes="320px" />
      </div>
    </section>
  );
}
