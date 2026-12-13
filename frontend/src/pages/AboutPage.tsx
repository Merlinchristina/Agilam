import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Calendar,
  Compass,
  Eye,
  Heart,
  Instagram,
  Mail,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { buildPublicWhatsAppLink, resolveMediaAssetUrl, resolveMediaUrl } from '../lib/api';
import { CountingNumber } from '../components/ui/counting-number';
import { CENTRE_FACILITIES } from '../components/CentreFacilities';
import { KolamDivider, LotusMark } from '../components/OrnamentMotifs';
import { SeoHead } from '../components/SeoHead';
import Timeline, { type TimelineJourneyItem } from '../components/ui/timeline';
import FeatureSteps from '../components/ui/feature-section';

export function AboutPage() {
  const { data } = useSiteData();
  const settings = data?.settings;
  const founder = data?.founder;
  const achievements = data?.achievements || [];
  const aboutImages = settings?.about_images || [];

  const instagram = founder?.instagram_url || settings?.contact_instagram || '';
  const isInstaUrl = instagram.startsWith('http://') || instagram.startsWith('https://');
  const founderEmail = founder?.email || settings?.contact_email || '';
  const whatsappNumber =
    founder?.whatsapp_number || settings?.contact_whatsapp || settings?.contact_phone || '';
  const whatsappUrl = buildPublicWhatsAppLink(
    whatsappNumber,
    `Hello ${founder?.full_name || 'Agilam Yoga Centre'}, I would like to connect regarding classes at Agilam Yoga Centre.`,
  );

  // Build 4 top + 3 bottom milestones from 2020–2026 achievements for the GSAP Timeline
  const timelineImage =
    (aboutImages[1] ? resolveMediaAssetUrl(aboutImages[1]) : '') ||
    (aboutImages[0] ? resolveMediaAssetUrl(aboutImages[0]) : '') ||
    '/uploads/custom/1796394246112-286833a5d057-whatsapp-image-2026-12-04-at-7-14-29-pm.jpg';

  const byYear = new Map<number, (typeof achievements)[number]>();
  for (const ach of achievements) {
    if (!byYear.has(ach.year)) byYear.set(ach.year, ach);
  }
  const orderedMilestones = Array.from(byYear.values()).sort((a, b) => a.year - b.year);
  const toTimelineItem = (ach: (typeof achievements)[number]): TimelineJourneyItem => ({
    id: `ach-${ach.year}`,
    year: String(ach.year),
    badge: ach.location || ach.category,
    content: `${ach.title} — ${ach.awarding_body}`,
  });

  const topTimelineItems =
    orderedMilestones.length >= 7
      ? [
          toTimelineItem(orderedMilestones[0]),
          toTimelineItem(orderedMilestones[1]),
          toTimelineItem(orderedMilestones[3]),
          toTimelineItem(orderedMilestones[6]),
        ]
      : undefined;

  const bottomTimelineItems =
    orderedMilestones.length >= 7
      ? [
          toTimelineItem(orderedMilestones[2]),
          toTimelineItem(orderedMilestones[4]),
          toTimelineItem(orderedMilestones[5]),
        ]
      : undefined;

  return (
    <div className="bg-[#FFF8E5]">
      <SeoHead
        title="About Agilam Yoga Centre & Founder | Ariyalur Sanctuary"
        description="Learn about Agilam Yoga Centre in Ariyalur, Founder Hariprasath (B.E., MSc, DFN, MSW), registered by Agilam Charitable Trust (BK 4/16/2019), our vision, mission, and centre facilities."
        canonicalPath="/about"
      />

      {/* Page Hero */}
      <section className="bg-[#FFFFFF] py-10 sm:py-14">
        <div className="w-full px-4 text-center sm:px-8 lg:px-12 xl:px-16">
          <LotusMark className="mx-auto h-10 w-10 text-[#00843D]" />
          <span className="mt-3 inline-block rounded-full bg-[#FFD34E]/45 px-4 py-1 text-sm font-semibold uppercase tracking-[0.18em] text-[#075B32]">
            Our Sanctuary · Ariyalur
          </span>
          <h1 className="heading-hero mt-3 text-[#075B32]">About Agilam Yoga Centre</h1>
          <p className="mx-auto mt-4 max-w-4xl text-fluid-body text-[#1E3A2A]/90">
            {settings?.intro_description ||
              'Agilam Yoga Centre is a multidisciplinary centre focused on yoga, physical discipline, traditional arts and the holistic development of individuals.'}
          </p>
          <KolamDivider />
        </div>
      </section>

      {/* Our Story */}
      <section className="py-12 sm:py-16">
        <div className="grid w-full grid-cols-1 items-center gap-10 px-4 sm:px-8 lg:grid-cols-12 lg:px-12 xl:px-16">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="space-y-4 lg:col-span-6"
          >
            <span className="text-sm font-semibold uppercase tracking-[0.18em] text-[#00843D]">
              Our Story
            </span>
            <h2 className="heading-section text-[#075B32]">
              Rooted in Tradition, Open to Every Learner
            </h2>
            <p className="text-fluid-body leading-relaxed text-[#1E3A2A]/90">
              {settings?.about_story}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-6"
          >
            <div className="overflow-hidden rounded-3xl bg-[#FFFFFF] shadow-lg">
              {aboutImages[0] || settings?.intro_image ? (
                <img
                  src={resolveMediaAssetUrl(aboutImages[0] || settings?.intro_image)}
                  alt={(aboutImages[0] || settings?.intro_image)?.alt_text || 'Agilam Yoga Centre'}
                  loading="eager"
                  decoding="async"
                  className="aspect-[4/3] w-full object-cover"
                />
              ) : (
                <div className="flex aspect-[4/3] items-center justify-center bg-[#FFD34E]/20 p-8 text-base text-[#1E3A2A]">
                  Academy photograph manageable in Admin Dashboard
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Founder & Chief Instructor Section (Borderless, Large Typography) */}
      {founder && (
        <section
          id="founder"
          className="scroll-mt-8 bg-[#FFFFFF] py-12 sm:py-16"
          aria-labelledby="about-founder-heading"
        >
          <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
            <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="lg:col-span-4"
              >
                <div className="overflow-hidden rounded-[2rem] bg-[#FFF8E5] shadow-lg">
                  {founder.photo ? (
                    <img
                      src={`${resolveMediaUrl(founder.photo.url)}?v=${encodeURIComponent(founder.photo.updated_at)}`}
                      alt={founder.photo.alt_text || `${founder.full_name} ${founder.credentials}`}
                      loading="lazy"
                      decoding="async"
                      className="aspect-[3/4] w-full object-cover object-top"
                    />
                  ) : (
                    <div className="flex aspect-[3/4] flex-col items-center justify-center p-8 text-center">
                      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#00843D] text-[#FFD34E]">
                        <LotusMark className="h-9 w-9" />
                      </div>
                      <p className="font-serif-display mt-4 text-3xl font-semibold text-[#075B32]">
                        {founder.full_name}
                      </p>
                      {founder.credentials && (
                        <p className="mt-1 text-base font-medium text-[#00843D]">
                          {founder.credentials}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.08 }}
                className="space-y-8 lg:col-span-8"
              >
                <div>
                  <span className="inline-flex items-center gap-2 text-base font-semibold uppercase tracking-[0.18em] text-[#00843D]">
                    <UserCheck className="h-5 w-5 text-[#00843D]" />
                    <span>Founder &amp; Chief Instructor</span>
                  </span>
                  <h2 id="about-founder-heading" className="heading-hero mt-2 text-[#075B32]">
                    {founder.full_name}{' '}
                    <span className="text-2xl font-normal text-[#00843D] sm:text-3xl">
                      {founder.credentials}
                    </span>
                  </h2>
                  <p className="mt-4 text-lg leading-relaxed text-[#1E3A2A]/90 sm:text-xl">
                    {founder.full_bio || founder.short_bio}
                  </p>
                </div>

                {/* 4 Verified Disciplines — borderless, larger typography */}
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  {founder.experience_items.map((exp) => (
                    <div key={exp.discipline} className="space-y-1.5 py-2">
                      <div className="flex items-baseline justify-between gap-3">
                        <h3 className="font-serif-display text-2xl font-semibold text-[#075B32] sm:text-3xl">
                          {exp.discipline}
                        </h3>
                        <span className="font-serif-display text-4xl font-semibold text-[#00843D] sm:text-5xl">
                          <CountingNumber target={exp.numeric_years} />
                          {exp.suffix}
                        </span>
                      </div>
                      <p className="text-base leading-relaxed text-[#1E3A2A]/85 sm:text-lg">
                        {exp.detail}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Founder Direct Contact & Actions — borderless, larger typography */}
                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <Link
                    to="/contact#booking"
                    className="inline-flex min-h-12 items-center gap-2.5 rounded-full bg-[#00843D] px-7 py-3 text-base font-semibold text-[#FFFFFF] transition-colors hover:bg-[#075B32] sm:text-lg"
                  >
                    <Calendar className="h-5 w-5 text-[#FFD34E]" />
                    <span>Book a Class</span>
                  </Link>

                  {whatsappUrl && (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#FFF8E5] px-6 py-3 text-base font-semibold text-[#075B32] transition-colors hover:bg-[#FFD34E]/60 sm:text-lg"
                    >
                      <MessageCircle className="h-5 w-5 text-[#00843D]" />
                      <span>WhatsApp</span>
                    </a>
                  )}

                  {isInstaUrl && (
                    <a
                      href={instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#FFF8E5] px-6 py-3 text-base font-semibold text-[#075B32] transition-colors hover:bg-[#FFD34E]/60 sm:text-lg"
                    >
                      <Instagram className="h-5 w-5 text-[#00843D]" />
                      <span>Instagram</span>
                    </a>
                  )}

                  {founder.phone && (
                    <span className="inline-flex items-center gap-2 px-2 text-base font-semibold text-[#1E3A2A]/90 sm:text-lg">
                      <Phone className="h-5 w-5 text-[#00843D]" />
                      <span>{founder.phone}</span>
                    </span>
                  )}

                  {founderEmail && (
                    <a
                      href={`mailto:${founderEmail}`}
                      className="inline-flex items-center gap-2 break-all px-2 text-base font-semibold text-[#075B32] underline decoration-[#00843D]/40 hover:text-[#00843D] sm:text-lg"
                    >
                      <Mail className="h-5 w-5 shrink-0 text-[#00843D]" />
                      <span>{founderEmail}</span>
                    </a>
                  )}
                </div>
              </motion.div>
            </div>
          </div>
        </section>
      )}

      {/* 2020 – 2026 Highlights: Founder's Recognitions & Milestones (GSAP Timeline) */}
      <Timeline
        title="Founder's Recognitions & Milestones"
        periodLabel="2020 – 2026 Highlights"
        backgroundColor="#FFF8E5"
        textColor="#075B32"
        mutedTextColor="#1E3A2A"
        activeColor="#00843D"
        imageUrl={timelineImage}
        imageAlt="Agilam Yoga Centre founder and students recognitions"
        topItems={topTimelineItems}
        bottomItems={bottomTimelineItems}
        ctaLabel={`Explore All (${achievements.length || 12}) Achievements`}
        ctaHref="/achievements"
      />

      {/* Vision, Mission, Philosophy — Animated Feature Steps */}
      <section className="bg-[#FFD34E]/20 py-12 sm:py-16" aria-labelledby="about-pillars-heading">
        <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
          <FeatureSteps
            eyebrow="Our Guiding Principles"
            title="Vision, Mission & Philosophy"
            titleId="about-pillars-heading"
            autoPlayInterval={5000}
            features={[
              {
                step: 'Guiding Sight',
                title: 'Our Vision',
                icon: <Eye className="h-6 w-6" />,
                content:
                  settings?.about_vision ||
                  'To cultivate balanced, resilient, and mindful individuals by making authentic yoga, traditional Silambam, Thirukkural wisdom, handwriting, speech, and music education accessible to the community.',
                image:
                  (aboutImages[0] ? resolveMediaAssetUrl(aboutImages[0]) : '') ||
                  '/uploads/custom/1796390890649-3ba46583a8da-whatsapp-image-2026-12-04-at-2-49-41-pm-.jpg',
                alt: 'Yoga training and mindful balance at Agilam Yoga Centre',
              },
              {
                step: 'Purpose in Practice',
                title: 'Our Mission',
                icon: <Compass className="h-6 w-6" />,
                content:
                  settings?.about_mission ||
                  'To guide learners of all ages with structured training, patience, and respect for traditional Indian wellness while supporting physical vitality, mental clarity, and creative confidence.',
                image:
                  (aboutImages[1] ? resolveMediaAssetUrl(aboutImages[1]) : '') ||
                  '/uploads/custom/1796381422518-ba38ade0adc8-img_6555.png',
                alt: 'Structured Silambam and traditional discipline training at Agilam Yoga Centre',
              },
              {
                step: 'Strength & Stillness',
                title: 'Our Philosophy',
                icon: <Heart className="h-6 w-6" />,
                content:
                  settings?.about_philosophy ||
                  'True wellbeing unites strength with stillness. Every posture in yoga, every footwork pattern in Silambam, every Thirukkural couplet, every mindful handwriting stroke, every confident spoken word, and every musical phrase on the keyboard nurtures attention and inner calm.',
                image:
                  (aboutImages[2] ? resolveMediaAssetUrl(aboutImages[2]) : '') ||
                  '/uploads/custom/1796486438983-5d014e56d38e-8840.jpg',
                alt: 'Holistic student development and recognition at Agilam Yoga Centre',
              },
            ]}
          />
        </div>
      </section>

      {/* Registration & Affiliation */}
      <section className="bg-[#FFFFFF] py-12 sm:py-14" aria-labelledby="registration-affiliation-heading">
        <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="rounded-3xl bg-[#FFF8E5] p-6 shadow-sm sm:p-10">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-4">
                <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-[#00843D] p-3 text-[#FFD34E]">
                  <ShieldCheck className="h-7 w-7" />
                </div>
                <div>
                  <span className="inline-block rounded-full bg-[#FFD34E]/45 px-3.5 py-0.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#075B32]">
                    Official Record
                  </span>
                  <h2
                    id="registration-affiliation-heading"
                    className="heading-card mt-2 text-[#075B32]"
                  >
                    Registration &amp; Affiliation
                  </h2>
                  <p className="mt-1.5 text-base leading-relaxed text-[#1E3A2A]">
                    Agilam Yoga Centre is registered by Agilam Charitable Trust.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-2xl bg-[#FFFFFF] px-5 py-4 shadow-sm">
                  <span className="block text-xs font-semibold uppercase tracking-wider text-[#00843D]">
                    Trust Registration Number
                  </span>
                  <span className="mt-1 block select-all font-mono text-base font-semibold text-[#075B32]">
                    BK 4/16/2019
                  </span>
                </div>
                <div className="rounded-2xl bg-[#FFFFFF] px-5 py-4 shadow-sm">
                  <span className="block text-xs font-semibold uppercase tracking-wider text-[#00843D]">
                    VO/NGO Unique ID
                  </span>
                  <span className="mt-1 block select-all font-mono text-base font-semibold text-[#075B32]">
                    TN/2022/0314258
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Centre Facilities */}
      <section className="bg-[#FFF8E5] py-12 sm:py-16" aria-labelledby="about-facilities-heading">
        <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-block text-sm font-semibold uppercase tracking-[0.2em] text-[#00843D]">
              Amenities &amp; Safety
            </span>
            <h2 id="about-facilities-heading" className="heading-section mt-2 text-[#075B32]">
              Centre Facilities
            </h2>
            <p className="mt-2.5 text-fluid-body leading-relaxed text-[#1E3A2A]/85">
              Designed for comfort, uninterrupted practice, and student safety across all sessions.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {CENTRE_FACILITIES.map((facility) => {
              const Icon = facility.icon;
              return (
                <div
                  key={facility.label}
                  className="p-4 text-center transition-transform duration-300 hover:-translate-y-0.5 sm:text-left"
                >
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#00843D] text-[#FFD34E] sm:mx-0">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="font-serif-display mt-4 text-2xl font-semibold text-[#075B32]">
                    {facility.label === 'AC' ? 'Air Conditioning' : facility.label}
                  </h3>
                  <p className="mt-2 text-base leading-relaxed text-[#1E3A2A]/85">
                    {facility.detail}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Our Approach + Academy Photographs */}
      <section className="bg-[#FFFFFF] py-12 sm:py-16">
        <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="mx-auto max-w-4xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFD34E]/45 px-4 py-1 text-sm font-semibold uppercase tracking-[0.18em] text-[#075B32]">
              <Sparkles className="h-4 w-4 text-[#00843D]" />
              <span>Pedagogy &amp; Practice</span>
            </span>
            <h2 className="heading-section mt-3 text-[#075B32]">
              Our Approach to Yoga and Traditional Arts
            </h2>
            <p className="mt-4 text-fluid-body leading-relaxed text-[#1E3A2A]/90">
              {settings?.about_approach}
            </p>
          </div>

          {aboutImages.length > 0 && (
            <div
              className={`mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 ${
                aboutImages.length === 2 ? 'lg:grid-cols-2' : 'lg:grid-cols-3'
              }`}
            >
              {aboutImages.map((img) => (
                <div
                  key={img.id}
                  className="overflow-hidden rounded-3xl bg-[#FFF8E5] shadow-sm"
                >
                  <img
                    src={resolveMediaAssetUrl(img)}
                    alt={img.alt_text || img.title || 'Agilam Yoga Centre'}
                    loading="lazy"
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>
              ))}
            </div>
          )}

          <div className="mt-12 rounded-3xl bg-[#075B32] px-6 py-10 text-center text-[#FFF8E5] sm:px-12">
            <h3 className="font-serif-display text-3xl font-semibold text-[#FFF8E5] sm:text-4xl">
              Explore Our Core Disciplines
            </h3>
            <p className="mx-auto mt-2.5 max-w-3xl text-base text-[#FFF8E5]/85 sm:text-lg">
              Discover Yoga Training, Silambam Training, Thirukkural Learning, Handwriting
              Development, and Western Keyboard Training tailored for steady growth.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-4">
              <Link
                to="/programs"
                className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#FFD34E] px-8 py-3 text-base font-semibold text-[#075B32] hover:bg-[#FFF8E5]"
              >
                <span>Explore Programs</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/contact#booking"
                className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#00843D] px-8 py-3 text-base font-semibold text-[#FFF8E5] hover:bg-[#00843D]/80"
              >
                <span>Book a Class</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
