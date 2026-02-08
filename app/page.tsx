import { Suspense } from "react";
import { getPhotos } from "@/lib/photos";
import PhotoGrid from "@/components/PhotoGrid";
import ThemeToggle from "@/components/ThemeToggle";

export default async function Home() {
  const photos = await getPhotos();

  return (
    <main className="min-h-screen">
      <header className="sticky top-0 z-40 backdrop-blur-md bg-white/80 dark:bg-gray-950/80 border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-xl font-semibold tracking-tight">Photopolio</h1>
          <ThemeToggle />
        </div>
      </header>

      <section className="max-w-7xl mx-auto px-4 py-8">
        <Suspense>
          <PhotoGrid photos={photos} />
        </Suspense>
      </section>
    </main>
  );
}
