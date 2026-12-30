# Next.js Boilerplate

A starter website with its own built-in editor. Pages are made of blocks, and the site's owner can change them right on the page. There is no separate CMS to sign up for or pay for.

**Live site:** [scw-nextjs-boilerplate.netlify.app](https://scw-nextjs-boilerplate.netlify.app) · **See every block:** [/blocks](https://scw-nextjs-boilerplate.netlify.app/blocks)

[![A one-minute tour: typing on the page, adding a block, styling it with SCSS, publishing, and dark mode](docs/showcase.gif)](https://scw-nextjs-boilerplate.netlify.app/videos/showcase.mp4)

[Watch the full-size video](https://scw-nextjs-boilerplate.netlify.app/videos/showcase.mp4) (1 minute, no sound)

## Contents

- [What's inside](#whats-inside)
- [Quick start](#quick-start)
- [Commands](#commands)
- [Editing the site](#editing-the-site)
- [Styling with SCSS](#styling-with-scss)
- [Settings](#settings)
- [Putting it online](#putting-it-online)
- [How it works](#how-it-works)
- [Project structure](#project-structure)
- [Common changes](#common-changes)
- [Testing](#testing)
- [Good to know](#good-to-know)
- [Fixing problems](#fixing-problems)

## What's inside

- **Edit mode** at `/edit`: click words to type over them, drop in pictures, and move blocks around. Changes save as a draft until you publish.
- **21 blocks**, such as banners, cards, galleries, tabs, timelines and maps.
- **Content types** for pages, blog posts, authors, events and people.
- **An SCSS editor** for each block, with suggestions like VS Code's.
- **Light and dark mode**, remembered for each visitor.
- **Sign-in by email link**, so there is no password to keep.

It is built with [Next.js 16](https://nextjs.org/docs) (App Router), [React 19](https://react.dev), [TypeScript](https://www.typescriptlang.org) and [Sass](https://sass-lang.com). Content is kept in [Netlify Blobs](https://docs.netlify.com/build/data-and-storage/netlify-blobs/), and tests run on [Jest](https://jestjs.io) with [Testing Library](https://testing-library.com).

## Quick start

You need [Node.js](https://nodejs.org) 24. The exact version is in `.nvmrc`, so `nvm use` picks it if you have [nvm](https://github.com/nvm-sh/nvm).

```bash
git clone https://github.com/scwambach/nextjs-boilerplate.git
cd nextjs-boilerplate
npm install
npm run dev
```

Then open:

- [localhost:3000](http://localhost:3000) for the site
- [localhost:3000/edit](http://localhost:3000/edit) for Edit mode

You don't need any settings to start. Edit mode opens without signing in on your own computer.

## Commands

| Command                                | What it does                             |
| -------------------------------------- | ---------------------------------------- |
| `npm run dev`                          | Runs the site and updates it as you work |
| `npm run build`                        | Builds the site for production           |
| `npm start`                            | Runs the built site                      |
| `npm test`                             | Runs every test once                     |
| `npm run test:watch`                   | Reruns tests as you change files         |
| `npm run lint`                         | Looks for code problems                  |
| `npx next typegen && npx tsc --noEmit` | Checks types                             |

## Editing the site

Open `/edit`, or use the **Edit** button on any page. Visitors who haven't signed in don't see that button.

1. Pick a kind of content on the left, such as **Pages**.
2. Pick an entry, or add a new one.
3. Change it. **Form** and **Page** at the top switch between filling in a form and clicking on the page itself.
4. Press **Publish** when visitors should see it.

| To change                | Do this                                                                  |
| ------------------------ | ------------------------------------------------------------------------ |
| Words                    | Click them on the page and type                                          |
| A picture, date or icon  | Click it, then change it in the side panel                               |
| Headings, lists, links   | Choose the words, then use the buttons above the text box                |
| Blocks                   | Click one to move, copy, delete or add below it                          |
| The menu, footer or logo | Pick **Header**, **Footer** or **Site settings**. They are on every page |
| Who wrote a post         | Choose from the **Authors** dropdown. Click a chosen name to edit them   |

### Drafts and publishing

- Changes save by themselves about a second after you stop typing.
- **Publish** shows the whole draft to visitors, not only the page you have open.
- New pages and posts stay hidden until **Show it on the site** is checked and you publish.
- If the site is being edited in two windows, the older one stops saving so it can't undo the newer one. Reload it to carry on.

### Pictures

Press **Crop and hotspot** under a picture to change how it is framed:

- **Crop:** drag the square handles to cut the edges off.
- **Hotspot:** drag the circle over the part that must always show, such as a face. When a block has to trim the picture to fit, it keeps the circle in view. The small previews show how it looks in different shapes.

The original is always kept, so you can change the crop later or press **Reset**. Cropping makes a separate copy, and those copies are left out of the picture list. In a video's picture, only the crop is used.

Longer text, such as a post, can have pictures too. Put the cursor where you want one, press the **Picture** button above the text box, then pick or upload it. Crop, describe or remove it underneath.

Uploads can be PNG, JPG, WebP or GIF. Big ones are made smaller before uploading, except GIFs, which must be under 4.5 MB.

## Styling with SCSS

Every block, the header and the footer have an **SCSS** box at the end of their form. It only changes that one.

```scss
// Lines on their own style the block itself
$gap: 2rem;
padding: $gap;

// Rules style what is inside it
h2 {
  color: var(--color-primary);

  &:hover {
    color: tomato;
  }
}
```

| Do this                             | To get this                                           |
| ----------------------------------- | ----------------------------------------------------- |
| Start typing, or press Ctrl + Space | Properties, and values that fit them                  |
| Type `.`                            | Names of the parts inside the block                   |
| Type `--`                           | The site's own colors and fonts                       |
| Hover over a property               | What it does                                          |
| Click a number, press Up or Down    | Changes it by 1. Shift makes it 10, Option or Alt 0.1 |

Variables, mixins, nesting and built-in modules such as `@use "sass:math"` work. `@import` and `@at-root` don't, because they could change the rest of the site. If there is a mistake, a message says which line, and the block shows without its own styles if you publish it that way.

## Settings

Copy `.env.example` to `.env` to use these on your computer. On Netlify, add them under the project's environment variables. Never commit the real values.

| Name                 | What it is                                                                                           |
| -------------------- | ---------------------------------------------------------------------------------------------------- |
| `EDIT_OWNER_EMAIL`   | The only email that can sign in                                                                      |
| `EDIT_AUTH_SECRET`   | Signs links and cookies. At least 32 characters                                                      |
| `SITE_URL`           | The site's address, used in the sign-in email. Only the live site needs it                           |
| `GMAIL_USER`         | The Gmail account that sends the sign-in email                                                       |
| `GMAIL_APP_PASSWORD` | That account's [app password](https://support.google.com/accounts/answer/185833), not its normal one |

Make a secret with:

```bash
openssl rand -base64 32
```

**On your computer**, leave `EDIT_OWNER_EMAIL` out and Edit mode opens without signing in. If you set it, you have to sign in there too. The link is also printed in the terminal, so sign-in works without Gmail.

**On a live site**, Edit mode stays locked until all five are set.

## Putting it online

The site is made for [Netlify](https://www.netlify.com), which finds Next.js by itself.

1. In Netlify, add a new project from your GitHub repository.
2. Choose the branch to put online. This site uses `main`.
3. Add the five [settings](#settings).
4. Deploy. If you add or change settings later, deploy again so the site picks them up.
5. Open `/edit` on the live site and sign in.

Every push to that branch then updates the site. Pushing code never changes the content, because content isn't kept in git.

### Other hosts

Anywhere but Netlify, content is saved in a `.content-data` folder. That works on a server that keeps its files. Many hosts, including [Vercel](https://vercel.com), don't, so they need their own version of [`src/server/store.ts`](src/server/store.ts). It only has five functions.

## How it works

```mermaid
flowchart LR
  Schema["schema.ts<br/>lists every field"] --> Editor["Edit mode"]
  Schema --> Clean["clean.ts<br/>checks what is saved"]
  Editor -->|saves by itself| Clean
  Clean --> Draft[("draft.json")]
  Draft -->|Publish| Live[("live.json")]
  Live --> Page["Page for visitors"]
  Schema --> Page
```

- **One list runs everything.** [`src/content/schema.ts`](src/content/schema.ts) describes each block and content type. The forms, the safety checks and the pages all read it.
- **The same components draw both views.** Visitors and Edit mode share them, so what you edit is what people see. Visitors never download the editor.
- **Two copies are kept.** `draft.json` is what you are working on, and `live.json` is what visitors see. Uploaded pictures are kept beside them.
- **Before the first publish**, the site shows [`src/content/defaults.ts`](src/content/defaults.ts).
- **SCSS becomes CSS when you publish**, so visitors don't wait for it.
- **Finished pages are kept.** A page is made the first time someone visits it, then handed out as it is. Publishing throws the kept pages away, so changes show up on the next visit.

### Safety

- Sign-in links last 15 minutes, and a sign-in lasts 30 days. Changing `EDIT_AUTH_SECRET` signs everyone out.
- The sign-in page answers the same way for every email, so nobody can find out which one works. Repeated tries are slowed down.
- Everything saved is checked against the schema. Unknown fields, unsafe HTML and unsafe links are removed.

### Addresses

| Address                | What it is                                         |
| ---------------------- | -------------------------------------------------- |
| `/`                    | A sample page of basic components, written in code |
| `/[slug]`              | Pages, such as `/blocks` and `/blog`               |
| `/blog/[slug]`         | Blog posts                                         |
| `/edit`, `/edit/login` | Edit mode and its sign-in page                     |
| `/api/edit/*`          | Saving, publishing, uploads, SCSS and sign-in      |
| `/api/photos/[name]`   | Uploaded pictures                                  |

## Project structure

```text
src/
  app/            Pages and API routes
  components/
    blocks/       Sections you can add to a page
    modules/      Smaller parts used by blocks, such as buttons and cards
    utility/      Helpers, such as headings, grids and the Editable tools
    global/       Header, footer, theme switch and PageBuilder
    editor/       Edit mode
    examples/     Samples for the home page
  content/        The schema, starting content and checks
  forms/          Forms the Form block can show
  server/         Storage, sign-in, email, pictures and SCSS. Never sent to the browser
  styles/         Colors, fonts and basic styles
  utils/          Shared helpers and types
public/images/    Pictures that come with the site
public/videos/    The showcase video
docs/             The moving picture at the top of this README
```

Each component has its own folder:

```text
Tabs/
  index.tsx        What it looks like
  logic.tsx        Functions it uses, if it needs any
  styles.scss      Its styles
  index.test.tsx   Tests for the component
  logic.test.tsx   Tests for the functions
```

Imports starting with `@/` begin at `src/`.

## Common changes

### Add a field to a block

1. Add it to the block in [`src/content/schema.ts`](src/content/schema.ts). It now shows up in the form and gets saved.
2. Use it in the component. The prop has the same name as the field.

These field types are ready to use: `text`, `textarea`, `rich`, `url`, `slug`, `image`, `number`, `checkbox`, `date`, `time`, `icon`, `select`, `entries`, `object` and `list`.

### Change an image size

Every image size is in one file, [`src/image-sizes.ts`](src/image-sizes.ts). `render` is the size of the image file itself. The others are only how big it looks on the page.

```ts
card: { render: 600, width: "full", shape: 16 / 9 },
text: { render: 1000, width: "full" },
headerLogo: { render: "auto", height: 44, width: 192 },
```

| Setting  | What it does                                                                                           |
| -------- | ------------------------------------------------------------------------------------------------------ |
| `render` | How many pixels wide the file is made. `"auto"` makes several, and each screen picks the one that fits |
| `width`  | The widest it is shown, in pixels. `"full"` fills its space. Pictures still shrink on small screens    |
| `height` | How tall it is shown, in pixels. For logos                                                             |
| `shape`  | Width divided by height. `1` is a square, `16 / 9` is wide, `3 / 4` is tall                            |

Restart `npm run dev` after changing `render`. Files are never trimmed, so the height follows by itself. For a sharp picture on modern screens, make `render` about twice the width it is shown at. SVGs and GIFs always keep their own size.

An entry only uses the settings it already has. `LARGEST_RENDER`, in the same file, is the widest file ever made.

| Name                                         | Where it is                                                        |
| -------------------------------------------- | ------------------------------------------------------------------ |
| `card`                                       | Cards, and the list of blog posts                                  |
| `gallery`                                    | The small gallery pictures, not the lightbox                       |
| `person`                                     | People                                                             |
| `river`                                      | River rows                                                         |
| `eventPoster`                                | Event posters                                                      |
| `timeline`                                   | Timeline entries                                                   |
| `bannerSide`                                 | The picture beside the words in a banner                           |
| `background`                                 | Behind the words in banners                                        |
| `lightbox`                                   | Opened gallery pictures and event posters                          |
| `videoPoster`, `videoBackground`             | Shown before a video plays                                         |
| `text`                                       | Pictures inside words, such as a blog post                         |
| `headerLogo`, `logoRow`, `logoBanner`        | Logos                                                              |
| `avatarSmall`, `avatarMedium`, `avatarLarge` | Round photos. Authors are medium, quotes large, and small is spare |

To change how big pictures look in one block instead of the whole site, use its **SCSS** box.

### Add an image somewhere new

1. Add a line to `IMAGE_SIZES`, such as `promo: { render: 800, width: 400, shape: 1 }`.
2. Show the picture with that name as its `place`:

   ```tsx
   <div className="promo-image">
     <ImageObject {...image} cover place="promo" />
   </div>
   ```

3. Style its box with the matching variables. A name like `bigPromo` becomes `--image-big-promo-width`.

   ```scss
   .promo-image {
     position: relative;
     width: 100%;
     max-width: var(--image-promo-width);
     aspect-ratio: var(--image-promo-shape);
   }
   ```

Leave out `cover` and `shape` to show the whole picture without trimming it. If its `width` is `"full"` and it sits in columns, add `layout={{ columns: 3 }}` so an `"auto"` file fits.

### Add a block

This example adds a block called `Note`.

1. Make the component:

   ```tsx
   // src/components/blocks/Note/index.tsx
   import BlockWrapper from "@/components/utility/BlockWrapper";
   import { EditableText } from "@/components/utility/Editable";
   import type { BlockProps } from "@/utils/types";

   export interface NoteProps extends BlockProps {
     words: string;
   }

   export default function Note({ words, ...block }: NoteProps) {
     return (
       <BlockWrapper {...block}>
         <p>
           <EditableText field="words">{words}</EditableText>
         </p>
       </BlockWrapper>
     );
   }
   ```

2. Export it from [`src/components/blocks/index.ts`](src/components/blocks/index.ts):

   ```ts
   export { default as Note } from "./Note";
   ```

3. Add it to `BLOCK_SCHEMAS` in [`src/content/schema.ts`](src/content/schema.ts). The name must match the export:

   ```ts
   Note: {
     label: "Note",
     fields: block(textarea("words", "Words", { required: true })),
     starter: { words: "Write your note here." },
   },
   ```

4. Add tests in `index.test.tsx`.

`block()` adds the heading, background color, width and link name fields. The SCSS box is added for you. Wrap words in `EditableText`, formatted words in `EditableHtml`, and pictures or icons in `EditableMark` to make them clickable in Edit mode.

### Add a form

1. Make it in `src/forms`, using `ContactForm` as an example.
2. Export it from [`src/forms/index.ts`](src/forms/index.ts).
3. Add it to the `formName` choices of `FormSelector` in [`src/content/schema.ts`](src/content/schema.ts).

### Change the colors or fonts

Colors are CSS variables at the top of [`src/styles/globals.css`](src/styles/globals.css), once for light mode and once for dark mode.

## Testing

Before you push, run:

```bash
npm test
npm run lint -- --max-warnings 0
npx next typegen && npx tsc --noEmit
npm run build
```

Nothing runs these for you on GitHub yet. Every new component or function should come with tests. All blocks are also tested together from the schema, so a new one is checked for saving and drawing as soon as you add it.

## Good to know

- **The contact form doesn't send anything yet.** It checks what people type, but `ContactForm` needs an `onSubmit` that sends it somewhere.
- **The home page can't be changed in Edit mode.** It is written in [`src/components/examples/HomePage`](src/components/examples/HomePage/index.tsx).
- **Only one person can sign in**, the owner.
- **There is no history of old versions.** **Undo** only covers what you did since opening the editor.
- **Content isn't in git.** Pushing or cloning the code doesn't copy the live site's content or pictures.

## Fixing problems

| Problem                                        | Try this                                                                                  |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------- |
| "Sign-in isn't set up yet."                    | Set `SITE_URL` and `EDIT_AUTH_SECRET`, then deploy again                                  |
| The sign-in email never comes                  | Check spam, `EDIT_OWNER_EMAIL` and both Gmail settings. The host's logs say why it failed |
| "Too many tries. Wait 15 minutes."             | Wait, then ask for one link and use the newest                                            |
| Edit mode asks you to sign in on your computer | Take `EDIT_OWNER_EMAIL` out of `.env` and restart                                         |
| A change isn't on the site                     | Press **Publish**. For a page or post, check **Show it on the site** too                  |
| "This was changed in another window"           | Reload the editor to get the newest version                                               |
| You want to start over on your computer        | Stop the site and move the `.content-data` folder somewhere else                          |

Working on this with an AI assistant? [`AGENTS.md`](AGENTS.md) has notes for it.
