import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Compass,
  Eye,
  Instagram,
  MessageCircle,
  Phone,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { buildPublicWhatsAppLink, resolveMediaAssetUrl, resolveMediaUrl } from '../lib/api';
import { buildYouTubeEmbedUrl } from '../lib/youtube';
import { CountingNumber } from '../components/ui/counting-number';
import { RoadmapCard } from '../components/ui/roadmap-card';
import { CENTRE_FACILITIES } from '../components/CentreFacilities';
import { HeroSlider } from '../components/HeroSlider';
import { ImageLightbox, type LightboxImageItem } from '../components/ImageLightbox';
import { SeoHead } from '../components/SeoHead';
import {
  BotanicalCorner,
  KolamDivider,
  LotusMark,
} from '../components/OrnamentMotifs';
import Timeline02, { type TimelineItem } from '../components/ui/timeline-02';
import StickyScrollGallery, {
  type StickyScrollPhoto,
} from '../components/ui/sticky-scroll';

export function HomePage() {
  const { data, loading, error } = useSiteData();
  const prefersReducedMotion = useReducedMotion();
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const settings = data?.settings;
  const programs = data?.programs || [];
  const founder = data?.founder;
  const achievements = data?.achievements || [];
  const gallery = data?.gallery || [];

  const corePrograms = useMemo(() => {
    const regular = programs.filter((p) => p.program_type !== 'seasonal');
    return (regular.length > 0 ? regular : programs).slice(0, 5);
  }, [programs]);

  const youtubeVideos = useMemo(() => {
    const rawUrls = [
      settings?.homepage_youtube_url_1,
      settings?.homepage_youtube_url_2,
    ];
    return rawUrls
      .map((url, index) => {
        const embedUrl = buildYouTubeEmbedUrl(url);
        if (!embedUrl) return null;
        return {
          key: `youtube-slot-${index + 1}`,
          embedUrl,
          title: `Agilam Yoga Centre Activity Video ${index + 1}`,
        };
      })
      .filter((v): v is { key: string; embedUrl: string; title: string } => Boolean(v));
  }, [settings?.homepage_youtube_url_1, settings?.homepage_youtube_url_2]);

  // 13 curated photos for the homepage Sticky Scroll Photo Gallery (5 left + 3 sticky center + 5 right)
  const stickyGalleryPhotos = useMemo<StickyScrollPhoto[]>(
    () =>
      gallery.slice(0, 13).map((item, idx) => ({
        id: item.id,
        src: resolveMediaUrl(item.url),
        alt: item.alt_text || item.title || `Agilam Yoga Centre activity ${idx + 1}`,
        title: item.title,
      })),
    [gallery],
  );

  const lightboxItems = useMemo<LightboxImageItem[]>(
    () =>
      gallery.slice(0, 13).map((item, idx) => ({
        id: item.id,
        title: item.title || `Agilam Yoga Centre Photo ${idx + 1}`,
        caption: item.caption || undefined,
        category: item.category || undefined,
        url: item.url,
      })),
    [gallery],
  );

  const featuredAchievements = useMemo(() => {
    const byYear = new Map<number, (typeof achievements)[number]>();
    for (const ach of achievements) {
      if (!byYear.has(ach.year)) {
        byYear.set(ach.year, ach);
      }
    }
    return Array.from(byYear.values()).sort((a, b) => a.year - b.year).slice(0, 7);
  }, [achievements]);

  const timeline02Items = useMemo<TimelineItem[] | undefined>(() => {
    if (featuredAchievements.length === 0) return undefined;
    return featuredAchievements.map((ach, idx) => {
      const fallbackPhoto = gallery[idx] ? resolveMediaUrl(gallery[idx].url) : '';
      const certImg = ach.certificate_image ? resolveMediaUrl(ach.certificate_image.url) : '';
      return {
        year: String(ach.year),
        title: ach.title,
        description: ach.description,
        badge: ach.location ? `${ach.category} · ${ach.location}` : ach.category,
        image:
          certImg ||
          fallbackPhoto ||
          '/uploads/custom/1796486438983-5d014e56d38e-8840.jpg',
        link: '/achievements',
      };
    });
  }, [featuredAchievements, gallery]);

  const whatsappNumber =
    settings?.contact_whatsapp || founder?.whatsapp_number || settings?.contact_phone || '';
  const whatsappUrl = buildPublicWhatsAppLink(
    whatsappNumber,
    'Hello Agilam Yoga Centre, I would like to learn more about your classes and book a session.',
  );

  const orgJsonLd = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'SportsActivityLocation',
      name: 'Agilam Yoga Centre',
      description:
        'Holistic training centre in Ariyalur, Tamil Nadu offering Yoga Training, traditional Silambam, Thirukkural Learning, Handwriting Development, and Western Keyboard Training.',
      url: typeof window !== 'undefined' ? window.location.origin : 'https://www.agilamyogacentre.in',
      ...(settings?.contact_phone && settings.contact_phone !== 'Phone number to be updated'
        ? { telephone: settings.contact_phone }
        : {}),
      address: {
        '@type': 'PostalAddress',
        streetAddress:
          'Government Arts and Science, Jeeva Nandan Complex, College Road, Rajaji Nagar-2, Kamarajar Nagar',
        addressLocality: 'Ariyalur',
        addressRegion: 'Tamil Nadu',
        postalCode: '621713',
        addressCountry: 'IN',
      },
      ...(founder?.full_name
        ? {
            founder: {
              '@type': 'Person',
              name: founder.full_name,
            },
          }
        : {}),
    }),
    [founder?.full_name, settings?.contact_phone],
  );

  if (loading && !data) {
    return (
      <div className="w-full px-4 py-24 text-center sm:px-8 lg:px-12 xl:px-16">
        <LotusMark className="mx-auto h-10 w-10 animate-pulse text-[#00843D]" />
        <p className="mt-4 text-base text-[#1E3A2A]/80">Preparing your sanctuary...</p>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="w-full px-4 py-20 text-center sm:px-8 lg:px-12 xl:px-16">
        <p className="rounded-2xl bg-[#FFFFFF] p-6 text-base text-[#1E3A2A] shadow-sm">
          {error}
        </p>
      </div>
    );
  }

  const aboutImage =
    (settings?.about_images || []).find((img) => !img.is_placeholder) ||
    (settings?.intro_image && !settings.intro_image.is_placeholder ? settings.intro_image : null) ||
    gallery[0] ||
    null;

  const founderPhoto = founder?.photo;
  const founderInstagram = founder?.instagram_url || settings?.contact_instagram || '';
  const isFounderInstaUrl =
    founderInstagram.startsWith('http://') || founderInstagram.startsWith('https://');

  const aboutPillars = [
    {
      title: 'Our Story',
      icon: BookOpen,
      text:
        settings?.about_story ||
        'Rooted in Ariyalur, Tamil Nadu, Agilam Yoga Centre brings together traditional Indian bodily discipline, contemplative breathwork, and creative expression under one calm roof.',
    },
    {
      title: 'Our Mission',
      icon: Compass,
      text:
        settings?.about_mission ||
        'Promoting traditional knowledge, discipline and holistic development through structured training, patience, and respect for traditional Indian wellness.',
    },
    {
      title: 'Our Vision',
      icon: Eye,
      text:
        settings?.about_vision ||
        'Creating a learning environment where children and adults can develop their skills, confidence and character.',
    },
  ];

  return (
    <div className="overflow-x-clip">
      <SeoHead
        title="Agilam Yoga Centre | Yoga, Silambam, Thirukkural, Handwriting & Keyboard in Ariyalur"
        description="Agilam Yoga Centre in Ariyalur, Tamil Nadu — holistic training in Yoga, traditional Silambam, Thirukkural Learning, Handwriting Development, and Western Keyboard guided by Founder Hariprasath."
        canonicalPath="/"
        jsonLd={orgJsonLd}
      />

      {/* 1. HERO SECTION */}
      <HeroSlider slides={data?.slides || []} fallbackSettings={settings} />

      {/* 2. ABOUT AGILAM YOGA CENTRE */}
      <section className="bg-[#FFFFFF] py-12 sm:py-16" aria-labelledby="home-about-heading">
        <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.5 }}
              className="lg:col-span-5"
            >
              <div className="overflow-hidden rounded-3xl bg-[#FFF8E5] shadow-md">
                {aboutImage ? (
                  <img
                    src={resolveMediaAssetUrl(aboutImage)}
                    alt={aboutImage.alt_text || 'Agilam Yoga Centre sanctuary'}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[4/3] w-full object-cover object-center transition-transform duration-500 hover:scale-[1.02] lg:aspect-[5/4]"
                  />
                ) : (
                  <div className="flex aspect-[4/3] items-center justify-center bg-[#FFD34E]/25 text-base text-[#1E3A2A]">
                    Agilam Yoga Centre · Ariyalur
                  </div>
                )}
              </div>
            </motion.div>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.5, delay: 0.08 }}
              className="space-y-6 lg:col-span-7"
            >
              <div>
                <span className="inline-block rounded-full bg-[#FFD34E]/45 px-4 py-1 text-sm font-semibold uppercase tracking-[0.16em] text-[#075B32]">
                  About Agilam Yoga Centre
                </span>
                <h2 id="home-about-heading" className="heading-section mt-3 text-[#075B32]">
                  A Centre for Traditional Learning and Personal Growth
                </h2>
                <p className="mt-3 text-fluid-body leading-relaxed text-[#1E3A2A]/90">
                  Agilam Yoga Centre is an educational and training institution dedicated to
                  promoting traditional Indian practices, physical wellness, cultural knowledge and
                  creative development.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {aboutPillars.map((pillar) => {
                  const Icon = pillar.icon;
                  return (
                    <div
                      key={pillar.title}
                      className="flex items-start gap-4 rounded-2xl bg-[#FFF8E5] p-5 shadow-sm"
                    >
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#00843D] text-[#FFD34E]">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-serif-display text-xl font-semibold text-[#075B32] sm:text-2xl">
                          {pillar.title}
                        </h3>
                        <p className="mt-1 text-base leading-relaxed text-[#1E3A2A]/90">
                          {pillar.text}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="pt-1">
                <Link
                  to="/about"
                  className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#00843D] px-7 py-3 text-base font-semibold text-[#FFFFFF] shadow-sm transition-colors hover:bg-[#075B32]"
                >
                  <span>{settings?.intro_cta_text || 'About Agilam'}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 3. OUR CORE PROGRAMS */}
      <section className="bg-[#FFF8E5] py-12 sm:py-16" aria-labelledby="home-programs-heading">
        <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-3xl">
              <span className="inline-block rounded-full bg-[#FFD34E]/45 px-4 py-1 text-sm font-semibold uppercase tracking-[0.16em] text-[#075B32]">
                Our Core Programs
              </span>
              <h2 id="home-programs-heading" className="heading-section mt-2 text-[#075B32]">
                Explore Our Learning Programs
              </h2>
              <p className="mt-2 text-fluid-body text-[#1E3A2A]/85">
                Discover a range of traditional disciplines and structured learning programs
                designed for children and adults.
              </p>
            </div>
            <Link
              to="/programs"
              className="inline-flex items-center gap-2 text-base font-semibold text-[#075B32] underline decoration-[#FFD34E] decoration-2 underline-offset-4 hover:text-[#00843D]"
            >
              <span>View All Programs</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-6">
            {corePrograms.map((program, idx) => (
              <motion.article
                key={program.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.45, delay: idx * 0.05 }}
                className={`group flex flex-col overflow-hidden rounded-3xl bg-[#FFFFFF] shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${
                  idx < 3 ? 'lg:col-span-2' : 'lg:col-span-3'
                }`}
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-[#FFF8E5]">
                  {program.main_image ? (
                    <img
                      src={resolveMediaUrl(program.main_image.url)}
                      alt={program.main_image.alt_text || program.name}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm text-[#1E3A2A]/70">
                      Program photo
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <h3 className="heading-card text-[#075B32]">{program.name}</h3>
                  {program.tamil_name && (
                    <p className="font-tamil mt-1 text-sm font-medium text-[#00843D]">
                      {program.tamil_name}
                    </p>
                  )}
                  <p className="mt-3 flex-1 text-base leading-relaxed text-[#1E3A2A]/90">
                    {program.short_description}
                  </p>
                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <Link
                      to={`/programs#${program.slug}`}
                      className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full bg-[#FFF8E5] px-5 py-2.5 text-sm font-semibold text-[#075B32] transition-colors hover:bg-[#FFD34E]/60"
                    >
                      Learn More
                    </Link>
                    {program.booking_enabled !== false && (
                      <Link
                        to={`/contact?program=${encodeURIComponent(program.id)}#booking`}
                        className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full bg-[#00843D] px-5 py-2.5 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#075B32]"
                      >
                        Book a Class
                      </Link>
                    )}
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. MEET OUR FOUNDER (Borderless) */}
      {founder && (
        <section className="bg-[#FFD34E]/20 py-12 sm:py-16" aria-labelledby="home-founder-heading">
          <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.5 }}
                className="lg:col-span-4"
              >
                <div className="relative mx-auto max-w-md overflow-hidden rounded-[2rem] bg-[#FFFFFF] shadow-xl lg:max-w-none">
                  {founderPhoto ? (
                    <img
                      src={`${resolveMediaUrl(founderPhoto.url)}?v=${encodeURIComponent(founderPhoto.updated_at)}`}
                      alt={founderPhoto.alt_text || `${founder.full_name} ${founder.credentials}`}
                      loading="lazy"
                      decoding="async"
                      className="aspect-[3/4] w-full object-cover object-top"
                    />
                  ) : (
                    <div className="flex aspect-[3/4] flex-col items-center justify-center bg-[#FFF8E5] p-6 text-center">
                      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#00843D] text-[#FFD34E]">
                        <LotusMark className="h-9 w-9" />
                      </div>
                      <p className="font-serif-display mt-4 text-2xl font-semibold text-[#075B32]">
                        {founder.full_name}
                      </p>
                      {founder.credentials && (
                        <p className="mt-1 text-sm font-medium text-[#00843D]">
                          {founder.credentials}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </motion.div>

              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.5, delay: 0.08 }}
                className="space-y-6 lg:col-span-8"
              >
                <span className="inline-flex items-center gap-2 text-base font-semibold uppercase tracking-[0.18em] text-[#00843D]">
                  <UserCheck className="h-5 w-5 text-[#00843D]" />
                  <span>Meet the Founder</span>
                </span>

                <div>
                  <h2 id="home-founder-heading" className="heading-section text-[#075B32]">
                    {founder.full_name}{' '}
                    <span className="text-2xl font-normal text-[#00843D] sm:text-3xl">
                      {founder.credentials}
                    </span>
                  </h2>
                  <p className="mt-1.5 text-lg font-semibold tracking-wide text-[#00843D]">
                    Founder &amp; Chief Instructor – Agilam Yoga Centre
                  </p>
                  <p className="mt-3 text-fluid-body leading-relaxed text-[#1E3A2A]/90">
                    A multidisciplinary educator and practitioner dedicated to traditional learning,
                    physical discipline, artistic development and holistic education. With
                    extensive experience in yoga, Silambam, fine arts and Western keyboard music,
                    he brings diverse knowledge and practical expertise to the learning
                    environment.
                  </p>
                  {founder.short_bio && (
                    <p className="mt-2.5 text-base leading-relaxed text-[#1E3A2A]/85 sm:text-lg">
                      {founder.short_bio}
                    </p>
                  )}
                </div>

                {/* Experience Statistics — borderless CountingNumber typography */}
                <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
                  {founder.experience_items.map((item) => (
                    <div key={item.discipline} className="py-2 text-center sm:text-left">
                      <div className="font-serif-display text-4xl font-semibold text-[#00843D] sm:text-5xl">
                        <CountingNumber target={item.numeric_years} />
                        {item.suffix}{' '}
                        <span className="text-xl font-medium sm:text-2xl">Years</span>
                      </div>
                      <p className="mt-1.5 text-base font-semibold text-[#075B32] sm:text-lg">
                        {item.discipline}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <Link
                    to="/about#founder"
                    className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#00843D] px-7 py-3 text-base font-semibold text-[#FFFFFF] transition-colors hover:bg-[#075B32]"
                  >
                    <span>View Full Profile</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>

                  {isFounderInstaUrl ? (
                    <a
                      href={founderInstagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-12 items-center gap-2 px-3 py-2 text-base font-semibold text-[#075B32] transition-colors hover:text-[#00843D]"
                    >
                      <Instagram className="h-5 w-5 text-[#00843D]" />
                      <span>Instagram</span>
                    </a>
                  ) : (
                    <span className="inline-flex min-h-12 items-center gap-2 px-3 py-2 text-base text-[#1E3A2A]/80">
                      <Instagram className="h-5 w-5 text-[#00843D]" />
                      <span>{founderInstagram || 'Instagram link to be updated'}</span>
                    </span>
                  )}

                  {whatsappUrl ? (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-12 items-center gap-2 px-3 py-2 text-base font-semibold text-[#075B32] transition-colors hover:text-[#00843D]"
                    >
                      <MessageCircle className="h-5 w-5 text-[#00843D]" />
                      <span>WhatsApp</span>
                    </a>
                  ) : (
                    <span className="inline-flex min-h-12 items-center gap-2 px-3 py-2 text-base text-[#1E3A2A]/80">
                      <Phone className="h-5 w-5 text-[#00843D]" />
                      <span>{founder.phone || 'Phone number to be updated'}</span>
                    </span>
                  )}
                </div>
              </motion.div>
            </div>
          </div>
        </section>
      )}

      {/* 5. FOUNDER'S ACHIEVEMENTS & RECOGNITIONS (Timeline02 Interactive Section) */}
      <section className="bg-[#FFFFFF] py-12 sm:py-16" aria-labelledby="home-achievements-heading">
        <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="mx-auto mb-10 max-w-3xl text-center">
            <span className="inline-block text-sm font-semibold uppercase tracking-[0.18em] text-[#00843D]">
              Founder&apos;s Achievements &amp; Recognitions
            </span>
            <h2 id="home-achievements-heading" className="heading-section mt-2 text-[#075B32]">
              A Journey of Dedication and Recognition
            </h2>
            <KolamDivider />
          </div>

          <Timeline02 items={timeline02Items} autoPlayMs={5000} />
        </div>
      </section>

      {/* 6. PHOTO GALLERY (Sticky Scroll 3-Column Showcase) */}
      <section className="bg-[#FFF8E5] py-12 sm:py-16" aria-labelledby="home-gallery-heading">
        <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-3xl">
              <span className="inline-block text-sm font-semibold uppercase tracking-[0.18em] text-[#00843D]">
                Photo Gallery
              </span>
              <h2 id="home-gallery-heading" className="heading-section mt-2 text-[#075B32]">
                Our Activities &amp; Achievements
              </h2>
              <p className="mt-2 text-fluid-body text-[#1E3A2A]/85">
                Explore memorable moments, student participation, training sessions, events and
                achievements at Agilam Yoga Centre.
              </p>
            </div>

            <Link
              to="/gallery"
              className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full bg-[#00843D] px-7 py-3 text-base font-semibold text-[#FFFFFF] shadow-sm transition-colors hover:bg-[#075B32]"
            >
              <span>View All Photos ({gallery.length})</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="mt-8 w-full px-4 sm:px-8 lg:px-12 xl:px-16">
          {stickyGalleryPhotos.length === 0 ? (
            <div className="rounded-3xl bg-[#FFFFFF] p-10 text-center text-base text-[#1E3A2A]/80 shadow-sm">
              Photos uploaded in the Admin Gallery will appear here automatically.
            </div>
          ) : (
            <StickyScrollGallery
              images={stickyGalleryPhotos}
              onSelectPhoto={(_, index) => setLightboxIdx(index)}
            />
          )}
        </div>
      </section>

      {/* 7. VIDEO HIGHLIGHTS */}
      {youtubeVideos.length > 0 && (
        <section
          className="bg-[#FFFFFF] py-12 sm:py-16"
          aria-labelledby="home-youtube-heading"
        >
          <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
            <div className="mx-auto max-w-3xl text-center">
              <span className="inline-block text-sm font-semibold uppercase tracking-[0.18em] text-[#00843D]">
                Video Highlights
              </span>
              <h2 id="home-youtube-heading" className="heading-section mt-2 text-[#075B32]">
                Watch Our Activities
              </h2>
              <p className="mt-2 text-fluid-body text-[#1E3A2A]/85">
                Discover the experiences, activities and special moments of Agilam Yoga Centre
                through our video collection.
              </p>
            </div>

            <div
              className={`mt-9 grid grid-cols-1 gap-6 ${
                youtubeVideos.length === 1 ? 'mx-auto max-w-4xl' : 'md:grid-cols-2'
              }`}
            >
              {youtubeVideos.map((video) => (
                <motion.div
                  key={video.key}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: prefersReducedMotion ? 0 : 0.45 }}
                  className="overflow-hidden rounded-3xl bg-[#FFF8E5] p-3 shadow-sm"
                >
                  <div className="aspect-video w-full overflow-hidden rounded-2xl bg-[#075B32]/10">
                    <iframe
                      src={video.embedUrl}
                      title={video.title}
                      loading="lazy"
                      allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      referrerPolicy="strict-origin-when-cross-origin"
                      allowFullScreen
                      className="h-full w-full border-0"
                    />
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 8. CENTRE FACILITIES (Borderless text) */}
      <section className="bg-[#FFF8E5] py-12 sm:py-16" aria-labelledby="home-facilities-heading">
        <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-block text-sm font-semibold uppercase tracking-[0.18em] text-[#00843D]">
              Centre Facilities
            </span>
            <h2 id="home-facilities-heading" className="heading-section mt-2 text-[#075B32]">
              A Safe, Comfortable &amp; Well-Equipped Centre
            </h2>
            <p className="mt-3 text-fluid-body leading-relaxed text-[#1E3A2A]/90">
              Agilam Yoga Centre is thoughtfully equipped with clean, comfortable and secure
              facilities to ensure students, children and parents feel at ease during every
              session.
            </p>
          </div>

          <div className="mt-8">
            <RoadmapCard
              items={CENTRE_FACILITIES.map((facility) => {
                const Icon = facility.icon;
                const displayLabel = facility.label === 'AC' ? 'Air Conditioning' : facility.label;
                return {
                  quarter: 'Facility',
                  title: displayLabel,
                  description: facility.detail,
                  status: 'done',
                  icon: <Icon className="h-7 w-7" />,
                };
              })}
            />
          </div>
        </div>
      </section>

      {/* 9. TRUST & REGISTRATION INFORMATION */}
      <section className="bg-[#FFFFFF] py-10 sm:py-12" aria-labelledby="home-trust-heading">
        <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="flex flex-col items-center justify-between gap-6 rounded-3xl bg-[#FFF8E5] px-6 py-7 shadow-sm sm:px-10 md:flex-row">
            <div className="flex items-center gap-4 text-center md:text-left">
              <div className="hidden h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-[#00843D] p-3 text-[#FFD34E] sm:flex">
                <ShieldCheck className="h-7 w-7" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#00843D]">
                  Institutional Credibility
                </p>
                <h2
                  id="home-trust-heading"
                  className="font-serif-display text-2xl font-semibold text-[#075B32] sm:text-3xl"
                >
                  Registered by Agilam Charitable Trust
                </h2>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-6">
              <div className="text-center">
                <p className="text-xs font-medium uppercase tracking-wider text-[#1E3A2A]/75">
                  Trust Registration Number
                </p>
                <p className="mt-0.5 select-all font-mono text-base font-semibold text-[#075B32]">
                  BK 4/16/2019
                </p>
              </div>
              <div className="text-center">
                <p className="text-xs font-medium uppercase tracking-wider text-[#1E3A2A]/75">
                  NGO ID
                </p>
                <p className="mt-0.5 select-all font-mono text-base font-semibold text-[#075B32]">
                  TN/2022/0314258
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 10. FINAL CALL TO ACTION */}
      <section className="relative overflow-hidden bg-[#FFF8E5] py-12 text-[#075B32] sm:py-16">
        <BotanicalCorner className="pointer-events-none absolute -left-6 top-2 h-28 w-28 text-[#00843D]/15 sm:h-40 sm:w-40" />
        <BotanicalCorner className="pointer-events-none absolute -right-6 bottom-0 h-28 w-28 rotate-180 text-[#00843D]/15 sm:h-40 sm:w-40" />
        <div className="relative w-full px-4 text-center sm:px-8 lg:px-12 xl:px-16">
          <LotusMark className="mx-auto h-8 w-8 text-[#00843D]" />
          <h2 className="font-serif-display mt-3 text-3xl font-semibold text-[#075B32] sm:text-5xl">
            {settings?.cta_heading || 'Begin Your Journey With Agilam.'}
          </h2>
          <p className="mx-auto mt-3 max-w-3xl text-fluid-body leading-relaxed text-[#1E3A2A]/85">
            Discover the power of movement, discipline, creativity and traditional wisdom. Join
            Agilam Yoga Centre and begin your journey of learning and personal growth.
          </p>

          <div className="mt-7 flex flex-col justify-center gap-3.5 sm:flex-row">
            <Link
              to="/contact#booking"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#00843D] px-8 py-3.5 text-base font-semibold text-[#FFFFFF] shadow-sm transition-colors hover:bg-[#075B32]"
            >
              <Calendar className="h-5 w-5 text-[#FFD34E]" />
              <span>{settings?.cta_primary_text || 'Book Your First Class'}</span>
            </Link>

            {whatsappUrl ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#FFD34E] px-8 py-3.5 text-base font-semibold text-[#075B32] shadow-sm transition-colors hover:bg-[#FFFFFF]"
              >
                <MessageCircle className="h-5 w-5 text-[#075B32]" />
                <span>{settings?.cta_whatsapp_text || 'Chat on WhatsApp'}</span>
              </a>
            ) : (
              <Link
                to="/contact"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#FFD34E] px-8 py-3.5 text-base font-semibold text-[#075B32] shadow-sm transition-colors hover:bg-[#FFFFFF]"
              >
                <MessageCircle className="h-5 w-5 text-[#075B32]" />
                <span>{settings?.cta_whatsapp_text || 'Chat on WhatsApp'}</span>
              </Link>
            )}
          </div>
        </div>
      </section>

      <ImageLightbox
        items={lightboxItems}
        activeIndex={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onNavigate={(nextIdx) => setLightboxIdx(nextIdx)}
      />
    </div>
  );
}
