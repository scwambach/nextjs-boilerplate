import type { Data, SiteSectionName } from "./types";

/**
 * Describes every piece of content that can be edited. The Edit mode forms, the
 * check before saving and the page itself all read these lists, so adding a
 * field here is enough to make it editable.
 */

interface FieldBase {
  name: string;
  label: string;
  help?: string;
  /** An object is left off the page until its required fields are filled in */
  required?: boolean;
  /** Only shown when another field has this value */
  when?: { field: string; is: string };
}

export interface Option {
  label: string;
  value: string | number;
}

export type SimpleType =
  | "text"
  | "textarea"
  | "rich"
  | "url"
  | "slug"
  | "image"
  | "number"
  | "checkbox"
  | "date"
  | "time"
  | "icon"
  | "css"
  | "blocks";

export interface SimpleField extends FieldBase {
  type: SimpleType;
}

export interface SelectField extends FieldBase {
  type: "select";
  options: Option[];
  /** Shown for the empty choice */
  emptyLabel?: string;
}

/** Picks entries from one of the lists. Saved as their ids. */
export interface EntriesField extends FieldBase {
  type: "entries";
  from: "authors" | "people";
  /** Shown when nothing is picked */
  emptyLabel: string;
}

export interface ObjectField extends FieldBase {
  type: "object";
  fields: Field[];
}

export interface ListField extends FieldBase {
  type: "list";
  /** What one item is called, e.g. "Card" */
  itemLabel: string;
  /** Fields of each item, or the type of a simple item */
  item: Field[] | "text" | "rich" | "image";
  /** What a new item starts with */
  starter: unknown;
}

export type Field =
  SimpleField | SelectField | EntriesField | ObjectField | ListField;

type Extra = Partial<Pick<FieldBase, "help" | "required" | "when">>;

const simple =
  (type: SimpleType) =>
  (name: string, label: string, extra: Extra = {}): SimpleField => ({
    type,
    name,
    label,
    ...extra,
  });

const text = simple("text");
const textarea = simple("textarea");
const rich = simple("rich");
const url = simple("url");
const slug = simple("slug");
const image = simple("image");
const number = simple("number");
const checkbox = simple("checkbox");
const date = simple("date");
const time = simple("time");
const icon = simple("icon");

/** Every block has this, and so do the header and footer */
const css = simple("css")("css", "SCSS", {
  help: "Only changes this one. Lines on their own style the whole thing. Use h2 { } or a part's name to style something inside it. Press Ctrl and Space for suggestions. Click a number and press up or down to change it.",
});

const select = (
  name: string,
  label: string,
  options: Option[],
  extra: Extra & { emptyLabel?: string } = {},
): SelectField => ({ type: "select", name, label, options, ...extra });

const entries = (
  name: string,
  label: string,
  from: EntriesField["from"],
  emptyLabel: string,
  extra: Extra = {},
): EntriesField => ({
  type: "entries",
  name,
  label,
  from,
  emptyLabel,
  ...extra,
});

const object = (
  name: string,
  label: string,
  fields: Field[],
  extra: Extra = {},
): ObjectField => ({ type: "object", name, label, fields, ...extra });

const list = (
  name: string,
  label: string,
  itemLabel: string,
  item: ListField["item"],
  starter: unknown,
  extra: Extra = {},
): ListField => ({
  type: "list",
  name,
  label,
  itemLabel,
  item,
  starter,
  ...extra,
});

const COLORS: Option[] = [
  { label: "Blue", value: "primary" },
  { label: "Green", value: "secondary" },
  { label: "Orange", value: "tertiary" },
  { label: "Purple", value: "quaternary" },
];

const color = (name: string, label: string) =>
  select(name, label, COLORS, { emptyLabel: "None" });

const columns = select(
  "columns",
  "Columns",
  [1, 2, 3, 4, 5, 6].map((value) => ({ label: String(value), value })),
  { emptyLabel: "Automatic" },
);

const buttonFields: Field[] = [
  text("label", "Words", { required: true }),
  url("href", "Goes to", {
    required: true,
    help: "A page like /blog, a spot like #contact, or a full web address",
  }),
  select(
    "variant",
    "Color",
    COLORS.filter((option) => option.value !== "quaternary"),
    { emptyLabel: "Blue" },
  ),
];

const buttons = (name = "links", label = "Buttons") =>
  list(name, label, "Button", buttonFields, { label: "New button", href: "/" });

