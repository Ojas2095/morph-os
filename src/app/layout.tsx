import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MorphOS — The Generative Operating System",
  description:
    "An AI-powered operating system that generates apps on the fly. Built for MLH AI Hackfest 2026.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
