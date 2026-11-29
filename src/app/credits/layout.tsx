import type { Metadata } from "next";
import { pageMetadata } from "@/app/components/data/PageMetadata";

// The page itself is a client component, so its metadata lives here.
export const metadata: Metadata = pageMetadata(
  "Credits",
  "/credits.html",
  "The artists and contributors behind Novamon designs and sprites."
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
