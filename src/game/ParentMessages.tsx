import { useLayoutEffect, useRef, useState, type Ref } from 'react';
import { ParentLetterViewer } from './ParentLetterViewer';
import { parentBirthdayVideos, type ParentMessageId } from './chapterFourVideos';
import './parentMessages.css';

const local = (path: string) => `${import.meta.env.BASE_URL}${path}`;
export const parentsMessagesTitle = "Aai & Baba ❤️";
// Original Aai scans match Design B; PDFs and Baba's complete reading copies remain unchanged.
export const parentDocuments = [
  { id: 'aai-letter', from: 'aai', label: "Aai's Letter", sourcePdf: local('images/Aais_Birthday_Letter_to_Archit_2_Pages.pdf'), pages: [
    { src: local('images/WhatsApp Image 2026-11-19 at 7.59.32 AM.jpeg'), width: 1059, height: 1600, alt: 'Aai’s original handwritten birthday letter, page 1 of 2, with her drawings.' },
    { src: local('images/WhatsApp Image 2026-11-19 at 7.59.44 AM.jpeg'), width: 1319, height: 1203, alt: 'Aai’s original handwritten birthday letter, page 2 of 2, with her signature and drawings.' },
  ] },
  { id: 'baba-letter', from: 'baba', label: "Baba's Letter", sourcePdf: local('images/Archudi.. Birthday letter❤️.pdf'), pages: [
    { src: local('messages/parents/baba-letter.webp'), width: 1696, height: 2400, alt: 'Baba’s original handwritten birthday letter, including his signature and drawings.' },
  ] },
  { id: 'baba-poem', from: 'baba', label: "Baba's Poem", sourcePdf: local('images/Archudi-❤️Birthday poem.pdf'), pages: [
    { src: local('messages/parents/baba-poem.webp'), width: 1696, height: 2400, alt: 'Baba’s original handwritten birthday poem, shown in full with the signature and drawings.' },
  ] },
] as const;

type ParentDocument = typeof parentDocuments[number];
type Props = { onWatch(id: ParentMessageId): void; onAlbum(): void; onMessages(): void; headingRef?: Ref<HTMLHeadingElement> };
export function ParentMessages({ onWatch, onAlbum, onMessages, headingRef }: Props) {
  const [parent, setParent] = useState<ParentMessageId>('aai');
  const [selected, setSelected] = useState<{ document: ParentDocument; page: number } | null>(null);
  const [pageHeight, setPageHeight] = useState<number | null>(null);
  const trigger = useRef<HTMLButtonElement | null>(null), spread = useRef<HTMLDivElement>(null);
  const documents = parentDocuments.filter(document => document.from === parent);
  const pages = documents.flatMap(document => document.pages.map((image, page) => ({ document, image, page })));
  useLayoutEffect(() => {
    const element = spread.current;
    if (!element) return;
    const measure = () => {
      if (window.innerWidth <= 720) { setPageHeight(null); return; }
      const ratio = pages.reduce((sum, { image }) => sum + image.width / image.height, 0);
      const height = Math.max(1, Math.floor(Math.min(element.clientHeight - (parent === 'baba' ? 36 : 4), (element.clientWidth - 26) / ratio)));
      setPageHeight(height);
    };
    measure();
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    observer?.observe(element);window.addEventListener('resize', measure);
    return () => { observer?.disconnect();window.removeEventListener('resize', measure); };
  }, [parent]);
  return <div className="parent-messages parent-letter-spread">
    <header className="parent-spread-header">
      <h2 ref={headingRef} tabIndex={-1} className="font-display">{parentsMessagesTitle}</h2>
      <div className="parent-book-tabs" role="tablist" aria-label="Letters from your parents">
        {(['aai', 'baba'] as const).map(id => <button key={id} type="button" role="tab" id={`parent-${id}`} aria-controls="parent-spread-pages"
          aria-selected={parent === id} tabIndex={parent === id ? 0 : -1} onClick={() => setParent(id)}
          onKeyDown={event => {
            if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
              event.preventDefault();const next = event.key === 'Home' ? 0 : event.key === 'End' ? 1 : id === 'aai' ? 1 : 0;
              setParent(next === 0 ? 'aai' : 'baba');event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
            }
          }}>From {id === 'aai' ? 'Aai' : 'Baba'}</button>)}
      </div>
      <nav className="parent-spread-navigation" aria-label="Parents message navigation">
        <button type="button" className="parent-back-album" onClick={onAlbum}>← Back to Album</button>
        <button type="button" className="parent-back-messages" onClick={onMessages}>Back to Messages 💌</button>
      </nav>
    </header>
    <div ref={spread} id="parent-spread-pages" role="tabpanel" aria-labelledby={`parent-${parent}`} className="parent-spread-pages">
      {pages.map(({ document, image, page }) => {
        const label = document.pages.length > 1 ? `${document.label} · Page ${page + 1}` : document.label;
        return <figure key={`${document.id}-${page}`} style={pageHeight ? { width: pageHeight * image.width / image.height } : undefined}>
          <button type="button" className="parent-spread-sheet" aria-label={`Enlarge ${label}`} title="Open larger"
            onClick={event => { trigger.current = event.currentTarget;setSelected({ document, page }); }}>
            <img src={image.src} width={image.width} height={image.height} alt={image.alt} />
            {parent === 'baba' && <span className="parent-spread-caption">{document.id === 'baba-letter' ? 'Letter' : 'Poem'}</span>}
          </button>
        </figure>;
      })}
    </div>
    <footer className="parent-spread-footer">
      {parentBirthdayVideos[parent].youtubeId && <button type="button" className="parent-watch-video" onClick={() => onWatch(parent)}>
        <span aria-hidden="true">▷</span> Watch {parent === 'aai' ? "Aai's" : "Baba's"} Video ❤️
      </button>}
    </footer>
    {selected && <ParentLetterViewer title={selected.document.label} pages={selected.document.pages} initialPage={selected.page}
      trigger={trigger.current} onClose={() => setSelected(null)} />}
  </div>;
}
