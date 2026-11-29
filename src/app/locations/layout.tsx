import type { Metadata } from "next";
import { pageMetadata } from "@/app/components/data/PageMetadata";

// The page itself is a client component, so its metadata lives here.
export const metadata: Metadata = pageMetadata(
  "Locations",
  "/locations.html",
  "Every location in Novamon and the Novamon found there."
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
