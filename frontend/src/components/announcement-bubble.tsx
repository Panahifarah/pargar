import { Fragment } from "react";
import { announcement } from "@/lib/announcement";

/** Latin runs (e.g. "Knowledge Sharing") and #hashtags inside Persian prose. */
const INLINE_TOKEN = /(#[^\s#،.؛]+|[A-Za-z][A-Za-z0-9 ]*[A-Za-z0-9])/g;

/**
 * Isolates mixed-direction runs so Latin phrases keep their LTR order and
 * never reorder the surrounding RTL punctuation.
 */
function InlineText({ text }: { text: string }) {
  return text.split(INLINE_TOKEN).map((part, i) => {
    if (i % 2 === 0) return <Fragment key={i}>{part}</Fragment>;
    if (part.startsWith("#")) {
      return (
        <span key={i} className="font-medium text-primary">
          {part}
        </span>
      );
    }
    return (
      <bdi key={i} dir="ltr" lang="en" className="font-latin whitespace-nowrap">
        {part}
      </bdi>
    );
  });
}

/** A single chat-style message from @ahplogs, centred on the viewport. */
export function AnnouncementBubble() {
  return (
    <article
      aria-labelledby="announcement-sender"
      className="flex w-full max-w-[41rem] items-start gap-2.5 sm:gap-3.5 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-500"
    >
      <span
        aria-hidden
        className="font-latin mt-0.5 grid size-8 shrink-0 select-none place-items-center rounded-full border border-primary/30 bg-primary/12 text-sm font-bold text-primary sm:size-10 sm:text-base"
      >
        A
      </span>

      <div className="min-w-0 flex-1 rounded-2xl rounded-ss-md border border-border/70 bg-card px-5 pb-5 pt-4 shadow-soft sm:px-8 sm:pb-7 sm:pt-5">
        <header className="mb-3 sm:mb-4">
          <bdi
            id="announcement-sender"
            dir="ltr"
            className="font-latin text-sm font-semibold tracking-wide text-primary"
          >
            {announcement.handle}
          </bdi>
        </header>

        <div className="space-y-[1.05em] text-[0.95rem] leading-[2.05] text-card-foreground sm:text-[1.0625rem] sm:leading-[2.1]">
          {announcement.paragraphs.map((paragraph) => (
            <p key={paragraph} className="text-pretty text-start">
              <InlineText text={paragraph} />
            </p>
          ))}
        </div>

        <footer className="mt-5 text-sm text-muted-foreground sm:mt-6">
          <bdi dir="ltr" className="font-latin">
            {announcement.signature}
          </bdi>
        </footer>
      </div>
    </article>
  );
}
