import { SITE_IMAGES } from "./images";
import type { BlockType } from "./schema";
import type { BlockData, Data, SiteContent } from "./types";

/** What the site shows until something is published in Edit mode */

const block = (id: string, type: BlockType, props: Data): BlockData => ({
  id,
  type,
  props,
});

const image = (name: string, alt = "") => {
  const found = SITE_IMAGES.find((item) => item.src === `/images/${name}`);
  return { src: "", ...found, alt };
};

const VIDEO =
  "https://stream.mux.com/BV3YZtogl89mg9VcNBhhnHm02Y34zI1nlMuMQfAbl3dM/highest.mp4";

const blocksPage: BlockData[] = [
  block("banner", "Banner", {
    heading: "Every block, in one place",
    subheading:
      "The blocks from the main branch, rebuilt with this branch's colors and components.",
    crumbs: { items: [{ label: "Home", href: "/" }], current: "Blocks" },
    tags: [{ label: "Banner", variant: "primary" }],
    links: [
      { label: "See the cards", href: "#cards" },
      { label: "Get in touch", href: "#contact", variant: "secondary" },
    ],
    foregroundImage: image("photo.jpg", "Sample photo"),
  }),
  block("photo-banner", "Banner", {
    heading: "Banner with a photo",
    subheading: "White text on a darkened picture.",
    backgroundImage: image("nature.webp"),
    date: "2026-08-19",
    authors: [{ name: "Jane Smith" }, { name: "Bob Johnson" }],
  }),
  block("box-banner", "Banner", {
    heading: "Banner in a box",
    message: "The box keeps the color inside the page width.",
    bgColor: "tertiary",
    contained: true,
    links: [{ label: "Learn more", href: "#cards", variant: "tertiary" }],
  }),
  block("alert", "Alert", {
    variant: "info",
    title: "Alert",
    message: "Use this for something people should notice.",
  }),
  block("buttons", "ButtonRow", {
    heading: "Button row",
    items: [
      { label: "Primary", href: "#cards" },
      { label: "Secondary", href: "#cards", variant: "secondary" },
      { label: "Tertiary", href: "#cards", variant: "tertiary" },
    ],
  }),
  block("cards", "Cards", {
    id: "cards",
    heading: "Cards",
    subheading: "Three to a page. The page number is saved in the address.",
    columns: 3,
    paginated: true,
    itemsPerPage: 3,
    items: [
      {
        title: "Card with a photo",
        description: "The title links to a page.",
        image: image("placeholder2.webp"),
        tags: [
          { label: "News", variant: "primary" },
          { label: "Design", variant: "quaternary" },
        ],
        date: "2026-08-19",
        href: "/blog",
      },
      {
        title: "Card with an icon",
        description: "Any icon can go here.",
        icon: "lightning",
        links: [{ label: "Read more", href: "/blog" }],
      },
      {
        title: "Card with a photo and buttons",
        description: "Buttons line up along the bottom.",
        image: image("placeholder3.webp"),
        links: [
          { label: "Start", href: "/" },
          { label: "Learn", href: "/blog", variant: "secondary" },
        ],
      },
      { title: "Fourth card", description: "This one is on page two." },
      { title: "Fifth card", description: "So is this one." },
    ],
  }),
  block("carousel", "Carousel", {
    label: "Carousel example",
    items: [
      { heading: "Carousel slide one", subheading: "Slides are banners." },
      {
        heading: "Carousel slide two",
        subheading: "Hovering holds the slide.",
        bgColor: "secondary",
      },
      {
        heading: "Carousel slide three",
        subheading: "Photos work too.",
        backgroundImage: image("placeholder5.webp"),
      },
    ],
  }),
  block("compare", "CompareTables", {
    heading: "Compare tables",
    items: [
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
        link: { label: "Choose Team", href: "#contact", variant: "secondary" },
      },
      {
        eyebrow: "Studio",
        heading: "$50",
        subheading: "Each month",
        items: ["No project limit", "Phone support"],
        variant: "tertiary",
        link: { label: "Choose Studio", href: "#contact", variant: "tertiary" },
      },
    ],
  }),
  block("stats", "Stats", {
    heading: "Stats",
    bgColor: "primary",
    items: [
      {
        title: "Visitors",
        value: 12500,
        icon: "users",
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
    ],
  }),
  block("events", "Events", { heading: "Events", source: "events" }),
  block("quote", "Quote", {
    quote: "This made our site much easier to build.",
    person: { name: "Charlie Brown", title: "Owner", company: "Example Co" },
    bgColor: "secondary",
  }),
  block("gallery", "Gallery", {
    heading: "Gallery",
    subheading: "Click a picture, then use the arrow keys.",
    columns: 3,
    items: [
      "nature.webp",
      "placeholder2.webp",
      "placeholder3.webp",
      "placeholder5.webp",
      "placeholder6.webp",
      "photo.jpg",
    ].map((name, index) => image(name, `Sample picture ${index + 1}`)),
  }),
  block("logo-banner", "LogoBanner", {
    backgroundImage: image("nature.webp"),
    logo: image("logoipsum-230.svg", "Logoipsum"),
  }),
  block("logos", "LogoRow", {
    heading: "Logo row",
    items: [230, 231, 232, 300].map((number, index) =>
      image(`logoipsum-${number}.svg`, `Sample logo ${index + 1}`),
    ),
  }),
  block("people", "People", { heading: "People", source: "people" }),
  block("text", "RichText", {
    heading: "Rich text",
    bgColor: "quaternary",
    columns: [
      "<p>Each column takes <strong>any words</strong>, like bold text.</p>",
      "<ul><li>Lists</li><li>Links</li><li>Headings</li></ul>",
    ],
  }),
  block("river", "River", {
    heading: "River",
    items: [
      {
        title: "Picture on the left",
        description: "<p>Rows switch sides as you scroll.</p>",
        image: image("placeholder3.webp", "Sample picture"),
        links: [{ label: "Learn more", href: "#cards" }],
      },
      {
        title: "Video on the right",
        description: "<p>A row can hold a video in place of a picture.</p>",
        image: image("photo.jpg"),
        videoUrl: VIDEO,
      },
    ],
  }),
  block("tabs", "Tabs", {
    heading: "Tabs",
    items: [
      { label: "Design", content: "<p>Colors come from globals.css.</p>" },
      { label: "Access", content: "<p>Arrow keys move between tabs.</p>" },
      { label: "More", content: "<p>Any words can go in a tab.</p>" },
    ],
  }),
  block("timeline", "Timeline", {
    heading: "Timeline",
    items: [
      {
        title: "The first version",
        date: "2024-05-01",
        description: "<p>The project begins.</p>",
      },
      {
        title: "A new look",
        date: "2025-10-15",
        description: "<p>Fresh colors and components.</p>",
        image: image("placeholder2.webp", "Sample picture"),
      },
      { title: "The blocks return", date: "2026-12-21" },
    ],
  }),
  block("videos", "Videos", {
    heading: "Videos",
    items: [
      {
        url: VIDEO,
        title: "Video file",
        copy: "<p>Plays in the browser's own player.</p>",
        poster: image("photo.jpg"),
      },
      {
        url: VIDEO,
        title: "Second video",
        poster: image("placeholder5.webp"),
      },
    ],
    button: { label: "Back to top", href: "#" },
  }),
  block("contact", "ContactBlock", {
    id: "contact",
    heading: "Contact",
    address: {
      street: "123 Main Street",
      city: "City",
      state: "State",
      zip: "12345",
    },
    phone: "555-555-0100",
    email: "email@example.com",
    hours: [
      { days: "Monday to Friday", hours: "9 AM - 5 PM" },
      { days: "Saturday", hours: "10 AM - 2 PM" },
    ],
    map: { lat: 40.7484, lng: -73.9857, label: "the sample location" },
  }),
  block("form", "FormSelector", {
    formName: "ContactForm",
    heading: "Form",
    container: "narrow",
    submitLabel: "Send",
  }),
];

