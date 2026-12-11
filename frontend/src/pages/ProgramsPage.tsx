import { useEffect, useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowDown, Calendar, Clock, Users } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { resolveMediaUrl } from '../lib/api';
import { KolamDivider, LotusMark } from '../components/OrnamentMotifs';
import { SeoHead } from '../components/SeoHead';
import {
  ParallaxScrollFeatureSection,
  type ParallaxFeatureItem,
} from '../components/ui/parallax-scroll-feature-section';

export function ProgramsPage() {
  const { data, loading } = useSiteData();
  const { hash } = useLocation();
  const programs = data?.programs || [];

  useEffect(() => {
    if (!hash || programs.length === 0) return;
    const id = hash.replace(/^#/, '');
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [hash, programs.length]);

  const featureItems = useMemo<ParallaxFeatureItem[]>(
    () =>
      programs.map((program, idx) => {
        const imageUrl = program.main_image
          ? resolveMediaUrl(program.main_image.url)
          : program.gallery_images[0]
            ? resolveMediaUrl(program.gallery_images[0].url)
            : '/uploads/custom/1796390890649-3ba46583a8da-whatsapp-image-2026-12-04-at-2-49-41-pm-.jpg';

        return {
          id: program.id,
          anchorId: program.slug,
          title: program.name,
          subtitle: program.tamil_name || undefined,
          description: program.full_description,
          imageUrl,
          imageAlt: program.main_image?.alt_text || program.name,
          reverse: idx % 2 === 1,
          meta: (
            <div className="space-y-4 pt-1">
              {(program.start_date || program.end_date) && (
                <div className="inline-flex items-center gap-2 rounded-full bg-[#FFFFFF] px-4 py-2 text-sm font-medium text-[#075B32] shadow-sm">
                  <Calendar className="h-4 w-4 text-[#00843D]" />
                  <span>
                    {program.start_date || 'TBA'} – {program.end_date || 'TBA'}
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex items-start gap-3">
                  <Users className="mt-1 h-5 w-5 shrink-0 text-[#00843D]" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#075B32]">
                      Suitable Audience
                    </p>
                    <p className="mt-0.5 text-base font-medium text-[#1E3A2A]">
                      {program.suitable_audience || 'Confirmed upon enquiry'}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="mt-1 h-5 w-5 shrink-0 text-[#00843D]" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#075B32]">
                      Schedule
                    </p>
                    <p className="mt-0.5 text-base font-medium text-[#1E3A2A]">
                      {program.schedule || 'Shared upon enquiry'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ),
          action:
            program.booking_enabled !== false ? (
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to={`/contact?program=${encodeURIComponent(program.id)}#booking`}
                  className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#00843D] px-8 py-3.5 text-base font-semibold text-[#FFFFFF] shadow-sm transition-colors hover:bg-[#075B32]"
                >
                  <Calendar className="h-4 w-4" />
                  <span>Book a Class</span>
                </Link>
              </div>
            ) : undefined,
        };
      }),
    [programs],
  );

  return (
    <div className="bg-[#FFF8E5]">
      <SeoHead
        title="Programs & Classes | Agilam Yoga Centre, Ariyalur"
        description="Explore Yoga Training, Silambam Training, Thirukkural Learning, Handwriting Development, and Western Keyboard Training at Agilam Yoga Centre in Ariyalur."
        canonicalPath="/programs"
      />
      <section className="bg-[#FFFFFF] py-10 sm:py-14">
        <div className="w-full px-4 text-center sm:px-8 lg:px-12 xl:px-16">
          <LotusMark className="mx-auto h-10 w-10 text-[#00843D]" />
          <span className="mt-3 inline-block rounded-full bg-[#FFD34E]/45 px-4 py-1 text-sm font-semibold uppercase tracking-[0.18em] text-[#075B32]">
            Holistic Curriculum
          </span>
          <h1 className="heading-hero mt-3 text-[#075B32]">Programs at Agilam</h1>
          <p className="mx-auto mt-4 max-w-4xl text-fluid-body text-[#1E3A2A]/90">
            Thoughtfully structured training in Yoga, traditional Silambam, Thirukkural Learning,
            Handwriting Development, and Western Keyboard music for children and adults.
          </p>
          <KolamDivider />
          <p className="mt-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#00843D]">
            <span>Scroll to Explore</span>
            <ArrowDown className="h-4 w-4 animate-bounce" />
          </p>
        </div>
      </section>

      <section className="py-6 sm:py-10">
        <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
          {loading && programs.length === 0 ? (
            <p className="py-12 text-center text-base text-[#1E3A2A]">Loading programs...</p>
          ) : (
            <ParallaxScrollFeatureSection items={featureItems} />
          )}
        </div>
      </section>
    </div>
  );
}
