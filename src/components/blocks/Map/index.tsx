import LinkObject from "@/components/modules/LinkObject";
import { EditableText } from "@/components/utility/Editable";
import { getDirectionsUrl, getMapUrl } from "./logic";
import "./styles.scss";

export interface MapProps {
  id?: string;
  lat: number;
  lng: number;
  /** Name of the place, used for screen readers */
  label: string;
}

export default function Map({ id, lat, lng, label }: MapProps) {
  return (
    <div id={id} className="map">
      <iframe
        src={getMapUrl(lat, lng)}
        title={`Map of ${label}`}
        className="map-frame"
        loading="lazy"
      />
      <LinkObject href={getDirectionsUrl(lat, lng)}>
        Get directions to <EditableText field="label">{label}</EditableText>
      </LinkObject>
    </div>
  );
}
