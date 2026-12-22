This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Edit mode

Open [http://localhost:3000/edit](http://localhost:3000/edit), or use the **Edit** button on any page.

- Click any words to type over them. Click a picture, date or icon to change it in the side panel.
- The left side lists each kind of content. Pick one to see, search and add to everything of that kind, then fill in the form.
- **Form** and **Page** at the top switch between the form and clicking on the page itself.
- **Site settings**, **Header** and **Footer**, at the top of the left side, are on every page. You can also click them on any page.
- Posts pick **Authors** from a dropdown, and the People block can pick who to show. Click a picked name to edit that person.
- Every block, the header and the footer have an **SCSS** box at the end of their form. It only changes that one, and it suggests properties, values, and names from this site.
- Changes save by themselves as a draft. Visitors see them after you press **Publish**.
- New pages and posts stay hidden until "Show it on the site" is checked and you publish.

### Where things are kept

- On Netlify, content and pictures are kept in Netlify Blobs. Anywhere else, they are kept in the `.content-data` folder, which git ignores.
- Until the first publish, the site shows `src/content/defaults.ts`.
- Other hosts need their own version of `src/server/store.ts`, because most of them don't keep files.

### Signing in

On your own computer, Edit mode opens without signing in. The live site stays locked until you set the values in `.env.example`. The owner then gets a sign-in link by email.

### Adding a field or block

1. Build the block in `src/components/blocks`. Wrap its words in `EditableText` and its pictures in `EditableMark`.
2. List its fields in `src/content/schema.ts`. The side panel and the safety checks both come from that list.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