const tags = list(
  "tags",
  "Tags",
  "Tag",
  [
    text("label", "Words", { required: true }),
    select("variant", "Color", COLORS, { emptyLabel: "Gray" }),
  ],
  { label: "New tag" },
);

const headingFields: Field[] = [
  text("heading", "Heading"),
  textarea("subheading", "Subheading"),
];

const settings: Field[] = [
  color("bgColor", "Background color"),
  select(
    "container",
    "Width",
    [
      { label: "Narrow", value: "narrow" },
      { label: "Wide", value: "wide" },
    ],
    { emptyLabel: "Normal" },
  ),
  slug("id", "Link name", {
    help: "Lets a button jump here. For example, contact works with #contact",
  }),
];

const block = (...fields: Field[]): Field[] => [
  ...headingFields,
  ...fields,
  ...settings,
];

const SAMPLE_IMAGE = {
  src: "/images/placeholder2.webp",
  alt: "",
  width: 1500,
  height: 800,
};

const SAMPLE_LOGO = {
  src: "/images/logoipsum-230.svg",
  alt: "Sample logo",
  width: 176,
  height: 84,
};

const eventFields: Field[] = [
  text("title", "Title", { required: true }),
  date("date", "Date", { required: true }),
  time("startTime", "Starts", { required: true }),
  time("endTime", "Ends"),
  time("doorsOpenTime", "Doors open"),
  object("location", "Place", [
    text("name", "Name", { required: true }),
    text("address", "Address"),
  ]),
  image("poster", "Poster"),
  buttons(),
];

const socials = list(
  "socials",
  "Social links",
  "Link",
  [
    text("label", "Name", {
      required: true,
      help: "Read out loud by screen readers",
    }),
    url("href", "Goes to", { required: true }),
    icon("icon", "Icon"),
  ],
  { label: "Website", href: "https://", icon: "globe" },
);

const personFields: Field[] = [
  text("name", "Name", { required: true }),
  text("title", "Job title"),
  text("company", "Company"),
  image("image", "Photo"),
  socials,
];

const linkFields: Field[] = [
  text("label", "Words", { required: true }),
  url("href", "Goes to", {
    required: true,
    help: "A page like /blog, a spot like #contact, or a full web address",
  }),
];
const linkStarter = { label: "New link", href: "/" };

const eventStarter = {
  title: "New event",
  date: "2027-01-01",
  startTime: "19:00",
};
const personStarter = { name: "New person" };

const ownItems = { field: "source", is: "" };

const bannerFields: Field[] = [
  text("heading", "Heading", { required: true }),
  textarea("subheading", "Subheading"),
  textarea("message", "Message"),
  buttons(),
  image("foregroundImage", "Picture beside the words"),
  image("backgroundImage", "Picture behind the words"),
  url("backgroundVideo", "Video behind the words"),
  tags,
  date("date", "Date"),
  list(
    "authors",
    "Authors",
    "Author",
    [text("name", "Name", { required: true })],
    { name: "New author" },
  ),
  object("crumbs", "Breadcrumbs", [
    list(
      "items",
      "Links",
      "Link",
      [
        text("label", "Words", { required: true }),
        url("href", "Goes to", { required: true }),
      ],
      { label: "Home", href: "/" },
    ),
    text("current", "This page"),
  ]),
  color("bgColor", "Background color"),
  checkbox("contained", "Put it in a box"),
  slug("id", "Link name"),
];

export interface BlockSchema {
  label: string;
  fields: Field[];
  starter: Data;
}

