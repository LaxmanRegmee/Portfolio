import type { ReactNode } from "react";

// Static export (GitHub Pages) needs every slug enumerated at build time.
// Slugs mirror components/ProjectsSection.tsx.
export function generateStaticParams() {
  return [
    { slug: "openai-hardware" },
    { slug: "amazon-alexa" },
    { slug: "figma-mobile" },
    { slug: "rbc-ai" },
    { slug: "pokergpt" },
    { slug: "cognition-ai" },
    { slug: "1password-autofill" },
    { slug: "earth-innovation" },
  ];
}

export default function ProjectLayout({ children }: { children: ReactNode }) {
  return children;
}
