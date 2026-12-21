import {
  CalendarIcon,
  CameraIcon,
  ChatCircleIcon,
  CheckIcon,
  EnvelopeIcon,
  FacebookLogoIcon,
  GithubLogoIcon,
  GlobeIcon,
  HeartIcon,
  InstagramLogoIcon,
  LightningIcon,
  LinkedinLogoIcon,
  MapPinIcon,
  MusicNoteIcon,
  PaletteIcon,
  PhoneIcon,
  RocketIcon,
  StarIcon,
  UsersIcon,
  YoutubeLogoIcon,
} from "@phosphor-icons/react/ssr";
import type { IconName } from "@/content/icons";

const ICONS = {
  calendar: CalendarIcon,
  camera: CameraIcon,
  chat: ChatCircleIcon,
  check: CheckIcon,
  envelope: EnvelopeIcon,
  facebook: FacebookLogoIcon,
  github: GithubLogoIcon,
  globe: GlobeIcon,
  heart: HeartIcon,
  instagram: InstagramLogoIcon,
  lightning: LightningIcon,
  linkedin: LinkedinLogoIcon,
  mapPin: MapPinIcon,
  music: MusicNoteIcon,
  palette: PaletteIcon,
  phone: PhoneIcon,
  rocket: RocketIcon,
  star: StarIcon,
  users: UsersIcon,
  youtube: YoutubeLogoIcon,
} satisfies Record<IconName, unknown>;

export interface IconProps {
  name: IconName;
  size?: number;
}

/** An icon picked by name, so it can be saved with the content */
export default function Icon({ name, size = 24 }: IconProps) {
  const IconComponent = ICONS[name];
  return <IconComponent size={size} weight="fill" aria-hidden="true" />;
}