const BLOCK_SCHEMAS = {
  Alert: {
    label: "Alert",
    fields: [
      text("title", "Title"),
      textarea("message", "Message", { required: true }),
      select(
        "variant",
        "Kind",
        [
          { label: "Info", value: "info" },
          { label: "Warning", value: "warning" },
          { label: "Critical", value: "critical" },
        ],
        { emptyLabel: "Plain" },
      ),
      slug("id", "Link name"),
    ],
    starter: {
      title: "Heads up",
      message: "Write your message here.",
      variant: "info",
    },
  },
  Banner: {
    label: "Banner",
    fields: bannerFields,
    starter: {
      heading: "New banner",
      subheading: "Say something about it.",
      links: [{ label: "Learn more", href: "/" }],
    },
  },
  ButtonRow: {
    label: "Button row",
    fields: block(buttons("items")),
    starter: { items: [{ label: "New button", href: "/" }] },
  },
  Cards: {
    label: "Cards",
    fields: block(
      select("source", "Show", [{ label: "Blog posts", value: "posts" }], {
        emptyLabel: "Cards made here",
      }),
      list(
        "items",
        "Cards",
        "Card",
        [
          text("title", "Title", { required: true }),
          textarea("description", "Description"),
          image("image", "Picture"),
          icon("icon", "Icon"),
          tags,
          date("date", "Date"),
          url("href", "Title goes to"),
          buttons(),
        ],
        { title: "New card", description: "Say something about it." },
        { when: ownItems },
      ),
      columns,
      checkbox("paginated", "Split into pages"),
      number("itemsPerPage", "Cards on each page"),
      object("button", "Button below", buttonFields),
    ),
    starter: {
      heading: "New cards",
      items: [
        { title: "First card", description: "Say something about it." },
        { title: "Second card", description: "Say something about it." },
        { title: "Third card", description: "Say something about it." },
      ],
    },
  },
  Carousel: {
    label: "Carousel",
    fields: [
      list("items", "Slides", "Slide", bannerFields, { heading: "New slide" }),
      text("label", "Name for screen readers"),
      slug("id", "Link name"),
    ],
    starter: {
      items: [
        { heading: "First slide" },
        { heading: "Second slide", bgColor: "secondary" },
      ],
    },
  },
  CompareTables: {
    label: "Compare tables",
    fields: block(
      list(
        "items",
        "Tables",
        "Table",
        [
          text("eyebrow", "Small title"),
          text("heading", "Big title", { required: true }),
          text("subheading", "Subheading"),
          list("items", "Lines", "Line", "text", "New line"),
          text("tag", "Tag"),
          object("link", "Button", buttonFields),
          color("variant", "Color"),
          checkbox("highlight", "Make it stand out"),
        ],
        { eyebrow: "New plan", heading: "$10", items: ["New line"] },
      ),
    ),
    starter: {
      heading: "Compare",
      items: [
        { eyebrow: "Small", heading: "$10", items: ["First line"] },
        { eyebrow: "Big", heading: "$20", items: ["First line"] },
      ],
    },
  },
  ContactBlock: {
    label: "Contact",
    fields: block(
      object("address", "Address", [
        text("street", "Street", { required: true }),
        text("city", "City", { required: true }),
        text("state", "State", { required: true }),
        text("zip", "ZIP code", { required: true }),
      ]),
      text("phone", "Phone"),
      text("email", "Email"),
      list(
        "hours",
        "Hours",
        "Line",
        [
          text("days", "Days", { required: true }),
          text("hours", "Hours", { required: true }),
        ],
        { days: "Sunday", hours: "Closed" },
      ),
      object("map", "Map", [
        text("label", "Place name", { required: true }),
        number("lat", "Latitude", { required: true }),
        number("lng", "Longitude", { required: true }),
      ]),
    ),
    starter: { heading: "Contact", email: "email@example.com" },
  },
  Events: {
    label: "Events",
    fields: block(
      select(
        "source",
        "Show",
        [{ label: "The Events list", value: "events" }],
        {
          emptyLabel: "Events made here",
        },
      ),
      list("items", "Events", "Event", eventFields, eventStarter, {
        when: ownItems,
      }),
    ),
    starter: { heading: "Events", source: "events" },
  },
  FormSelector: {
    label: "Form",
    fields: block(
      select("formName", "Form", [
        { label: "Contact form", value: "ContactForm" },
      ]),
      text("submitLabel", "Button words"),
    ),
    starter: {
      heading: "Write to us",
      formName: "ContactForm",
      submitLabel: "Send",
      container: "narrow",
    },
  },
  Gallery: {
    label: "Gallery",
    fields: block(
      list("items", "Pictures", "Picture", "image", SAMPLE_IMAGE),
      columns,
    ),
    starter: { heading: "Gallery", items: [SAMPLE_IMAGE, SAMPLE_IMAGE] },
  },
  LogoBanner: {
    label: "Logo banner",
    fields: [
      image("logo", "Logo", { required: true }),
      image("backgroundImage", "Picture behind it", { required: true }),
      slug("id", "Link name"),
    ],
    starter: { logo: SAMPLE_LOGO, backgroundImage: SAMPLE_IMAGE },
  },
  LogoRow: {
    label: "Logo row",
    fields: block(list("items", "Logos", "Logo", "image", SAMPLE_LOGO)),
    starter: { heading: "Our friends", items: [SAMPLE_LOGO, SAMPLE_LOGO] },
  },
  Map: {
    label: "Map",
    fields: block(
      text("label", "Place name", { required: true }),
      number("lat", "Latitude", { required: true }),
      number("lng", "Longitude", { required: true }),
    ),
    starter: { label: "our place", lat: 40.7484, lng: -73.9857 },
  },
  People: {
    label: "People",
    fields: block(
      select(
        "source",
        "Show",
        [{ label: "The People list", value: "people" }],
        {
          emptyLabel: "People made here",
        },
      ),
      entries("people", "Which people", "people", "Everyone", {
        when: { field: "source", is: "people" },
      }),
      list("items", "People", "Person", personFields, personStarter, {
        when: ownItems,
      }),
      columns,
    ),
    starter: { heading: "People", source: "people" },
  },
  Quote: {
    label: "Quote",
    fields: [
      textarea("quote", "Quote", { required: true }),
      object("person", "Who said it", [
        text("name", "Name", { required: true }),
        text("title", "Job title"),
        text("company", "Company"),
        image("photo", "Photo"),
      ]),
      color("bgColor", "Background color"),
      slug("id", "Link name"),
    ],
    starter: { quote: "Write the quote here.", person: { name: "Their name" } },
  },
  RichText: {
    label: "Text",
    fields: block(
      list("columns", "Columns", "Column", "rich", "<p>Write here.</p>", {
        help: "Up to four fit side by side",
      }),
      checkbox("centered", "Center the words"),
    ),
    starter: { columns: ["<p>Write here.</p>"] },
  },
  River: {
    label: "River",
    fields: block(
      list(
        "items",
        "Rows",
        "Row",
        [
          text("title", "Title", { required: true }),
          rich("description", "Words"),
          image("image", "Picture"),
          url("videoUrl", "Video instead of the picture"),
          buttons(),
        ],
        {
          title: "New row",
          description: "<p>Write here.</p>",
          image: SAMPLE_IMAGE,
        },
      ),
      checkbox("reverse", "Start with the picture on the right"),
    ),
    starter: {
      items: [
        {
          title: "New row",
          description: "<p>Write here.</p>",
          image: SAMPLE_IMAGE,
        },
      ],
    },
  },
  Stats: {
    label: "Stats",
    fields: block(
      list(
        "items",
        "Stats",
        "Stat",
        [
          text("title", "Title", { required: true }),
          number("value", "Number", { required: true }),
          select(
            "format",
            "Shown as",
            [
              { label: "Money", value: "currency" },
              { label: "Percent", value: "percentage" },
            ],
            { emptyLabel: "Plain number" },
          ),
          number("maxValue", "Biggest number to show", {
            help: "99 shows anything bigger as 99+",
          }),
          text("subtitle", "Small words"),
          icon("icon", "Icon"),
          list("tags", "Tags", "Tag", "text", "New tag"),
          color("variant", "Color"),
        ],
        { title: "New stat", value: 100 },
      ),
    ),
    starter: {
      heading: "Stats",
      items: [
        { title: "First stat", value: 100 },
        { title: "Second stat", value: 200, variant: "secondary" },
      ],
    },
  },
  Tabs: {
    label: "Tabs",
    fields: block(
      list(
        "items",
        "Tabs",
        "Tab",
        [
          text("label", "Tab name", { required: true }),
          rich("content", "Words"),
        ],
        { label: "New tab", content: "<p>Write here.</p>" },
      ),
    ),
    starter: {
      heading: "Tabs",
      items: [
        { label: "First", content: "<p>Write here.</p>" },
        { label: "Second", content: "<p>Write here too.</p>" },
      ],
    },
  },
  Timeline: {
    label: "Timeline",
    fields: block(
      list(
        "items",
        "Moments",
        "Moment",
        [
          date("date", "Date", { required: true }),
          text("title", "Title", { required: true }),
          rich("description", "Words"),
          image("image", "Picture"),
        ],
        { date: "2027-01-01", title: "New moment" },
      ),
    ),
    starter: {
      heading: "Timeline",
      items: [{ date: "2027-01-01", title: "First moment" }],
    },
  },
  Videos: {
    label: "Videos",
    fields: block(
      list(
        "items",
        "Videos",
        "Video",
        [
          url("url", "Video address", {
            required: true,
            help: "A YouTube or Vimeo page, or a video file",
          }),
          text("title", "Title", { required: true }),
          rich("copy", "Words"),
          image("poster", "Picture before it plays"),
        ],
        {
          url: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
          title: "New video",
        },
      ),
      columns,
      object("button", "Button below", buttonFields),
    ),
    starter: {
      heading: "Videos",
      items: [
        {
          url: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
          title: "New video",
        },
      ],
    },
  },
} satisfies Record<string, BlockSchema>;

