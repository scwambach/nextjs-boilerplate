import Avatar from "@/components/modules/Avatar";
import { joinNames } from "@/utils/common";
import "./styles.scss";

export interface AuthorData {
  name: string;
  /** Avatar image address. Initials are shown without one. */
  src?: string;
}

export interface AuthorsProps {
  authors: AuthorData[];
}

export default function Authors({ authors }: AuthorsProps) {
  if (!authors.length) return null;

  return (
    <div className="authors">
      <div className="authors-avatars" aria-hidden="true">
        {authors.map((author, index) => (
          <Avatar key={index} name={author.name} src={author.src} />
        ))}
      </div>
      <p className="authors-names">
        {joinNames(authors.map((author) => author.name))}
      </p>
    </div>
  );
}
