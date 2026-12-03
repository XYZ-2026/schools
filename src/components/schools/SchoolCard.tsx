'use client';

import React from 'react';
import Image from 'next/image';
import { School } from '@/types/school';
import { useSchool } from '@/context/SchoolContext';
import { MapPin, Bookmark, Check, ArrowUpRight } from 'lucide-react';

const SCHOOL_IMAGES = [
  'https://images.unsplash.com/photo-1541829070764-84a7d30dd3f3?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1592280771190-3e2e4d571952?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1590012314607-cda9d9b699ae?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1577495508048-b635879837f1?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1519452635265-7b1fbfd1e4e0?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=1200&q=80'
];

/** Picks a stock photo from the school's name, so the same school always gets the same one. */
function fallbackImage(schoolName: string): string {
  let hash = 0;
  for (let i = 0; i < schoolName.length; i++) {
    hash = (hash << 5) - hash + schoolName.charCodeAt(i);
    hash |= 0;
  }
  return SCHOOL_IMAGES[Math.abs(hash) % SCHOOL_IMAGES.length];
}

export function getSchoolImage(school: School): string {
  return school.heroImage || fallbackImage(school.schoolName);
}

export default function SchoolCard({ school }: { school: School }) {
  const { isInCompare, toggleCompare, isInShortlist, toggleShortlist, openSchoolModal } = useSchool();
  const comparing = isInCompare(school.slug);
  const shortlisted = isInShortlist(school.slug);
  const imageUrl = getSchoolImage(school);
  const [imgSrc, setImgSrc] = React.useState(imageUrl);

  React.useEffect(() => {
    setImgSrc(imageUrl);
  }, [imageUrl]);

  const openProfile = () => openSchoolModal(school.slug, school);

  const facts = [
    // Plain numbers are rupees; values like "AED 23,350 …" or "Fees upon request" are shown as they are.
    { label: 'Annual fees', value: /^\d/.test(school.approxAnnualFeesInr) ? `₹${school.approxAnnualFeesInr}` : school.approxAnnualFeesInr },
    { label: 'Curriculum', value: school.board },
    { label: 'Grades', value: school.grades },
  ];

  return (
    // The whole card opens the profile on click; keyboard users reach the same action
    // through the school-name button and "View profile".
    <article
      onClick={(e) => {
        if (!(e.target as HTMLElement).closest('button')) openProfile();
      }}
      className="group flex h-full min-w-0 cursor-pointer flex-col overflow-hidden rounded-2xl border border-(--border) bg-(--surface) hover:border-(--brand-focus)"
    >
      {/* Phones: photo beside the name, facts full width below. Tablet and up: stacked. */}
      <div className="grid flex-1 grid-cols-[96px_minmax(0,1fr)] gap-3 p-3 md:flex md:flex-col md:gap-0 md:p-0">
        <div className="relative size-24 shrink-0 overflow-hidden rounded-xl bg-(--surface-subtle) md:aspect-[16/9] md:size-auto md:w-full md:rounded-none">
          {/* Decorative: the school name is right next to it */}
          <Image
            src={imgSrc}
            alt=""
            fill
            sizes="(min-width: 1024px) 400px, (min-width: 768px) 50vw, 96px"
            className="object-cover"
            onError={() => setImgSrc(fallbackImage(school.schoolName))}
          />
          <button
            type="button"
            suppressHydrationWarning
            onClick={() => toggleShortlist(school.slug)}
            aria-pressed={shortlisted}
            aria-label={`Save ${school.schoolName} to shortlist`}
            className="absolute right-0 top-0 flex size-11 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white md:right-1.5 md:top-1.5"
          >
            <span
              className={`flex size-8 items-center justify-center rounded-full ${
                shortlisted ? 'bg-(--brand-primary) text-white' : 'bg-(--foreground)/55 text-white hover:bg-(--foreground)/75'
              }`}
            >
              <Bookmark className="size-4" fill={shortlisted ? 'currentColor' : 'none'} aria-hidden="true" />
            </span>
          </button>
        </div>

        <div className="min-w-0 md:px-5 md:pb-4 md:pt-5">
          <p className="flex min-w-0 items-center gap-1 text-[13px] text-(--text-secondary) md:text-[14px]">
            <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{school.city}</span>
          </p>

          <h3 className="mt-0.5 text-[16px] font-bold leading-snug text-(--text-primary) md:mt-1 md:text-[18px]">
            <button
              type="button"
              suppressHydrationWarning
              onClick={openProfile}
              className="line-clamp-2 text-left group-hover:text-(--brand-primary) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--brand-primary)"
            >
              {school.schoolName}
            </button>
          </h3>

          {school.pros && (
            <p className="mt-2 hidden text-[14px] leading-normal text-(--text-body) md:line-clamp-3">
              {school.pros}
            </p>
          )}
        </div>

        <dl className="col-span-2 space-y-1.5 text-[14px] md:mx-5 md:mb-5 md:mt-auto md:space-y-2 md:border-t md:border-(--border-subtle) md:pt-4">
          {facts.map(({ label, value }) => (
            <div key={label} className="flex gap-3">
              <dt className="w-24 shrink-0 text-(--text-secondary)">{label}</dt>
              <dd className="line-clamp-2 min-w-0 font-semibold text-(--text-primary)">{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-(--border-subtle) px-3 py-2 md:px-5 md:py-3">
        <button
          type="button"
          suppressHydrationWarning
          onClick={() => toggleCompare(school.slug)}
          aria-pressed={comparing}
          className={`flex min-h-11 items-center gap-2 rounded-lg px-2 text-[14px] font-semibold focus-visible:outline-2 focus-visible:outline-(--brand-primary) ${
            comparing ? 'text-(--brand-primary)' : 'text-(--text-body) hover:text-(--brand-primary)'
          }`}
        >
          <span
            aria-hidden="true"
            className={`flex size-[18px] items-center justify-center rounded border ${
              comparing ? 'border-(--brand-primary) bg-(--brand-primary)' : 'border-(--text-secondary) bg-(--surface)'
            }`}
          >
            {comparing && <Check className="size-3 text-white" />}
          </span>
          {comparing ? 'Added to compare' : 'Compare'}
        </button>

        <button
          type="button"
          suppressHydrationWarning
          onClick={openProfile}
          aria-label={`View profile of ${school.schoolName}`}
          className="flex min-h-11 items-center gap-1 rounded-lg px-2 text-[14px] font-semibold text-(--brand-primary) hover:text-(--brand-primary-hover) focus-visible:outline-2 focus-visible:outline-(--brand-primary)"
        >
          View profile
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}