export type BlockType = keyof typeof BLOCK_SCHEMAS;

export const BLOCKS = Object.fromEntries(
  Object.entries<BlockSchema>(BLOCK_SCHEMAS).map(([type, schema]) => [
    type,
    { ...schema, fields: [...schema.fields, css] },
  ]),
) as Record<BlockType, BlockSchema>;

export const BLOCK_TYPES = Object.keys(BLOCKS) as BlockType[];

/**
 * Checks a block name that came from outside the code
 * @param type - Block name
 * @returns True if the block exists
 */
export const isBlockType = (type: unknown): type is BlockType =>
  typeof type === "string" && Object.hasOwn(BLOCKS, type);

const published = checkbox("published", "Show it on the site");
const blocks = simple("blocks")("blocks", "Blocks");

export interface CollectionSchema {
  label: string;
  itemLabel: string;
  fields: Field[];
  starter: Data;
}

export const COLLECTIONS = {
  pages: {
    label: "Pages",
    itemLabel: "Page",
    fields: [
      published,
      text("title", "Page title", { required: true }),
      slug("slug", "Page address", { required: true }),
      textarea("description", "Description for search engines"),
      blocks,
    ],
    starter: {
      title: "New page",
      blocks: [{ type: "Banner", props: { heading: "New page" } }],
    },
  },
  posts: {
    label: "Blog posts",
    itemLabel: "Post",
    fields: [
      published,
      text("title", "Title", { required: true }),
      slug("slug", "Page address", { required: true }),
      textarea("description", "Short summary"),
      date("date", "Date", { required: true }),
      image("image", "Main picture"),
      entries("authors", "Authors", "authors", "Choose authors", {
        help: "To add someone new, go to All content, then Authors",
      }),
      tags,
      blocks,
    ],
    starter: {
      title: "New post",
      description: "A short summary of the post.",
      blocks: [
        {
          type: "RichText",
          props: {
            columns: ["<p>Start writing here.</p>"],
            container: "narrow",
          },
        },
      ],
    },
  },
  authors: {
    label: "Authors",
    itemLabel: "Author",
    fields: [text("name", "Name", { required: true }), image("image", "Photo")],
    starter: { name: "New author" },
  },
  events: {
    label: "Events",
    itemLabel: "Event",
    fields: eventFields,
    starter: eventStarter,
  },
  people: {
    label: "People",
    itemLabel: "Person",
    fields: personFields,
    starter: personStarter,
  },
} satisfies Record<string, CollectionSchema>;

