import type { Metadata } from "next";
import { redirect } from "next/navigation";
import SignInForm from "@/components/editor/SignInForm";
import BlockWrapper from "@/components/utility/BlockWrapper";
import { canEdit } from "@/server/auth";

export const metadata: Metadata = {
  title: "Sign in to edit",
  robots: { index: false },
};

export default async function LoginPage({
  searchParams,
}: PageProps<"/edit/login">) {
  if (await canEdit()) redirect("/edit");
  const { expired, signedOut } = await searchParams;

  return (
    <main>
      <BlockWrapper
        heading="Sign in to edit"
        headingLevel={1}
        subheading="Enter your email and we'll send you a link."
        container="narrow"
      >
        {expired && (
          <p role="alert">That link is old or not valid. Get a new one.</p>
        )}
        {signedOut && <p>You are signed out.</p>}
        <SignInForm />
      </BlockWrapper>
    </main>
  );
}
