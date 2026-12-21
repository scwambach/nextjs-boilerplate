import Banner from "@/components/blocks/Banner";
import PageBuilder from "@/components/global/PageBuilder";
import { getAuthors } from "@/components/global/PageBuilder/logic";
import ThemeToggle from "@/components/global/ThemeToggle";
import { EditableScope } from "@/components/utility/Editable";
import type { SiteContent } from "@/content/types";

export interface PageViewProps {
  collection: "pages" | "posts";
  index: number;
  content: SiteContent;
}

/** A whole page or blog post. Visitors and Edit mode both use this. */
export default function PageView({
  collection,
  index,
  content,
}: PageViewProps) {
  const entry = content[collection][index];
  const path = `${collection}.${index}`;
  const post = collection === "posts" ? content.posts[index] : null;

  return (
    <>
      <div className="container content">
        <ThemeToggle />
      </div>
      {post && (
        <EditableScope
          field={`/${path}`}
          aliases={{
            heading: "title",
            message: "description",
            backgroundImage: "image",
            crumbs: null,
          }}
        >
          <Banner
            heading={post.title}
            headingLevel={1}
            message={post.description}
            backgroundImage={post.image}
            date={post.date}
            tags={post.tags}
            authors={
              post.authors?.length
                ? getAuthors(post.authors, content.people)
                : undefined
            }
            crumbs={{
              items: [{ label: "Blog", href: "/blog" }],
              current: post.title,
            }}
          />
        </EditableScope>
      )}
      <PageBuilder
        blocks={entry.blocks}
        path={`${path}.blocks`}
        content={content}
        hasMainHeading={!post}
      />
    </>
  );
}
