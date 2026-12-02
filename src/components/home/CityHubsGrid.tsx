import Image from 'next/image';
import Link from 'next/link';
import { MapPin } from 'lucide-react';
import { CITY_HUBS, type CityHub } from './cityHubs';

type CardSize = 'hero' | 'wide' | 'standard';

// Desktop mosaic (4 columns x 3 rows): Mumbai fills a 2x2 block, Bengaluru a 2x1 strip.
const SIZE_BY_SLUG: Record<string, CardSize> = { mumbai: 'hero', bengaluru: 'wide' };

const LAYOUT: Record<CardSize, string> = {
  hero: 'sm:col-span-2 sm:aspect-[2/1] lg:aspect-auto lg:row-span-2',
  // Also full width on tablets, so the remaining 6 cards pair up with no gap.
  wide: 'sm:col-span-2 sm:aspect-[2/1] lg:aspect-auto',
  standard: '',
};

// Tells the browser which image width to download for each screen size.
const SIZES: Record<CardSize, string> = {
  hero: '(min-width: 1280px) 640px, (min-width: 640px) 100vw, 80vw',
  wide: '(min-width: 1280px) 640px, (min-width: 1024px) 50vw, (min-width: 640px) 100vw, 80vw',
  standard: '(min-width: 1280px) 320px, (min-width: 1024px) 25vw, (min-width: 640px) 50vw, 80vw',
};

function CityCard({ city }: { city: CityHub }) {
  const size = SIZE_BY_SLUG[city.slug] ?? 'standard';
  const isHero = size === 'hero';

  return (
    <li
      className={`snap-start shrink-0 w-[80%] aspect-[4/5] sm:w-auto sm:aspect-[4/3] lg:aspect-auto ${LAYOUT[size]}`}
    >
      <Link
        href={`/schools?city=${encodeURIComponent(city.query)}`}
        className="group relative flex h-full flex-col justify-end overflow-hidden rounded-2xl bg-[#0F172A] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#2563EB]"
      >
        {/* Decorative: the card text already names the city and its landmark */}
        <Image
          src={city.photo.src}
          alt=""
          fill
          sizes={SIZES[size]}
          style={{ objectPosition: city.photo.position ?? '50% 50%' }}
          className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />

        {/* Darkens the lower part of the photo so the white text stays readable */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#080F1C]/90 via-[#080F1C]/40 via-45% to-transparent"
        />

        {/* Caption for the photo; hidden from screen readers so each card is announced as "City, schools, View schools" */}
        <span aria-hidden="true" className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-[#080F1C]/55 px-3 py-1 text-[12px] font-medium text-white backdrop-blur-sm">
          <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
          {city.landmark}
        </span>

        <div className={`relative p-5 ${isHero ? 'lg:p-8' : ''}`}>
          <h3
            className={`font-bold leading-tight tracking-[-0.02em] text-white ${
              isHero ? 'text-[24px] sm:text-[30px] lg:text-[38px]' : 'text-[22px] lg:text-[24px]'
            }`}
          >
            {city.name}
          </h3>
          <p
            className={`mt-1.5 line-clamp-2 leading-snug text-white/85 ${
              isHero ? 'text-[15px] lg:text-[17px] lg:max-w-[440px]' : 'text-[14px]'
            }`}
          >
            {city.schools}
          </p>
          <span className="mt-4 inline-flex min-h-[24px] items-center gap-1.5 text-[14px] font-semibold text-white">
            View schools
            <span aria-hidden="true" className="transition-transform duration-200 ease-out group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0">
              →
            </span>
          </span>
        </div>
      </Link>
    </li>
  );
}

export default function CityHubsGrid() {
  return (
    <>
      <ul
        className="mt-6 sm:mt-12 -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4 lg:auto-rows-[220px] xl:auto-rows-[240px] lg:gap-5"
        aria-label="Cities with top schools"
      >
        {CITY_HUBS.map((city) => (
          <CityCard key={city.slug} city={city} />
        ))}
      </ul>

      <p className="mt-3 text-[13px] text-[#64748B] sm:hidden" aria-hidden="true">
        Swipe to see all {CITY_HUBS.length} cities →
      </p>

      <details className="group/credits mt-4 sm:mt-6 text-[13px] text-[#64748B]">
        <summary className="inline-flex min-h-[44px] cursor-pointer items-center gap-1 rounded hover:text-[#334155] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]">
          Photo credits
        </summary>
        <ul className="mt-1 grid gap-1.5 sm:grid-cols-2">
          {CITY_HUBS.map(({ slug, name, photo }) => (
            <li key={slug}>
              {name}:{' '}
              <a href={photo.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline hover:text-[#334155]">
                photo by {photo.author}
              </a>
              , licensed under{' '}
              <a href={photo.licenseUrl} target="_blank" rel="noopener noreferrer license" className="underline hover:text-[#334155]">
                {photo.license}
              </a>
              , via Wikimedia Commons
            </li>
          ))}
        </ul>
      </details>
    </>
  );
}
