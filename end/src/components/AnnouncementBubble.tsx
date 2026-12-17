import { Fragment } from "react";
import { announcement } from "../announcement";
import avatarUrl from "../assets/avatar.webp";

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
        <span key={i} className="hashtag">
          {part}
        </span>
      );
    }
    return (
      <bdi key={i} dir="ltr" lang="en" className="latin latin--phrase">
        {part}
      </bdi>
    );
  });
}

/** Verified seal — same BadgeCheck shape the Pargar app uses. */
function VerifiedIcon() {
  return (
    <svg className="verified" viewBox="0 0 24 24" role="img" aria-label="تأییدشده">
      <path
        d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"
        fill="#0ea5e9"
      />
      <path d="m9 12 2 2 4-4" fill="none" stroke="#fff" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** A single chat-style message, centred on the viewport. */
export function AnnouncementBubble() {
  return (
    <article className="message" aria-labelledby="message-sender">
      <img className="message__avatar" src={avatarUrl} alt="" width={44} height={44} decoding="async" />

      <div className="bubble">
        <header className="bubble__header">
          <span id="message-sender" className="bubble__sender">
            {announcement.sender}
            <VerifiedIcon />
          </span>
        </header>

        <div className="bubble__body">
          {announcement.paragraphs.map((paragraph) => (
            <p key={paragraph}>
              <InlineText text={paragraph} />
            </p>
          ))}
        </div>

        <footer className="bubble__footer">
          <time dateTime={announcement.date.isoDate}>{announcement.date.label}</time>
        </footer>
      </div>
    </article>
  );
}
