import type { Metadata } from "next";
import { AnnouncementBubble } from "@/components/announcement-bubble";

export const metadata: Metadata = {
  title: "اطلاعیه پرگار",
  description: "پیام @ahplogs به کامیونیتی پرگار",
};

export default function AnnouncementPage() {
  return (
    <main
      lang="fa"
      dir="rtl"
      className="dark relative isolate grid min-h-dvh place-items-center overflow-x-hidden bg-background px-4 py-12 text-foreground [color-scheme:dark] sm:px-6 sm:py-16"
    >
      <div
        aria-hidden
        className="dot-grid pointer-events-none absolute inset-0 -z-10 text-muted-foreground opacity-40"
        style={{
          maskImage: "radial-gradient(ellipse 70% 60% at 50% 50%, black, transparent 75%)",
          WebkitMaskImage: "radial-gradient(ellipse 70% 60% at 50% 50%, black, transparent 75%)",
        }}
      />
      <h1 className="sr-only">اطلاعیه پرگار</h1>
      <AnnouncementBubble />
    </main>
  );
}
