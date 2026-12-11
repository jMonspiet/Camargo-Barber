import { ArrowUpRight } from 'lucide-react';
import {
  EXTERNAL_LINK_ATTRS,
  STUDIO_COPY,
  STUDIO_LINKS,
} from '../utils/studioConfig';

interface EditorialCTAProps {
  tone: 'on-cream' | 'on-espresso';
}

function getEditorialLinkClasses(tone: EditorialCTAProps['tone']): string {
  const base =
    'group inline-flex min-h-[42px] items-center gap-2 border-b pb-1.5 font-sans text-[14px] font-medium tracking-normal transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9A805D] whitespace-nowrap shrink-0';

  if (tone === 'on-espresso') {
    return `${base} border-[#F5EFE6]/40 text-[#F5EFE6] hover:border-[#9A805D] hover:text-[#EFE8DC]`;
  }

  return `${base} border-[#171715]/35 text-[#171715] hover:border-[#9A805D] hover:text-[#40342C]`;
}

export function BookingEditorialLink({
  tone = 'on-cream',
  label = STUDIO_COPY.booking.cta,
}: Partial<EditorialCTAProps> & { label?: string }) {
  return (
    <a
      href={STUDIO_LINKS.booking}
      {...EXTERNAL_LINK_ATTRS}
      className={getEditorialLinkClasses(tone)}
    >
      <span>{label}</span>
      <ArrowUpRight
        aria-hidden="true"
        className="h-3.5 w-3.5 text-[#9A805D] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
        strokeWidth={1.65}
      />
    </a>
  );
}

export function InstagramEditorialLink({
  tone = 'on-espresso',
}: Partial<EditorialCTAProps>) {
  return (
    <a
      href={STUDIO_LINKS.instagram}
      {...EXTERNAL_LINK_ATTRS}
      className={getEditorialLinkClasses(tone)}
    >
      <span>{STUDIO_COPY.instagram.cta}</span>
      <ArrowUpRight
        aria-hidden="true"
        className="h-3.5 w-3.5 text-[#9A805D] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
        strokeWidth={1.65}
      />
    </a>
  );
}
