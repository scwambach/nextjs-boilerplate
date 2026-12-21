import type { Metadata } from "next";
import {
  GithubLogoIcon,
  LinkedinLogoIcon,
  LightningIcon,
  UsersIcon,
} from "@phosphor-icons/react/ssr";
import {
  Alert,
  Banner,
  ButtonRow,
  Cards,
  Carousel,
  CompareTables,
  ContactBlock,
  Events,
  FormSelector,
  Gallery,
  LogoBanner,
  LogoRow,
  People,
  Quote,
  RichText,
  River,
  Stats,
  Tabs,
  Timeline,
  Videos,
} from "@/components/blocks";
import { ThemeToggle } from "@/components/global";
import lake from "@/images/nature.webp";
import photo from "@/images/photo.jpg";
import image2 from "@/images/placeholder2.webp";
import image3 from "@/images/placeholder3.webp";
import image5 from "@/images/placeholder5.webp";
import image6 from "@/images/placeholder6.webp";
import logo1 from "@/images/logoipsum-230.svg";
import logo2 from "@/images/logoipsum-231.svg";
import logo3 from "@/images/logoipsum-232.svg";
import logo4 from "@/images/logoipsum-300.svg";

export const metadata: Metadata = { title: "Blocks" };

const video =
  "https://stream.mux.com/BV3YZtogl89mg9VcNBhhnHm02Y34zI1nlMuMQfAbl3dM/highest.mp4";
const images = [lake, image2, image3, image5, image6, photo];

