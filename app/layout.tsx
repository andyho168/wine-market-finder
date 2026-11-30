import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Wine Market Price & Drinking Window Finder",
  description: "Research fine-wine market evidence, critic guidance and drinking windows with transparent sources."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
