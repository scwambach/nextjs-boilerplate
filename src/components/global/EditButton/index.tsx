"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PencilSimpleIcon } from "@phosphor-icons/react";
import { useSyncExternalStore } from "react";
import { hasEditHint, subscribeToNothing } from "./logic";
import "./styles.scss";

export interface EditButtonProps {
  /** Shows the button without signing in, for development */
  alwaysShow?: boolean;
}

/** Opens the current page in Edit mode. Visitors never see it. */
export default function EditButton({ alwaysShow = false }: EditButtonProps) {
  const pathname = usePathname();
  const isSignedIn = useSyncExternalStore(
    subscribeToNothing,
    () => hasEditHint(document.cookie),
    () => false,
  );

  if (!(alwaysShow || isSignedIn) || pathname.startsWith("/edit")) return null;

  return (
    <Link
      href={`/edit?page=${encodeURIComponent(pathname)}`}
      className="button edit-button"
      prefetch={false}
    >
      <PencilSimpleIcon size={20} weight="bold" aria-hidden="true" />
      Edit
    </Link>
  );
}
