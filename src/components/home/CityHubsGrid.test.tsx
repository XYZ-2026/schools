import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import CityHubsGrid from './CityHubsGrid';
import { CITY_HUBS } from './cityHubs';

/** Exactly what a screen reader announces for a city card: its visible text, in order */
const cardName = (cityName: string) => {
  const city = CITY_HUBS.find((c) => c.name === cityName)!;
  return `${city.name} ${city.schools} View schools`;
};

const EXPECTED_CITIES = ['Mumbai', 'Bengaluru', 'Delhi NCR', 'Pune & Sahyadris', 'Chennai', 'Jaipur', 'Nashik', 'Dehradun'];

describe('CITY_HUBS data', () => {
  it('lists exactly the 8 agreed cities, in order', () => {
    expect(CITY_HUBS.map((c) => c.name)).toEqual(EXPECTED_CITIES);
  });

  it('has unique slugs', () => {
    expect(new Set(CITY_HUBS.map((c) => c.slug)).size).toBe(CITY_HUBS.length);
  });

  it.each(CITY_HUBS)('$name photo file exists in /public', ({ photo }) => {
    expect(existsSync(join(process.cwd(), 'public', photo.src))).toBe(true);
  });

  it.each(CITY_HUBS)('$name photo has full licence credit', ({ photo }) => {
    expect(photo.author.trim()).not.toBe('');
    expect(photo.license).toMatch(/^CC BY/);
    expect(photo.licenseUrl).toMatch(/^https:\/\/creativecommons\.org\/licenses\//);
    expect(photo.sourceUrl).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
  });
});

describe('<CityHubsGrid />', () => {
  it('renders one card link per city pointing at the filtered schools list', () => {
    render(<CityHubsGrid />);
    const list = screen.getByRole('list', { name: 'Cities with top schools' });
    const links = within(list).getAllByRole('link');
    expect(links).toHaveLength(8);

    CITY_HUBS.forEach((city, i) => {
      expect(links[i]).toHaveAttribute('href', `/schools?city=${encodeURIComponent(city.query)}`);
    });
  });

  it('announces each card to screen readers as city, schools, then the action', () => {
    render(<CityHubsGrid />);
    CITY_HUBS.forEach((city) => {
      expect(screen.getByRole('link', { name: cardName(city.name) })).toBeInTheDocument();
    });
  });

  it('keeps the Delhi card filtering by "Delhi" so it matches "Delhi-NCR" data', () => {
    render(<CityHubsGrid />);
    expect(screen.getByRole('link', { name: cardName('Delhi NCR') })).toHaveAttribute('href', '/schools?city=Delhi');
  });

  it('encodes city names safely in the link', () => {
    render(<CityHubsGrid />);
    // "Pune & Sahyadris" filters by "Pune"; no raw "&" leaks into the query string
    expect(screen.getByRole('link', { name: cardName('Pune & Sahyadris') })).toHaveAttribute('href', '/schools?city=Pune');
  });

  it('marks the photos as decorative so screen readers do not repeat the card text', () => {
    const { container } = render(<CityHubsGrid />);
    const images = container.querySelectorAll('img');
    expect(images).toHaveLength(8);
    images.forEach((img) => expect(img).toHaveAttribute('alt', ''));
  });

  it('shows the landmark, city heading and school names on each card', () => {
    render(<CityHubsGrid />);
    CITY_HUBS.forEach((city) => {
      expect(screen.getByRole('heading', { level: 3, name: city.name })).toBeInTheDocument();
      expect(screen.getByText(city.landmark)).toBeInTheDocument();
      expect(screen.getByText(city.schools)).toBeInTheDocument();
    });
  });

  it('credits every photographer with source and licence links that open in a new tab', () => {
    render(<CityHubsGrid />);
    const summary = screen.getByText('Photo credits');
    const details = summary.closest('details');
    expect(details).not.toBeNull();

    const items = within(details as HTMLElement).getAllByRole('listitem', { hidden: true });
    expect(items).toHaveLength(8);

    CITY_HUBS.forEach((city, i) => {
      const source = within(items[i]).getByRole('link', { name: `photo by ${city.photo.author}`, hidden: true });
      const licence = within(items[i]).getByRole('link', { name: city.photo.license, hidden: true });
      expect(source).toHaveAttribute('href', city.photo.sourceUrl);
      expect(licence).toHaveAttribute('href', city.photo.licenseUrl);
      for (const link of [source, licence]) {
        expect(link).toHaveAttribute('target', '_blank');
        expect(link.getAttribute('rel')).toContain('noopener');
      }
    });
  });

  it('makes Mumbai the large feature card and Bengaluru the wide card on desktop', () => {
    render(<CityHubsGrid />);
    const cardFor = (name: string) => screen.getByRole('link', { name: cardName(name) }).closest('li');
    expect(cardFor('Mumbai')?.className).toContain('lg:row-span-2');
    expect(cardFor('Bengaluru')?.className).toContain('sm:col-span-2');
    expect(cardFor('Jaipur')?.className).not.toMatch(/span-2/);
  });
});
