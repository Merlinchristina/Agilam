import { CalendarCheck, Instagram, MapPin, MessageCircle } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { buildPublicWhatsAppLink } from '../lib/api';
import { WordmarkFooter, type FooterColumn, type FooterLink } from './ui/wordmark-footer';

const FALLBACK_PROGRAMS = [
  { id: 'prog-yoga-training', slug: 'yoga-training', name: 'Yoga Training' },
  { id: 'prog-silambam-training', slug: 'silambam-training', name: 'Silambam Training' },
  { id: 'prog-thirukkural-learning', slug: 'thirukkural-learning', name: 'Thirukkural Learning' },
  { id: 'prog-handwriting-development', slug: 'handwriting-development', name: 'Handwriting Development' },
  { id: 'prog-western-keyboard-training', slug: 'western-keyboard-training', name: 'Western Keyboard Training' },
];

export function Footer() {
  const { data } = useSiteData();
  const settings = data?.settings;
  const programs = (data?.programs || []).filter((p) => p.program_type !== 'seasonal').slice(0, 5);
  const displayPrograms = programs.length > 0 ? programs : FALLBACK_PROGRAMS;

  const email = data?.founder?.email || settings?.contact_email || 'agilamyogacentreariyalur@gmail.com';
  const instagram = settings?.contact_instagram || data?.founder?.instagram_url || '';
  const whatsappNumber =
    settings?.contact_whatsapp ||
    data?.founder?.whatsapp_number ||
    settings?.contact_phone ||
    '';
  const whatsappUrl = buildPublicWhatsAppLink(
    whatsappNumber,
    'Hello Agilam Yoga Centre, I would like to enquire about joining a class.',
  );
  const mapsUrl =
    settings?.google_maps_directions_url ||
    'https://www.google.com/maps/search/?api=1&query=Agilam+Yoga+Centre+Government+Arts+and+Science+Jeeva+Nandan+Complex+College+Road+Ariyalur+Tamil+Nadu+621713';

  const isInstagramUrl = instagram.startsWith('http://') || instagram.startsWith('https://');

  const connectLinks: FooterLink[] = [
    ...(whatsappUrl
      ? [
          {
            label: `WhatsApp (${whatsappNumber || 'Chat'})`,
            href: whatsappUrl,
            icon: <MessageCircle className="h-5 w-5" />,
          },
        ]
      : [
          {
            label: 'Enquire / Contact',
            href: '/contact',
            icon: <MessageCircle className="h-5 w-5" />,
          },
        ]),
    ...(isInstagramUrl
      ? [
          {
            label: 'Instagram',
            href: instagram,
            icon: <Instagram className="h-5 w-5" />,
          },
        ]
      : []),
    {
      label: 'Directions · Ariyalur',
      href: mapsUrl,
      icon: <MapPin className="h-5 w-5" />,
    },
    {
      label: 'Book a Class',
      href: '/contact#booking',
      icon: <CalendarCheck className="h-5 w-5" />,
    },
  ];

  const columns: FooterColumn[] = [
    {
      title: 'Quick Links',
      links: [
        { label: 'Home', href: '/' },
        { label: 'About Us & Founder', href: '/about' },
        { label: 'Programs', href: '/programs' },
        { label: 'Achievements', href: '/achievements' },
        { label: 'Gallery', href: '/gallery' },
        { label: 'Contact', href: '/contact' },
      ],
    },
    {
      title: 'Our Programs',
      links: displayPrograms.map((p) => ({
        label: p.name,
        href: `/programs#${p.slug}`,
      })),
    },
    {
      title: 'Connect',
      iconOnly: true,
      links: connectLinks,
    },
  ];

  return (
    <WordmarkFooter
      name="Agilam"
      legalName="Agilam Yoga Centre · Trust Reg: BK 4/16/2019 · NGO ID: TN/2022/0314258"
      year={new Date().getFullYear()}
      description={
        settings?.footer_intro ||
        'A peaceful sanctuary in Ariyalur dedicated to Yoga, traditional Silambam, Thirukkural Learning, Handwriting Development, and Western Keyboard training.'
      }
      status="Ariyalur, Tamil Nadu · Admissions Open"
      email={email}
      navLabel="Agilam Yoga Centre Footer"
      columns={columns}
      credit={{ label: 'Registered by Agilam Charitable Trust', href: '/about' }}
    />
  );
}
