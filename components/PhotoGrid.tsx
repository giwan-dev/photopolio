"use client";

import Image from "next/image";
import { useSearchParams, useRouter } from "next/navigation";
import { type Photo } from "@/data/photos";
import Lightbox from "./Lightbox";

export default function PhotoGrid({ photos }: { photos: Photo[] }) {
  const searchParams = useSearchParams();
  const router = useRouter();

  const photoId = searchParams.get("photo");
  const lightboxIndex = photoId
    ? photos.findIndex((p) => p.id === photoId)
    : -1;
  const isOpen = lightboxIndex >= 0;

  function openPhoto(index: number) {
    router.push(`/?photo=${photos[index].id}`, { scroll: false });
  }

  function closePhoto() {
    router.push("/", { scroll: false });
  }

  function navigatePhoto(index: number) {
    router.replace(`/?photo=${photos[index].id}`, { scroll: false });
  }

  return (
    <>
      <div className="columns-1 sm:columns-2 lg:columns-3 gap-4">
        {photos.map((photo, index) => (
          <div
            key={photo.id}
            className="mb-4 break-inside-avoid cursor-pointer group"
            onClick={() => openPhoto(index)}
          >
            <Image
              src={photo.src}
              alt={photo.alt}
              width={photo.width}
              height={photo.height}
              className="w-full rounded-lg transition-transform duration-300 group-hover:scale-[1.02]"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
          </div>
        ))}
      </div>

      {isOpen && (
        <Lightbox
          photos={photos}
          currentIndex={lightboxIndex}
          onClose={closePhoto}
          onNavigate={navigatePhoto}
        />
      )}
    </>
  );
}
