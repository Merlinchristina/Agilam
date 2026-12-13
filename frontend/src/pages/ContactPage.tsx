import { MapPin } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { useSiteData } from '../context/SiteDataContext';
import { buildPublicWhatsAppLink } from '../lib/api';
import { SeoHead } from '../components/SeoHead';
import ContactWithGlobe, { type ContactLinkItem } from '../components/ui/contact-with-globe';

export function ContactPage() {
  const { data } = useSiteData();
  const [searchParams] = useSearchParams();
  const settings = data?.settings;
  const founder = data?.founder;
  const programs = (data?.programs || []).filter((p) => p.booking_enabled !== false);

  const address =
    settings?.contact_address ||
    'Agilam Yoga Centre, Government Arts and Science, Jeeva Nandan Complex, College Road, Rajaji Nagar-2, Kamarajar Nagar, Ariyalur, Tamil Nadu 621713, India.';
  const phone = settings?.contact_phone || '+91 7708077807';
  const telHref = phone.replace(/[^\d+]/g, '');
  const contactEmail = founder?.email || settings?.contact_email || 'agilamyogacentreariyalur@gmail.com';
  const instagram = settings?.contact_instagram || founder?.instagram_url || '';
  const whatsappNumber =
    settings?.contact_whatsapp ||
    founder?.whatsapp_number ||
    settings?.contact_phone ||
    '+91 7708077807';
  const whatsappUrl = buildPublicWhatsAppLink(
    whatsappNumber,
    'Hello Agilam Yoga Centre, I have an enquiry about your programs.',
  );
  const mapsDirectionsUrl =
    settings?.google_maps_directions_url ||
    'https://www.google.com/maps/search/?api=1&query=Agilam+Yoga+Centre+Government+Arts+and+Science+Jeeva+Nandan+Complex+College+Road+Ariyalur+Tamil+Nadu+621713';
  const mapsEmbedUrl =
    settings?.google_maps_embed_url ||
    'https://maps.google.com/maps?q=Agilam+Yoga+Centre,+Ariyalur,+Tamil+Nadu&t=&z=16&ie=UTF8&iwloc=&output=embed';

  const isInstagramUrl = instagram.startsWith('http://') || instagram.startsWith('https://');
  const defaultProgramId = searchParams.get('program') || '';

  const contactLinks: ContactLinkItem[] = [
    ...(contactEmail
      ? [{ type: 'email' as const, label: contactEmail, href: `mailto:${contactEmail}` }]
      : []),
    {
      type: 'phone',
      label: phone,
      href: telHref ? `tel:${telHref}` : undefined,
    },
    ...(whatsappUrl
      ? [{ type: 'whatsapp' as const, label: `WhatsApp · ${whatsappNumber}`, href: whatsappUrl }]
      : []),
    ...(isInstagramUrl
      ? [{ type: 'instagram' as const, label: 'Agilam Instagram', href: instagram }]
      : []),
    {
      type: 'address',
      label: address,
      href: mapsDirectionsUrl,
    },
  ];

  return (
    <div className="bg-[#FFF8E5]">
      <SeoHead
        title="Contact & Book a Class | Agilam Yoga Centre, Ariyalur"
        description="Book a Yoga, Silambam, Thirukkural, Handwriting, or Western Keyboard class or contact Agilam Yoga Centre at College Road, Rajaji Nagar, Ariyalur, Tamil Nadu 621713."
        canonicalPath="/contact"
      />

      {/* Interactive Contact & Class Booking Section with Globe */}
      <ContactWithGlobe
        title="Contact & Class Booking"
        subtitle="Visit & Book · Ariyalur"
        description="Submit your class booking or enquiry below to connect directly with Agilam Yoga Centre via WhatsApp."
        contactLinks={contactLinks}
        programs={programs}
        defaultProgramId={defaultProgramId}
        whatsappNumber={whatsappNumber}
      />

      {/* Full-Width Expanded Location Map (occupies the removed gallery section space) */}
      <section className="w-full bg-[#FFFFFF] py-10 sm:py-14" aria-label="Centre Location Map">
        <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-block rounded-full bg-[#FFD34E]/45 px-4 py-1 text-sm font-semibold uppercase tracking-[0.18em] text-[#075B32]">
                Ariyalur Sanctuary
              </span>
              <h2 className="heading-section mt-2 text-[#075B32]">Find Us on Google Maps</h2>
            </div>

            <a
              href={mapsDirectionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#00843D] px-7 py-3 text-base font-semibold text-[#FFFFFF] shadow-sm transition-colors hover:bg-[#075B32]"
            >
              <MapPin className="h-5 w-5 text-[#FFD34E]" />
              <span>Get Google Maps Directions</span>
            </a>
          </div>

          <div className="overflow-hidden rounded-3xl bg-[#FFF8E5] shadow-lg">
            <iframe
              title="Agilam Yoga Centre Location Map"
              src={mapsEmbedUrl}
              className="h-[340px] w-full border-0 sm:h-[500px] lg:h-[620px]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
