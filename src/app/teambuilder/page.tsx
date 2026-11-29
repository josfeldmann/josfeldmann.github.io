import type { Metadata } from "next";
import { Breadcrumbs } from "../components/ui/BreadCrumbs";
import TeamBuilder from "./TeamBuilder";
import { pageMetadata } from "../components/data/PageMetadata";

export const metadata: Metadata = pageMetadata(
  "Team Builder",
  "/teambuilder.html",
  "Build a team of six Novamon, or generate random, rainbow, and single-type teams."
);

export default function TeamBuilderPage() {
  return (
    <div>
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Team Builder", href: "/teambuilder.html" },
        ]}
      />
      <h1>Team Builder</h1>
      <TeamBuilder />
    </div>
  );
}
