import Map, { type MapProps } from "@/components/blocks/Map";
import LinkObject from "@/components/modules/LinkObject";
import BlockWrapper from "@/components/utility/BlockWrapper";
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
      <div className={classNames("contact-block", map && "contact-block-split")}>
        <dl className="contact-block-info">
          {address && (
            <>
              <dt>Address</dt>
              <dd>
                <LinkObject href={getMapLink(getAddressText(address))}>
                  {getAddressText(address)}
                </LinkObject>
              </dd>
            </>
          )}
          {phone && (
            <>
              <dt>Phone</dt>
              <dd>
                <LinkObject href={getPhoneLink(phone)}>{phone}</LinkObject>
              </dd>
            </>
          )}
          {email && (
            <>
              <dt>Email</dt>
              <dd>
                <LinkObject href={`mailto:${email}`}>{email}</LinkObject>
              </dd>
            </>
          )}
          {hours && hours.length > 0 && (
            <>
              <dt>Hours</dt>
              <dd>
                {hours.map((item) => (
                  <p key={item.days}>
                    <strong>{item.days}:</strong> {item.hours}
                  </p>
                ))}
              </dd>
            </>
          )}
        </dl>
        {map && <Map {...map} />}
      </div>
    </BlockWrapper>
  );
}
