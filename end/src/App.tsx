import { AnnouncementBubble } from "./components/AnnouncementBubble";

export function App() {
  return (
    <main className="page">
      <div className="page__grid" aria-hidden />
      <h1 className="sr-only">اطلاعیه پرگار</h1>
      <AnnouncementBubble />
    </main>
  );
}
