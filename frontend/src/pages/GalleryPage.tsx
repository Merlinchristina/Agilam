import { useEffect, useMemo, useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import { publicApi, resolveMediaUrl } from '../lib/api';
import { useSiteData } from '../context/SiteDataContext';
import type { MediaAsset } from '../types';
import { KolamDivider, LotusMark } from '../components/OrnamentMotifs';
import { ImageLightbox } from '../components/ImageLightbox';
import { SeoHead } from '../components/SeoHead';
import { FocusGrid, type FocusGridItem } from '../components/ui/focus-grid';

export function GalleryPage() {
  const { data } = useSiteData();
  const [items, setItems] = useState<MediaAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [isCompactViewport, setIsCompactViewport] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)');
    const update = () => setIsCompactViewport(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    publicApi
      .getGallery(undefined, 1, 200)
      .then((res) => {
        if (!active) return;
        setItems(res.items);
      })
      .catch((err) => {
        if (!active) return;
        if (data?.gallery && data.gallery.length > 0) {
          setItems(data.gallery);
        } else {
          setError(err instanceof Error ? err.message : 'Could not load gallery.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [data?.gallery]);

  const focusGridItems = useMemo<FocusGridItem[]>(
    () =>
      items.map((item, idx) => ({
        src: resolveMediaUrl(item.url),
        alt: item.alt_text || item.title || `Agilam Yoga Centre moment ${idx + 1}`,
        title: item.title || `Agilam Moment #${idx + 1}`,
        credit: item.category || 'Agilam Yoga Centre',
      })),
    [items],
  );

  const lightboxItems = useMemo(
    () =>
      items.map((item) => ({
        id: item.id,
        url: item.url,
        title: item.title || undefined,
        caption: item.caption || undefined,
        category: item.category || undefined,
      })),
    [items],
  );

  return (
    <div className="bg-[#FFF8E5]">
      <SeoHead
        title="Photo Gallery | Agilam Yoga Centre, Ariyalur"
        description="Explore photographs of Yoga, Silambam, student activities, and achievements at Agilam Yoga Centre in Ariyalur, Tamil Nadu."
        canonicalPath="/gallery"
      />
      <section className="bg-[#FFFFFF] py-8 sm:py-12">
        <div className="w-full px-4 text-center sm:px-8 lg:px-12 xl:px-16">
          <LotusMark className="mx-auto h-10 w-10 text-[#00843D]" />
          <span className="mt-3 inline-block rounded-full bg-[#FFD34E]/45 px-4 py-1 text-sm font-semibold uppercase tracking-[0.18em] text-[#075B32]">
            Photo Gallery
          </span>
          <h1 className="heading-hero mt-3 text-[#075B32]">Our Activities &amp; Achievements</h1>
          <KolamDivider />
        </div>
      </section>

      <section className="w-full p-0">
        {loading ? (
          <div className="grid w-full grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div
                key={n}
                className="aspect-[4/3] animate-pulse bg-[#FFD34E]/30"
              />
            ))}
          </div>
        ) : error ? (
          <div className="w-full bg-[#FFFFFF] p-10 text-center text-base text-red-900">
            {error}
          </div>
        ) : items.length === 0 ? (
          <div className="w-full bg-[#FFFFFF] p-12 text-center">
            <ImageIcon className="mx-auto h-10 w-10 text-[#00843D]" />
            <p className="mt-3 text-base text-[#1E3A2A]/85">
              Photos of our activities and achievements will appear here as soon as they are
              uploaded.
            </p>
          </div>
        ) : (
          <FocusGrid
            className="h-[78svh] min-h-[460px] w-full bg-[#075B32]/10 sm:h-[88svh] sm:min-h-[620px]"
            items={focusGridItems}
            columns={isCompactViewport ? 2 : 4}
            rows={3}
            strength={isCompactViewport ? 1.8 : 2.6}
            reach={0.8}
            ease={0.1}
            drift={0.04}
            gap={0}
            wheel
            label="Agilam Yoga Centre Photo Gallery"
            onSelect={(_item, index) => setLightboxIndex(index)}
          />
        )}
      </section>

      <ImageLightbox
        items={lightboxItems}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={(idx) => setLightboxIndex(idx)}
      />
    </div>
  );
}
