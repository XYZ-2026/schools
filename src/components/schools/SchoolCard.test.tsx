import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import type { School } from '@/types/school';
import SchoolCard, { getSchoolImage } from './SchoolCard';

const ctx = {
  isInCompare: vi.fn(() => false),
  toggleCompare: vi.fn(),
  isInShortlist: vi.fn(() => false),
  toggleShortlist: vi.fn(),
  openSchoolModal: vi.fn(),
};
vi.mock('@/context/SchoolContext', () => ({ useSchool: () => ctx }));

// Values taken from the live schools page screenshot that showed the layout problems.
const canadian: School = {
  id: '1',
  slug: 'abu-dhabi-grammar-school',
  schoolName: 'Abu Dhabi Grammar School (Canada, Al Zahiyah)',
  board: 'Canadian Curriculum (Alberta / Ontario High School Diploma)',
  primaryBoard: 'State Board',
  grades: 'KG1 - Grade 12',
  approxAnnualFeesInr: 'AED 23,350 - 49,190 (~₹5,30,000 - 11,20,000)',
  feeMin: 0,
  feeMax: 0,
  contactDetails: '',
  address: 'Al Zahiyah, Abu Dhabi',
  phone: '',
  email: '',
  website: '',
  city: 'Al Zahiyah, Abu Dhabi, UAE',
  pros: 'Students are self-reliant and maintain positive, respectful relationships with peers and staff. '.repeat(8).trim(),
  cons: '',
  notableAlumniAchievements: '',
  heroImage: 'https://static.wixstatic.com/media/example.jpg',
};

beforeEach(() => {
  vi.clearAllMocks();
  ctx.isInCompare.mockReturnValue(false);
  ctx.isInShortlist.mockReturnValue(false);
});

describe('<SchoolCard /> content', () => {
  it('cuts a long description to 3 lines on tablet and desktop (regression: "sm:block" cancelled the line limit)', () => {
    render(<SchoolCard school={canadian} />);
    const description = screen.getByText(canadian.pros);
    expect(description.className).toContain('md:line-clamp-3');
    // Any responsive "block" display would override the line limit again.
    expect(description.className).not.toMatch(/(^|\s)(sm|md|lg):block/);
  });

  it('shows the real curriculum, not a wrong "State Board" label (regression)', () => {
    render(<SchoolCard school={canadian} />);
    expect(screen.getByText(canadian.board)).toBeInTheDocument();
    expect(screen.queryByText('State Board')).not.toBeInTheDocument();
  });

  it('shows the curriculum once, not three times (regression)', () => {
    render(<SchoolCard school={canadian} />);
    expect(screen.getAllByText(canadian.board)).toHaveLength(1);
  });

  it('lists fees, curriculum and grades as labelled facts with their full values', () => {
    render(<SchoolCard school={canadian} />);
    const terms = screen.getAllByRole('term').map((t) => t.textContent);
    const values = screen.getAllByRole('definition').map((d) => d.textContent);
    expect(terms).toEqual(['Annual fees', 'Curriculum', 'Grades']);
    expect(values).toEqual([canadian.approxAnnualFeesInr, canadian.board, canadian.grades]);
  });

  it('adds ₹ to plain rupee fees but leaves other currencies and text alone', () => {
    const { rerender } = render(<SchoolCard school={{ ...canadian, approxAnnualFeesInr: '65,000 - 1,80,000' }} />);
    expect(screen.getByText('₹65,000 - 1,80,000')).toBeInTheDocument();
    rerender(<SchoolCard school={{ ...canadian, approxAnnualFeesInr: 'Fees upon request' }} />);
    expect(screen.getByText('Fees upon request')).toBeInTheDocument();
    rerender(<SchoolCard school={canadian} />);
    expect(screen.getByText(canadian.approxAnnualFeesInr)).toBeInTheDocument();
  });

  it('shows the city without the long street address', () => {
    render(<SchoolCard school={canadian} />);
    expect(screen.getByText(canadian.city)).toBeInTheDocument();
    expect(screen.queryByText(new RegExp(canadian.address + '$'))).not.toBeInTheDocument();
  });

  it('shows no description, rather than made-up filler text, when a school has none', () => {
    const { container } = render(<SchoolCard school={{ ...canadian, pros: '' }} />);
    expect(container.textContent).not.toMatch(/Premier academic institution/);
    expect(container.querySelector('.md\\:line-clamp-3')).toBeNull();
  });

  it('does not stamp "Verified" on every card', () => {
    render(<SchoolCard school={canadian} />);
    expect(screen.queryByText(/verified/i)).not.toBeInTheDocument();
  });
});

describe('<SchoolCard /> actions', () => {
  it('opens the profile from the school name, the View profile button, and a click on the card', () => {
    const { container } = render(<SchoolCard school={canadian} />);
    fireEvent.click(screen.getByRole('button', { name: canadian.schoolName }));
    fireEvent.click(screen.getByRole('button', { name: `View profile of ${canadian.schoolName}` }));
    fireEvent.click(container.querySelector('dl')!);
    expect(ctx.openSchoolModal).toHaveBeenCalledTimes(3);
    expect(ctx.openSchoolModal).toHaveBeenCalledWith(canadian.slug, canadian);
  });

  it('saves to the shortlist without opening the profile', () => {
    render(<SchoolCard school={canadian} />);
    const save = screen.getByRole('button', { name: `Save ${canadian.schoolName} to shortlist` });
    expect(save).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(save);
    expect(ctx.toggleShortlist).toHaveBeenCalledWith(canadian.slug);
    expect(ctx.openSchoolModal).not.toHaveBeenCalled();
  });

  it('shows the saved state to screen readers', () => {
    ctx.isInShortlist.mockReturnValue(true);
    render(<SchoolCard school={canadian} />);
    expect(screen.getByRole('button', { name: /to shortlist/ })).toHaveAttribute('aria-pressed', 'true');
  });

  it('adds to compare without opening the profile, and says when it is added', () => {
    const { rerender } = render(<SchoolCard school={canadian} />);
    const compare = screen.getByRole('button', { name: 'Compare' });
    expect(compare).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(compare);
    expect(ctx.toggleCompare).toHaveBeenCalledWith(canadian.slug);
    expect(ctx.openSchoolModal).not.toHaveBeenCalled();

    ctx.isInCompare.mockReturnValue(true);
    rerender(<SchoolCard school={canadian} />);
    expect(screen.getByRole('button', { name: 'Added to compare' })).toHaveAttribute('aria-pressed', 'true');
  });
});

describe('school photo', () => {
  it('uses the school photo when there is one', () => {
    expect(getSchoolImage(canadian)).toBe(canadian.heroImage);
  });

  it('falls back to the same stock photo every time when there is none', () => {
    const noPhoto = { ...canadian, heroImage: undefined };
    expect(getSchoolImage(noPhoto)).toMatch(/^https:\/\/images\.unsplash\.com\//);
    expect(getSchoolImage(noPhoto)).toBe(getSchoolImage({ ...noPhoto }));
  });

  it('swaps to the stock photo if the school photo fails to load', () => {
    const { container } = render(<SchoolCard school={canadian} />);
    const img = container.querySelector('img')!;
    expect(img).toHaveAttribute('alt', '');
    fireEvent.error(img);
    expect(container.querySelector('img')!.getAttribute('src')).toContain('images.unsplash.com');
  });
});
