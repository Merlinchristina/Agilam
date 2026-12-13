import * as React from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { sanitizeSafeHref } from '@/lib/url';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// At least 44 px tall wherever a finger taps it
const tap =
  'max-md:inline-flex max-md:min-h-11 max-md:items-center pointer-coarse:inline-flex pointer-coarse:min-h-11 pointer-coarse:items-center';
const serif = 'var(--font-display, "Cormorant Garamond", ui-serif, Georgia, serif)';

export type FooterLink = {
  label: string;
  href: string;
  icon?: React.ReactNode;
};

export type FooterColumn = {
  title: string;
  iconOnly?: boolean;
  links: FooterLink[];
};

export interface WordmarkFooterProps extends React.HTMLAttributes<HTMLElement> {
  /** The product name: the wordmark top left and the large name at the bottom. */
  name: string;
  /** The name in the © line. */
  legalName?: string;
  year: number;
  description?: string;
  email?: string;
  /** A short status line next to a green dot, such as "Ariyalur, Tamil Nadu". */
  status?: string;
  /** What screen readers call the footer navigation. */
  navLabel?: string;
  columns: FooterColumn[];
  /** A small link at the end of the bottom line. */
  credit?: { label: string; href: string };
}

function FooterLinkItem({
  href,
  label,
  icon,
  iconOnly,
  className,
}: {
  href: string;
  label: string;
  icon?: React.ReactNode;
  iconOnly?: boolean;
  className?: string;
}) {
  const safeHref = sanitizeSafeHref(href, '#');
  const content = iconOnly && icon ? icon : label;
  const ariaProps = iconOnly ? { 'aria-label': label, title: label } : {};

  if (safeHref.startsWith('/')) {
    return (
      <Link to={safeHref} className={className} {...ariaProps}>
        {content}
      </Link>
    );
  }
  const isExternal = safeHref.startsWith('http://') || safeHref.startsWith('https://');
  return (
    <a
      href={safeHref}
      {...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className={className}
      {...ariaProps}
    >
      {content}
    </a>
  );
}

/**
 * A footer with a short description, link columns that fold on phones, and the brand wordmark set large,
 * fading into the background.
 */
export function WordmarkFooter({
  name,
  legalName,
  year,
  description,
  email,
  status,
  navLabel = 'Footer',
  columns,
  credit,
  className,
  style,
  ...props
}: WordmarkFooterProps) {
  return (
    <footer
      className={cn(
        'relative overflow-hidden bg-[var(--background,#075B32)] pb-[env(safe-area-inset-bottom)] italic text-[var(--foreground,#FFF8E5)]',
        className,
      )}
      style={
        {
          '--color-primary': '#FFD34E',
          '--font-display': '"Cormorant Garamond", "Noto Sans Tamil", Georgia, serif',
          ...style,
        } as React.CSSProperties
      }
      {...props}
    >
      <div className="grid w-full gap-10 px-4 pb-10 pt-14 max-md:gap-6 max-md:pb-6 max-md:pt-10 sm:px-8 md:grid-cols-12 lg:px-12 xl:px-16">
        <div className="md:col-span-5">
          <span
            className="block text-4xl leading-none tracking-[-0.02em] text-[#FFF8E5] sm:text-5xl"
            style={{ fontFamily: serif, fontWeight: 600 }}
          >
            {name}
          </span>
          {description && (
            <p className="mt-4 max-w-lg text-base leading-relaxed text-[#FFF8E5]/90 sm:text-lg">
              {description}
            </p>
          )}
          {status && (
            <p className="mt-5 inline-flex items-center gap-2.5 text-base font-medium text-[#FFD34E] sm:text-lg">
              <span className="size-2.5 rounded-full bg-emerald-400" aria-hidden="true" />
              {status}
            </p>
          )}
        </div>

        <nav
          aria-label={navLabel}
          className="grid grid-cols-2 gap-8 max-md:hidden md:col-span-7 lg:grid-cols-3"
        >
          {columns.map((col) => (
            <div key={col.title}>
              <p className="font-mono text-sm font-semibold uppercase tracking-[0.16em] text-[#FFD34E] sm:text-base">
                {col.title}
              </p>
              {col.iconOnly ? (
                <ul className="mt-4 flex flex-wrap items-center gap-3.5">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <FooterLinkItem
                        href={l.href}
                        label={l.label}
                        icon={l.icon}
                        iconOnly
                        className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#00843D] text-[#FFD34E] shadow-sm transition-all duration-200 hover:scale-105 hover:bg-[#FFD34E] hover:text-[#075B32]"
                      />
                    </li>
                  ))}
                </ul>
              ) : (
                <ul className="mt-4 grid gap-2.5 pointer-coarse:mt-2 pointer-coarse:gap-0">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <FooterLinkItem
                        href={l.href}
                        label={l.label}
                        className={cn(
                          'text-base text-[#FFF8E5]/90 transition-colors hover:text-[#FFD34E] sm:text-lg',
                          tap,
                        )}
                      />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </nav>

        {/* Phones: each column folds away; tap a heading to open it */}
        <nav aria-label={navLabel} className="-mx-2 grid gap-1 md:hidden">
          {columns.map((col) => (
            <details key={col.title} className="group rounded-2xl open:bg-[#FFF8E5]/[0.06]">
              <summary className="flex h-14 cursor-pointer list-none items-center justify-between px-4 [&::-webkit-details-marker]:hidden">
                <span className="font-mono text-base font-semibold uppercase tracking-[0.14em] text-[#FFD34E]">
                  {col.title}
                </span>
                <Plus
                  className="size-4 text-[#FFD34E]/80 transition-transform duration-300 group-open:rotate-45 motion-reduce:transition-none"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </summary>
              {col.iconOnly ? (
                <ul className="flex flex-wrap gap-3.5 px-4 pb-4 pt-1">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <FooterLinkItem
                        href={l.href}
                        label={l.label}
                        icon={l.icon}
                        iconOnly
                        className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#00843D] text-[#FFD34E] shadow-sm transition-colors hover:bg-[#FFD34E] hover:text-[#075B32]"
                      />
                    </li>
                  ))}
                </ul>
              ) : (
                <ul className="px-4 pb-3">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <FooterLinkItem
                        href={l.href}
                        label={l.label}
                        className="block py-3 text-lg text-[#FFF8E5]/90 hover:text-[#FFD34E]"
                      />
                    </li>
                  ))}
                </ul>
              )}
            </details>
          ))}
        </nav>
      </div>

      <div className="flex w-full flex-col gap-2 px-4 pb-6 text-sm text-[#FFF8E5]/85 sm:flex-row sm:items-center sm:gap-6 sm:px-8 sm:text-base lg:px-12 xl:px-16">
        <p className="font-mono tabular-nums">
          © {year} {legalName ?? name}
        </p>
        {email && (
          <a href={`mailto:${email}`} className={cn('hover:text-[#FFD34E]', tap)}>
            {email}
          </a>
        )}
        {credit && (
          <FooterLinkItem
            href={credit.href}
            label={credit.label}
            className={cn('hover:text-[#FFD34E] sm:ml-auto', tap)}
          />
        )}
      </div>

      {/* The brand name, set large and fading into the background */}
      <p
        aria-hidden="true"
        className="pointer-events-none -mb-[0.18em] select-none text-center text-[clamp(84px,23vw,360px)] leading-[0.9] tracking-[-0.04em] text-transparent [background-clip:text] [-webkit-background-clip:text] [background-image:linear-gradient(to_bottom,color-mix(in_oklab,var(--color-primary)_32%,transparent),transparent_85%)] max-md:text-[26vw]"
        style={{ fontFamily: serif, fontWeight: 500 }}
      >
        {name}
      </p>
    </footer>
  );
}

export default WordmarkFooter;