export default function BlocksPage() {
  return (
    <>
      <div className="container content">
        <ThemeToggle />
      </div>

      <Banner
        heading="Every block, in one place"
        headingLevel={1}
        subheading="The blocks from the main branch, rebuilt with this branch's colors and components."
        crumbs={{ items: [{ label: "Home", href: "/" }], current: "Blocks" }}
        tags={[{ label: "Banner", variant: "primary" }]}
        links={[
          { label: "See the cards", href: "#cards" },
          { label: "Get in touch", href: "#contact", variant: "secondary" },
        ]}
        foregroundImage={{ src: photo, alt: "Sample photo" }}
      />

      <Banner
        heading="Banner with a photo"
        subheading="White text on a darkened picture."
        backgroundImage={{ src: lake, alt: "" }}
        date="2026-08-19"
        authors={[{ name: "Jane Smith" }, { name: "Bob Johnson" }]}
      />

      <Banner
        heading="Banner in a box"
        message="Set contained to keep the color inside the page width."
        bgColor="tertiary"
        contained
        links={[{ label: "Learn more", href: "#cards", variant: "tertiary" }]}
      />

      <section className="block">
        <div className="container block-container">
          <Alert variant="info" title="Alert">
            This block was already here, so it only moved folders.
          </Alert>
        </div>
      </section>

      <ButtonRow
        heading="Button row"
        items={[
          { label: "Primary", href: "#cards" },
          { label: "Secondary", href: "#cards", variant: "secondary" },
          { label: "Tertiary", href: "#cards", variant: "tertiary" },
        ]}
      />

      <Cards
        id="cards"
        heading="Cards"
        subheading="Three to a page. The page number is saved in the address."
        paginated
        itemsPerPage={3}
        items={[
          {
            title: "Card with a photo",
            description: "The title links to a page.",
            image: { src: image2, alt: "" },
            tags: [
              { label: "News", variant: "primary" },
              { label: "Design", variant: "quaternary" },
            ],
            date: "2026-08-19",
            authors: [{ name: "Alice Williams" }],
            href: "/",
          },
          {
            title: "Card with an icon",
            description: "Any icon can go here.",
            icon: <LightningIcon size={48} weight="fill" />,
            links: [{ label: "Read more", href: "/" }],
          },
          {
            title: "Card with a photo and buttons",
            description: "Buttons line up along the bottom.",
            image: { src: image3, alt: "" },
            links: [
              { label: "Start", href: "/" },
              { label: "Learn", href: "/", variant: "secondary" },
            ],
          },
          { title: "Fourth card", description: "This one is on page two." },
          { title: "Fifth card", description: "So is this one." },
        ]}
      />

      <Carousel
        label="Carousel example"
        items={[
          { heading: "Carousel slide one", subheading: "Slides are banners." },
          {
            heading: "Carousel slide two",
            subheading: "Hovering holds the slide.",
            bgColor: "secondary",
          },
          {
            heading: "Carousel slide three",
            subheading: "Photos work too.",
            backgroundImage: { src: image5, alt: "" },
          },
        ]}
      />

      <CompareTables
        heading="Compare tables"
        items={[
          {
            eyebrow: "Starter",
            heading: "$0",
            subheading: "Free forever",
            items: ["One project", "Email support"],
            link: { label: "Choose Starter", href: "#contact" },
          },
          {
            eyebrow: "Team",
            heading: "$20",
            subheading: "Each month",
            items: ["Ten projects", "Chat support", "Shared library"],
            tag: "Most popular",
            highlight: true,
            variant: "secondary",
            link: {
              label: "Choose Team",
              href: "#contact",
              variant: "secondary",
            },
          },
          {
            eyebrow: "Studio",
            heading: "$50",
            subheading: "Each month",
            items: ["No project limit", "Phone support"],
            variant: "tertiary",
            link: {
              label: "Choose Studio",
              href: "#contact",
              variant: "tertiary",
            },
          },
        ]}
      />

      <Stats
        heading="Stats"
        bgColor="primary"
        items={[
          {
            title: "Visitors",
            value: 12500,
            icon: <UsersIcon size={32} />,
            tags: ["This month"],
          },
          {
            title: "Sales",
            value: 48200,
            format: "currency",
            variant: "secondary",
          },
          {
            title: "Happy customers",
            value: 98,
            format: "percentage",
            variant: "tertiary",
          },
          {
            title: "New messages",
            value: 140,
            maxValue: 99,
            subtitle: "Shown as 99+",
            variant: "quaternary",
          },
        ]}
      />

      <Events
        heading="Events"
        items={[
          {
            title: "Open studio night",
            date: "2026-09-12",
            startTime: "19:00",
            endTime: "21:30",
            doorsOpenTime: "18:30",
            location: {
              name: "Community Hall",
              address: "123 Main Street, City, State 12345",
            },
            poster: { src: image6, alt: "Poster for Open studio night" },
            links: [{ label: "Tickets", href: "#contact" }],
          },
          {
            title: "Workshop",
            date: "2027-01-08",
            startTime: "09:00",
            location: { name: "Online" },
          },
        ]}
      />

      <Quote
        quote="This made our site much easier to build."
        person={{
          name: "Charlie Brown",
          title: "Owner",
          company: "Example Co",
        }}
      />

      <Gallery
        heading="Gallery"
        subheading="Click a picture, then use the arrow keys."
        columns={3}
        items={images.map((src, index) => ({
          src,
          alt: `Sample picture ${index + 1}`,
        }))}
      />

      <LogoBanner
        backgroundImage={{ src: lake, alt: "" }}
        logo={{ src: logo1, alt: "Logoipsum" }}
      />

      <LogoRow
        heading="Logo row"
        items={[logo1, logo2, logo3, logo4].map((src, index) => ({
          src,
          alt: `Sample logo ${index + 1}`,
        }))}
      />

      <People
        heading="People"
        items={[
          {
            name: "Jane Smith",
            title: "Designer",
            company: "Example Co",
            image: { src: photo, alt: "Sample portrait of Jane Smith" },
            socials: [
              {
                label: "Jane Smith on GitHub",
                href: "https://github.com",
                icon: <GithubLogoIcon size={24} weight="fill" />,
              },
              {
                label: "Jane Smith on LinkedIn",
                href: "https://www.linkedin.com",
                icon: <LinkedinLogoIcon size={24} weight="fill" />,
              },
            ],
          },
          { name: "Bob Johnson", title: "Developer" },
          { name: "Alice Williams", title: "Writer" },
        ]}
      />

      <RichText
        heading="Rich text"
        bgColor="quaternary"
        columns={[
          <p key="one">
            Each column takes <strong>any content</strong>, like bold text.
          </p>,
          <ul key="two">
            <li>Lists</li>
            <li>Links</li>
            <li>Headings</li>
          </ul>,
        ]}
      />

      <River
        heading="River"
        items={[
          {
            title: "Picture on the left",
            description: "Rows switch sides as you scroll.",
            image: { src: image3, alt: "Sample picture" },
            links: [{ label: "Learn more", href: "#cards" }],
          },
          {
            title: "Video on the right",
            description: "A row can hold a video in place of a picture.",
            image: { src: photo, alt: "" },
            videoUrl: video,
          },
        ]}
      />

      <Tabs
        heading="Tabs"
        items={[
          {
            label: "Design",
            content: <p>Colors come from globals.css.</p>,
          },
          {
            label: "Access",
            content: <p>Arrow keys move between tabs.</p>,
          },
          { label: "More", content: <p>Any content can go in a tab.</p> },
        ]}
      />

      <Timeline
        heading="Timeline"
        items={[
          {
            title: "The first version",
            date: "2024-05-01",
            description: "The project begins.",
          },
          {
            title: "A new look",
            date: "2025-10-15",
            description: "Fresh colors and components.",
            image: { src: image2, alt: "Sample picture" },
          },
          { title: "The blocks return", date: "2026-12-21" },
        ]}
      />

      <Videos
        heading="Videos"
        items={[
          {
            url: video,
            title: "Video file",
            copy: "Plays in the browser's own player.",
            poster: { src: photo, alt: "" },
          },
          {
            url: video,
            title: "Second video",
            poster: { src: image5, alt: "" },
          },
        ]}
        button={{ label: "Back to top", href: "#" }}
      />

      <ContactBlock
        id="contact"
        heading="Contact"
        address={{
          street: "123 Main Street",
          city: "City",
          state: "State",
          zip: "12345",
        }}
        phone="555-555-0100"
        email="email@example.com"
        hours={[
          { days: "Monday to Friday", hours: "9 AM - 5 PM" },
          { days: "Saturday", hours: "10 AM - 2 PM" },
        ]}
        map={{ lat: 40.7484, lng: -73.9857, label: "the sample location" }}
      />

      <FormSelector
        formName="ContactForm"
        heading="Form"
        container="narrow"
        submitLabel="Send"
      />
    </>
  );
}
