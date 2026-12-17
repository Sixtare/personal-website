import type { Metadata } from "next";
import { Inter, Fragment_Mono, Newsreader, Geist } from "next/font/google";
import "./globals.css";
import PageTransition from "../components/PageTransition";
import AmbientBackground from "../components/AmbientBackground";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

// Helvetica-based mono: shares Inter's grotesque skeleton, so labels read as
// part of the same family. Only comes in 400.
const fragmentMono = Fragment_Mono({
  variable: "--font-fragment-mono",
  weight: "400",
  subsets: ["latin"],
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
});

const DESCRIPTION =
  "Estudante de engenharia de software, com foco em back-end, Java e APIs. Projetos: Steam Stats, Multiwave TUI, Steam Family Bot e mais.";

export const metadata: Metadata = {
  // Link previews (Open Graph) need absolute URLs; this is the live site.
  metadataBase: new URL("https://sestare.dev"),
  title: "Matheus Sestare - Developer Portfolio",
  description: DESCRIPTION,
  // The preview image itself comes from app/opengraph-image.png.
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Matheus Sestare",
    title: "Matheus Sestare - Developer Portfolio",
    description: DESCRIPTION,
    locale: "pt_BR",
  },
  // X/Twitter: show the large image card; it falls back to the og: tags.
  twitter: {
    card: "summary_large_image",
    title: "Matheus Sestare - Developer Portfolio",
    description: DESCRIPTION,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${fragmentMono.variable} ${newsreader.variable} ${geist.variable} h-full antialiased`}
    >
      <head>
        <link 
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block" 
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col">
        <AmbientBackground />
        <PageTransition>{children}</PageTransition>
      </body>
    </html>
  );
}

