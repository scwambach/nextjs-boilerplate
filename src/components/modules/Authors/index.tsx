import Avatar from "@/components/modules/Avatar";
import { joinNames } from "@/utils/common";
import "./styles.scss";

export interface AuthorData {
  name: string;
  /** Avatar image address. Initials are shown without one. */
  src?: string;
  /** Which part of the image to keep in view */
  position?: string;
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
          <Avatar key={index} {...author} />
        ))}
      </div>
      <p className="authors-names">
        {joinNames(authors.map((author) => author.name))}
      </p>
    </div>
  );
}
