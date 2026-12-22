import Map, { type MapProps } from "@/components/blocks/Map";
import LinkObject from "@/components/modules/LinkObject";
import BlockWrapper from "@/components/utility/BlockWrapper";
import {
  EditableMark,
  EditableScope,
  EditableText,
} from "@/components/utility/Editable";
import type { BlockProps } from "@/utils/types";
import { classNames } from "@/utils/common";
import { getAddressText, getPhoneLink, type AddressData } from "./logic";
import { getMapLink } from "@/components/modules/Event/logic";
import "./styles.scss";

export interface ContactBlockProps extends BlockProps {
  address?: AddressData;
  phone?: string;
  email?: string;
  hours?: { days: string; hours: string }[];
  map?: MapProps;
}

export default function ContactBlock({
  address,
  phone,
  email,
  hours,
  map,
  ...block
}: ContactBlockProps) {
  return (
    <BlockWrapper {...block}>
      <div
        className={classNames("contact-block", map && "contact-block-split")}
      >
        <dl className="contact-block-info">
          {address && (
            <>
              <dt>Address</dt>
              <dd>
                <LinkObject href={getMapLink(getAddressText(address))}>
                  <EditableMark field="address">
                    {getAddressText(address)}
                  </EditableMark>
                </LinkObject>
              </dd>
            </>
          )}
          {phone && (
            <>
              <dt>Phone</dt>
              <dd>
                <LinkObject href={getPhoneLink(phone)}>
                  <EditableText field="phone">{phone}</EditableText>
                </LinkObject>
              </dd>
            </>
          )}
          {email && (
            <>
              <dt>Email</dt>
              <dd>
                <LinkObject href={`mailto:${email}`}>
                  <EditableText field="email">{email}</EditableText>
                </LinkObject>
              </dd>
            </>
          )}
          {hours && hours.length > 0 && (
            <>
              <dt>Hours</dt>
              <dd>
                {hours.map((item, index) => (
                  <p key={index}>
                    <strong>
                      <EditableText field={`hours.${index}.days`}>
                        {item.days}
                      </EditableText>
                      :
                    </strong>{" "}
                    <EditableText field={`hours.${index}.hours`}>
                      {item.hours}
                    </EditableText>
                  </p>
                ))}
              </dd>
            </>
          )}
        </dl>
        {map && (
          <EditableScope field="map">
            <Map {...map} />
          </EditableScope>
        )}
      </div>
    </BlockWrapper>
  );
}
