export interface Photo {
  id: string;
  src: string;
  alt: string;
  width: number;
  height: number;
}

export const photos: Photo[] = [
  {
    id: "1",
    src: "/photos/sample-1.jpg",
    alt: "Sample photo 1",
    width: 1200,
    height: 800,
  },
  {
    id: "2",
    src: "/photos/sample-2.jpg",
    alt: "Sample photo 2",
    width: 800,
    height: 1200,
  },
  {
    id: "3",
    src: "/photos/sample-3.jpg",
    alt: "Sample photo 3",
    width: 1200,
    height: 900,
  },
  {
    id: "4",
    src: "/photos/sample-4.jpg",
    alt: "Sample photo 4",
    width: 900,
    height: 1200,
  },
  {
    id: "5",
    src: "/photos/sample-5.jpg",
    alt: "Sample photo 5",
    width: 1200,
    height: 800,
  },
  {
    id: "6",
    src: "/photos/sample-6.jpg",
    alt: "Sample photo 6",
    width: 800,
    height: 1000,
  },
];
