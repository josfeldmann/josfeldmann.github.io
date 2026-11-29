import type { Metadata } from "next";

export const SITE_NAME = "Novamon";

/**
 * Builds consistent page metadata. Titles follow the "<Page> | Novamon" pattern
 * used across the site (e.g. "Aard - Fire Novamon | Novamon", "Abilities | Novamon").
 */
export function pageMetadata(
  pageTitle: string,
  path: string,
  description?: string,
  imagePath?: string
): Metadata {
  const title = `${pageTitle} | ${SITE_NAME}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: SITE_NAME,
      type: "website",
      ...(imagePath ? { images: [{ url: imagePath, alt: description ?? pageTitle }] } : {}),
    },
  };
}