export const COLLECTION_NAMES = Object.keys(
  COLLECTIONS,
) as (keyof typeof COLLECTIONS)[];

export interface SiteSectionSchema {
  label: string;
  help: string;
  fields: Field[];
}

/** Things that show on every page, so there is only one of each */
export const SITE_SECTIONS: Record<SiteSectionName, SiteSectionSchema> = {
  settings: {
    label: "Site settings",
    help: "Site name and logo",
    fields: [
      text("siteName", "Site name", { required: true }),
      image("logo", "Logo", {
        help: "Shows in place of the site name in the header",
      }),
      image("darkLogo", "Logo for dark mode", {
        help: "Add a light version if your logo is hard to see on a dark page",
      }),
      textarea("description", "Description for search engines"),
    ],
  },
  header: {
    label: "Header",
    help: "Main menu, dropdowns and button",
    fields: [
      list(
        "menu",
        "Menu",
        "Menu item",
        [
          text("label", "Words", { required: true }),
          url("href", "Goes to", {
            help: "Leave empty if this only opens a dropdown",
          }),
          list(
            "items",
            "Dropdown links",
            "Dropdown link",
            linkFields,
            linkStarter,
          ),
        ],
        linkStarter,
      ),
      object("button", "Button", buttonFields),
      css,
    ],
  },
  footer: {
    label: "Footer",
    help: "Footer words, menus and social links",
    fields: [
      rich("text", "Words"),
      list(
        "menus",
        "Menus",
        "Menu",
        [
          text("heading", "Heading"),
          list("links", "Links", "Link", linkFields, linkStarter),
        ],
        { heading: "New menu", links: [linkStarter] },
      ),
      socials,
      text("copyright", "Small print", {
        help: "Shows after the year and site name",
      }),
      css,
    ],
  },
};

export const SITE_SECTION_NAMES = Object.keys(
  SITE_SECTIONS,
) as SiteSectionName[];
