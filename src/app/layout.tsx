import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Vortera",
  description:
    "Interactive seed-based mandala visualizations. Explore radial symmetry, particle flow, and sacred geometry.",
  openGraph: {
    title: "Vortera",
    description:
      "Interactive seed-based mandala visualizations. Explore radial symmetry, particle flow, and sacred geometry.",
    siteName: "Vortera",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Vortera",
    description:
      "Interactive seed-based mandala visualizations. Explore radial symmetry, particle flow, and sacred geometry.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
