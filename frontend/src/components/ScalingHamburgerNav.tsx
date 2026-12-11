import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, CalendarCheck, MapPin, Phone } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { buildPublicWhatsAppLink } from '../lib/api';
import { AcademyLogo } from './AcademyLogo';
import { LotusMark } from './OrnamentMotifs';

const NAV_LINKS = [
  { to: '/', label: 'Home', tamil: 'முகப்பு' },
  { to: '/about', label: 'About', tamil: 'எங்களைப் பற்றி' },
  { to: '/programs', label: 'Programs', tamil: 'பயிற்சிகள்' },
  { to: '/achievements', label: 'Achievements', tamil: 'சாதனைகள்' },
  { to: '/gallery', label: 'Gallery', tamil: 'புகைப்படத் தொகுப்பு' },
  { to: '/contact', label: 'Contact', tamil: 'தொடர்பு கொள்ள' },
];

export function ScalingHamburgerNav() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();
  const { data } = useSiteData();

  const settings = data?.settings;
  const phone = settings?.contact_phone || '+91 7708077807';
  const whatsappNumber =
    settings?.contact_whatsapp || data?.founder?.whatsapp_number || settings?.contact_phone || '';
  const whatsappUrl = buildPublicWhatsAppLink(
    whatsappNumber,
    'Hello Agilam Yoga Centre! I would like to know more about joining a class.',
  );

  // Close menu on route change
  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  // Track scroll for subtle trigger scale/shadow feedback
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Lock body scroll & support Escape key while open
  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen]);

  const curtainTransition = prefersReducedMotion
    ? { duration: 0.01 }
    : { duration: 0.56, ease: [0.22, 1, 0.36, 1] as const };

  return (
    <>
      {/* Floating Scaling Hamburger Trigger (fixed top-right, no navbar bar) */}
      <div className="fixed right-4 top-4 z-[60] sm:right-7 sm:top-6">
        <motion.button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          initial={false}
          animate={{
            scale: isOpen ? 1.04 : scrolled ? 0.94 : 1,
          }}
          whileHover={prefersReducedMotion ? undefined : { scale: 1.1 }}
          whileTap={prefersReducedMotion ? undefined : { scale: 0.88 }}
          transition={{ type: 'spring', stiffness: 380, damping: 24 }}
          aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={isOpen}
          aria-controls="scaling-hamburger-menu"
          className={`group relative flex h-[52px] w-[52px] items-center justify-center rounded-full border-2 transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD34E] focus-visible:ring-offset-2 sm:h-14 sm:w-14 ${
            isOpen
              ? 'border-[#FFD34E] bg-[#FFF8E5] text-[#075B32] shadow-xl shadow-black/25'
              : 'border-[#FFD34E]/80 bg-[#075B32] text-[#FFF8E5] shadow-lg shadow-[#075B32]/30 hover:bg-[#00843D]'
          }`}
        >
          {/* Subtle expanding halo on hover */}
          {!isOpen && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full border border-[#FFD34E]/50 opacity-0 transition-all duration-300 group-hover:scale-125 group-hover:opacity-100"
            />
          )}

          {/* Morphing 3-bar Hamburger -> X */}
          <span className="relative flex h-5 w-6 flex-col items-center justify-center">
            <motion.span
              animate={
                isOpen
                  ? { rotate: 45, y: 0, scaleX: 1 }
                  : { rotate: 0, y: -6, scaleX: 1 }
              }
              transition={{ duration: prefersReducedMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="absolute h-0.5 w-6 rounded-full bg-current"
            />
            <motion.span
              animate={
                isOpen
                  ? { opacity: 0, scaleX: 0 }
                  : { opacity: 1, scaleX: 0.82 }
              }
              transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
              className="absolute right-0 h-0.5 w-6 origin-right rounded-full bg-[#FFD34E]"
            />
            <motion.span
              animate={
                isOpen
                  ? { rotate: -45, y: 0, scaleX: 1 }
                  : { rotate: 0, y: 6, scaleX: 1 }
              }
              transition={{ duration: prefersReducedMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="absolute h-0.5 w-6 rounded-full bg-current"
            />
          </span>
        </motion.button>
      </div>

      {/* Scaling Radial Backdrop & Fullscreen Navigation Overlay */}
      <AnimatePresence>
        {isOpen && (
          <div
            id="scaling-hamburger-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site Navigation"
            className="fixed inset-0 z-50 overflow-hidden"
          >
            {/* Outer Golden Accent Wave Circle scaling from button */}
            <motion.div
              aria-hidden="true"
              initial={prefersReducedMotion ? { opacity: 0 } : { scale: 0 }}
              animate={prefersReducedMotion ? { opacity: 1 } : { scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { scale: 0 }}
              transition={curtainTransition}
              className="pointer-events-none fixed right-[42px] top-[42px] h-[310vmax] w-[310vmax] -mr-[155vmax] -mt-[155vmax] rounded-full bg-[#FFD34E]/90 sm:right-[56px] sm:top-[52px]"
            />

            {/* Main Deep Forest Green Scaling Circle */}
            <motion.div
              aria-hidden="true"
              initial={prefersReducedMotion ? { opacity: 0 } : { scale: 0 }}
              animate={prefersReducedMotion ? { opacity: 1 } : { scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { scale: 0 }}
              transition={
                prefersReducedMotion
                  ? { duration: 0.01 }
                  : { duration: 0.58, delay: 0.03, ease: [0.22, 1, 0.36, 1] }
              }
              className="pointer-events-none fixed right-[42px] top-[42px] h-[310vmax] w-[310vmax] -mr-[155vmax] -mt-[155vmax] rounded-full bg-gradient-to-br from-[#075B32] via-[#064E2B] to-[#04391F] sm:right-[56px] sm:top-[52px]"
            />

            {/* Decorative Scaling Watermark Lotus */}
            <motion.div
              aria-hidden="true"
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.7, rotate: -12 }}
              animate={{ opacity: 0.06, scale: 1, rotate: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.8 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.6, delay: 0.12 }}
              className="pointer-events-none fixed -bottom-24 -left-24 text-[#FFD34E]"
            >
              <LotusMark className="h-[26rem] w-[26rem]" />
            </motion.div>

            {/* Interactive Menu Content */}
            <motion.div
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
              transition={{
                duration: prefersReducedMotion ? 0.01 : 0.34,
                delay: prefersReducedMotion ? 0 : 0.14,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="relative z-10 flex h-full w-full flex-col overflow-y-auto px-5 pb-10 pt-5 text-[#FFF8E5] sm:px-10 sm:pt-7"
            >
              {/* Brand Header inside Overlay */}
              <div className="flex w-full items-center justify-between pr-16">
                <Link
                  to="/"
                  onClick={() => setIsOpen(false)}
                  className="group inline-flex items-center gap-3 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD34E]"
                  aria-label="Agilam Yoga Centre Home"
                >
                  <AcademyLogo variant="header" />
                  {settings?.academy_logo?.url && (
                    <div className="leading-tight">
                      <span className="font-serif-display block text-base font-semibold tracking-wider text-[#FFF8E5] sm:text-xl">
                        AGILAM YOGA CENTRE
                      </span>
                      <span className="font-tamil block text-[11px] tracking-wide text-[#FFD34E] sm:text-xs">
                        அகிலம் யோகா மையம் · Ariyalur
                      </span>
                    </div>
                  )}
                </Link>
              </div>

              {/* Main Grid: Staggered Scaling Links + CTA & Info */}
              <div className="my-auto grid w-full grid-cols-1 items-center gap-10 py-8 lg:grid-cols-12 lg:gap-14">
                <nav
                  aria-label="Primary Navigation"
                  className="lg:col-span-7"
                >
                  <p className="mb-4 text-sm font-semibold uppercase tracking-[0.24em] text-[#FFD34E]/85">
                    Explore Agilam
                  </p>
                  <ul className="space-y-1.5 sm:space-y-2">
                    {NAV_LINKS.map((item, idx) => (
                      <motion.li
                        key={item.to}
                        initial={
                          prefersReducedMotion
                            ? false
                            : { opacity: 0, scale: 0.85, y: 18 }
                        }
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={
                          prefersReducedMotion
                            ? undefined
                            : { opacity: 0, scale: 0.9, y: 8 }
                        }
                        transition={{
                          duration: prefersReducedMotion ? 0 : 0.36,
                          delay: prefersReducedMotion ? 0 : 0.16 + idx * 0.045,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                      >
                        <NavLink
                          to={item.to}
                          end={item.to === '/'}
                          onClick={() => setIsOpen(false)}
                          className={({ isActive }) =>
                            `group flex items-baseline justify-between rounded-2xl px-4 py-2.5 transition-colors duration-200 sm:px-5 sm:py-3 ${
                              isActive
                                ? 'bg-[#00843D]/70 text-[#FFD34E]'
                                : 'text-[#FFF8E5]/90 hover:bg-[#00843D]/40 hover:text-[#FFFFFF]'
                            }`
                          }
                        >
                          {({ isActive }) => (
                            <motion.div
                              whileHover={
                                prefersReducedMotion ? undefined : { scale: 1.03, x: 6 }
                              }
                              whileTap={
                                prefersReducedMotion ? undefined : { scale: 0.98 }
                              }
                              transition={{ type: 'spring', stiffness: 400, damping: 26 }}
                              className="flex w-full items-center justify-between gap-4"
                            >
                              <div className="flex items-baseline gap-3.5 sm:gap-5">
                                <span
                                  className={`font-mono text-xs tracking-widest ${
                                    isActive ? 'text-[#FFD34E]' : 'text-[#FFD34E]/60'
                                  }`}
                                >
                                  0{idx + 1}
                                </span>
                                <span className="font-serif-display text-3xl font-semibold tracking-tight text-current sm:text-5xl">
                                  {item.label}
                                </span>
                                <span className="font-tamil hidden text-sm text-[#FFD34E]/80 sm:inline">
                                  {item.tamil}
                                </span>
                              </div>
                              <ArrowUpRight
                                className={`h-5 w-5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                                  isActive
                                    ? 'text-[#FFD34E]'
                                    : 'text-[#FFD34E]/40 group-hover:text-[#FFD34E]'
                                }`}
                              />
                            </motion.div>
                          )}
                        </NavLink>
                      </motion.li>
                    ))}
                  </ul>
                </nav>

                {/* Right Column: Book a Class Card & Sanctuary Info */}
                <motion.div
                  initial={
                    prefersReducedMotion ? false : { opacity: 0, scale: 0.9, y: 20 }
                  }
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={
                    prefersReducedMotion ? undefined : { opacity: 0, scale: 0.94 }
                  }
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.4,
                    delay: prefersReducedMotion ? 0 : 0.28,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="space-y-5 lg:col-span-5"
                >
                  <div className="rounded-3xl bg-[#00843D]/35 p-6 backdrop-blur-sm sm:p-8">
                    <span className="inline-block rounded-full bg-[#FFD34E]/20 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#FFD34E]">
                      Begin Your Practice
                    </span>
                    <h2 className="font-serif-display mt-3 text-3xl font-semibold text-[#FFFFFF] sm:text-4xl">
                      Book Your First Class
                    </h2>
                    <p className="mt-2.5 text-base leading-relaxed text-[#FFF8E5]/85">
                      Yoga, Silambam, Thirukkural, Handwriting &amp; Western Keyboard training in Ariyalur.
                    </p>

                    <div className="mt-6 flex flex-col gap-3 sm:flex-row lg:flex-col">
                      <motion.div
                        whileHover={prefersReducedMotion ? undefined : { scale: 1.03 }}
                        whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                      >
                        <Link
                          to="/contact#booking"
                          onClick={() => setIsOpen(false)}
                          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#FFD34E] px-6 py-3 text-base font-semibold tracking-wider text-[#075B32] shadow-md transition-colors hover:bg-[#FFF8E5]"
                        >
                          <CalendarCheck className="h-4 w-4 text-[#075B32]" />
                          <span>BOOK A CLASS</span>
                        </Link>
                      </motion.div>

                      {whatsappUrl && (
                        <motion.div
                          whileHover={prefersReducedMotion ? undefined : { scale: 1.03 }}
                          whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                        >
                          <a
                            href={whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#04391F]/65 px-6 py-3 text-base font-semibold text-[#FFF8E5] transition-colors hover:bg-[#FFD34E]/20"
                          >
                            <span>Chat on WhatsApp</span>
                            <ArrowUpRight className="h-4 w-4 text-[#FFD34E]" />
                          </a>
                        </motion.div>
                      )}
                    </div>
                  </div>

                  <div className="space-y-3 rounded-2xl bg-[#04391F]/60 px-6 py-5 text-sm text-[#FFF8E5]/85">
                    <div className="flex items-start gap-2.5">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#FFD34E]" />
                      <p className="leading-relaxed">
                        {settings?.contact_address ||
                          'Agilam Yoga Centre, Jeeva Nandan Complex, College Road, Ariyalur, Tamil Nadu 621713.'}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5">
                      <span className="inline-flex items-center gap-1.5 font-medium text-[#FFF8E5]">
                        <Phone className="h-3.5 w-3.5 text-[#FFD34E]" />
                        <span>{phone}</span>
                      </span>
                      <span className="text-[#FFD34E]/60">·</span>
                      <span className="text-[#FFD34E]/90">
                        Trust Reg: BK 4/16/2019
                      </span>
                    </div>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
