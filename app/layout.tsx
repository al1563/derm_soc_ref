import type { Metadata } from "next";
import "./globals.css";
import Nav from "@/components/Nav";
import DisclaimerBanner from "@/components/DisclaimerBanner";

export const metadata: Metadata = {
  title: "derm_ref — dermatology reference (alpha)",
  description:
    "A dermatology reference with skin-of-color-first imaging, clinicopathologic correlation, and resident-focused design. Development preview.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <DisclaimerBanner />
        <Nav />
        <main className="max-w-6xl mx-auto px-4 py-8">{children}</main>
        <footer className="mt-12 border-t border-ink-300/30 bg-white">
          <div className="max-w-6xl mx-auto px-4 py-6 text-xs text-ink-500 flex items-center justify-between flex-wrap gap-2">
            <span>derm_ref alpha · built for dermatology education</span>
            <span>Not medical advice. No patient data stored.</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
