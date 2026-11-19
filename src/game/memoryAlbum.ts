import raw from './memoryAlbumData.json?raw';
import copyRaw from './memoryAlbumCopy.json?raw';
export type Memory = {
  id: string; fileName: string; sourceFolder: string; sectionIndex: number;
  title: string; caption: string; eventConfirmed: boolean; dateLabel: string;
  image: string; width: number; height: number; sourceOrientation: number; appliedRotation: number; videoUrl: string;
};
export type Album = { intro: string; sections: { name: string; subtitle: string }[]; photos: Memory[] };
export const memoryAlbumSource = JSON.parse(raw) as Album;
export const memoryAlbumCopy = JSON.parse(copyRaw) as {
  title: string; intro: string; sections: Album['sections'];
  photos: Record<string, { title: string; caption: string }>;
};
export const memoryAlbum: Album = { ...memoryAlbumSource, intro: memoryAlbumCopy.intro, sections: memoryAlbumCopy.sections,
  photos: memoryAlbumSource.photos.map(photo => ({ ...photo, ...memoryAlbumCopy.photos[photo.id] })) };
export const memoryImageUrl = (photo: Memory) => `${import.meta.env.BASE_URL}${photo.image}`;
// The second farewell/airport portraits belong to the preceding photo's event.
// Keep their approved copy in the source, without repeating it in the gallery.
const repeatedEventPhotos = new Set(['M23b', 'M26b']);
export const memoryStoryCaption = (photo: Memory) => photo.eventConfirmed && !repeatedEventPhotos.has(photo.id) ? photo.caption : '';
