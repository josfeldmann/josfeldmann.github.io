import type { Metadata } from "next";
import { pageMetadata } from "@/app/components/data/PageMetadata";

// The page itself is a client component, so its metadata lives here.
export const metadata: Metadata = pageMetadata(
  "Moves",
  "/moves.html",
  "Every move in Novamon and the Novamon that can learn them."
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