const postBody = (id: string, html: string) => [
  block(id, "RichText", { columns: [html], container: "narrow" }),
];

export const DEFAULT_CONTENT: SiteContent = {
  site: {
    settings: {
      siteName: "Next.js Boilerplate",
      description: "A starter site with blocks you can edit.",
    },
    header: {
      menu: [
        { label: "Home", href: "/", items: [] },
        {
          label: "Blocks",
          href: "/blocks",
          items: [
            { label: "Cards", href: "/blocks#cards" },
            { label: "Contact", href: "/blocks#contact" },
          ],
        },
        { label: "Blog", href: "/blog", items: [] },
      ],
      button: { label: "Get in touch", href: "/blocks#contact" },
    },
    footer: {
      text: "<p>Say a little about your site here.</p>",
      menus: [
        {
          heading: "Explore",
          links: [
            { label: "Blocks", href: "/blocks" },
            { label: "Blog", href: "/blog" },
          ],
        },
      ],
      socials: [
        { label: "GitHub", href: "https://github.com", icon: "github" },
      ],
      copyright: "All rights reserved.",
    },
  },
  pages: [
    {
      id: "blocks",
      title: "Blocks",
      slug: "blocks",
      published: true,
      blocks: blocksPage,
    },
    {
      id: "blog",
      title: "Blog",
      slug: "blog",
      published: true,
      blocks: [
        block("blog-banner", "Banner", {
          heading: "Blog",
          subheading: "News and notes.",
        }),
        block("blog-posts", "Cards", {
          source: "posts",
          columns: 3,
          paginated: true,
          itemsPerPage: 9,
        }),
      ],
    },
  ],
  posts: [
    {
      id: "welcome",
      title: "Welcome to the blog",
      slug: "welcome-to-the-blog",
      description: "A sample post to show how posts look.",
      date: "2026-12-21",
      image: image("nature.webp"),
      tags: [{ label: "News", variant: "primary" }],
      authors: ["jane-smith"],
      published: true,
      blocks: postBody(
        "welcome-text",
        "<p>This is a sample post. Open Edit mode and click any words to change them.</p><h2>Add more</h2><p>Posts can use every block, like pictures, videos and quotes.</p>",
      ),
    },
    {
      id: "second",
      title: "A second sample post",
      slug: "a-second-sample-post",
      description: "One more, so the list has something in it.",
      date: "2026-12-14",
      image: image("placeholder2.webp"),
      authors: ["bob-johnson", "alice-williams"],
      published: true,
      blocks: postBody("second-text", "<p>Write anything you like here.</p>"),
    },
  ],
  authors: [
    {
      id: "jane-smith",
      name: "Jane Smith",
      image: image("photo.jpg", "Sample portrait of Jane Smith"),
    },
    { id: "bob-johnson", name: "Bob Johnson" },
    { id: "alice-williams", name: "Alice Williams" },
  ],
  events: [
    {
      id: "open-studio",
      title: "Open studio night",
      date: "2026-09-12",
      startTime: "19:00",
      endTime: "21:30",
      doorsOpenTime: "18:30",
      location: {
        name: "Community Hall",
        address: "123 Main Street, City, State 12345",
      },
      poster: image("placeholder6.webp", "Poster for Open studio night"),
      links: [{ label: "Tickets", href: "#contact" }],
    },
    {
      id: "workshop",
      title: "Workshop",
      date: "2027-01-08",
      startTime: "09:00",
      location: { name: "Online" },
    },
  ],
  people: [
    {
      id: "jane-smith",
      name: "Jane Smith",
      title: "Designer",
      company: "Example Co",
      image: image("photo.jpg", "Sample portrait of Jane Smith"),
      socials: [
        {
          label: "Jane Smith on GitHub",
          href: "https://github.com",
          icon: "github",
        },
        {
          label: "Jane Smith on LinkedIn",
          href: "https://www.linkedin.com",
          icon: "linkedin",
        },
      ],
    },
    { id: "bob-johnson", name: "Bob Johnson", title: "Developer" },
    { id: "alice-williams", name: "Alice Williams", title: "Writer" },
  ],
};
