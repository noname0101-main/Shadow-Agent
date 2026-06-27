import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shadow Agent — AI Coding Agent",
  description:
    "Build apps, games, APIs, and scripts with Shadow Agent. Multi-model AI coding agent with 16+ tools and autonomous project building.",
  openGraph: {
    title: "Shadow Agent — AI Coding Agent",
    description: "Your AI coding agent that actually builds things.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="stylesheet" href="/styles.css" />
      </head>
      <body>{children}</body>
    </html>
  );
}
