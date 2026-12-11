import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { resolveMediaUrl } from '../lib/api';
import { KolamDivider, LotusMark } from '../components/OrnamentMotifs';
import { SeoHead } from '../components/SeoHead';
import LuminaInteractiveList, {
  type LuminaSlideItem,
} from '../components/ui/lumina-interactive-list';

export function AchievementsPage() {
  const { data } = useSiteData();
  const achievements = data?.achievements || [];
  const gallery = data?.gallery || [];

  const luminaSlides = useMemo<LuminaSlideItem[] | undefined>(() => {
    if (achievements.length === 0) return undefined;
    return achievements.map((ach, idx) => {
      const certImg = ach.certificate_image ? resolveMediaUrl(ach.certificate_image.url) : '';
      const galleryPhoto =
        gallery.length > 0 ? resolveMediaUrl(gallery[idx % gallery.length].url) : '';
      return {
        year: String(ach.year),
        title: ach.title,
        description: ach.description,
        badge: ach.location ? `${ach.category} · ${ach.location}` : ach.category,
        media:
          certImg ||
          galleryPhoto ||
          '/uploads/custom/1796486438983-5d014e56d38e-8840.jpg',
        link: '/about#founder',
        linkLabel: 'View Founder Profile',
      };
    });
  }, [achievements, gallery]);

  return (
    <div className="bg-[#FFF8E5]">
      <SeoHead
        title="Achievements & Recognitions (2020–2026) | Agilam Yoga Centre"
        description="View verified Yoga, Silambam, and multidisciplinary recognitions and awards earned by Agilam Yoga Centre and Founder Hariprasath in Ariyalur."
        canonicalPath="/achievements"
      />

      <section className="bg-[#FFF8E5] py-10 sm:py-14">
        <div className="w-full px-4 text-center sm:px-8 lg:px-12 xl:px-16">
          <LotusMark className="mx-auto h-10 w-10 text-[#00843D]" />
          <span className="mt-3 inline-block rounded-full bg-[#FFD34E]/45 px-4 py-1 text-sm font-semibold uppercase tracking-[0.18em] text-[#075B32]">
            2020 – 2026 Honours
          </span>
          <h1 className="heading-hero mt-3 text-[#075B32]">Achievements &amp; Records</h1>
          <p className="mx-auto mt-4 max-w-4xl text-fluid-body text-[#1E3A2A]/90">
            Verified milestones in Yoga, Silambam, and multidisciplinary dedication from 2020 to
            2026.
          </p>
          <KolamDivider />
        </div>
      </section>

      <section className="w-full p-0">
        <LuminaInteractiveList slides={luminaSlides} autoSlideSpeed={3000} />
      </section>

      <section className="bg-[#FFF8E5] py-12 text-center sm:py-14">
        <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
          <Link
            to="/about#founder"
            className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#00843D] px-8 py-3.5 text-base font-semibold text-[#FFFFFF] shadow-sm transition-colors hover:bg-[#075B32]"
          >
            <span>Read Full Founder Profile</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
