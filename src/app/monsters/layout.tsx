import type { Metadata } from "next";
import { pageMetadata } from "@/app/components/data/PageMetadata";

// The page itself is a client component, so its metadata lives here.
export const metadata: Metadata = pageMetadata(
  "Monsters",
  "/monsters.html",
  "Browse every Novamon, a free-to-use creature collection with designs and sprites."
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
