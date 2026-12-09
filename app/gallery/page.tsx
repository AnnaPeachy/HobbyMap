
import { workshops } from "../data/workshops";
import PlacesGallery from "./_components/PlacesGallery";

// ЛР № 3: страница остаётся Server Component,
// а интерактивность вынесена в отдельный Client Component.
export default function GalleryPage() {
  return (
    <main className="page">
      <h1>Галерея мастер-классов</h1>
      <p>
        Посмотри, чем можно заняться, и выбери мастер-класс
        по душе.
      </p>

      <PlacesGallery workshops={workshops} />
    </main>
  );
}
