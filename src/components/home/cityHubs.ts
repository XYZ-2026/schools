/**
 * Homepage "Top School Hubs" cities.
 *
 * Photos come from Wikimedia Commons under CC BY-SA 4.0, which allows commercial
 * use but requires visible credit. CityHubsGrid renders that credit in its
 * "Photo credits" list. When swapping a photo, update its credit here too.
 */
export interface CityHubPhoto {
  /** Path under /public */
  src: string;
  author: string;
  license: string;
  licenseUrl: string;
  /** Wikimedia Commons file page */
  sourceUrl: string;
  /** CSS object-position, to keep the landmark in frame when the card crops the photo */
  position?: string;
}

export interface CityHub {
  slug: string;
  name: string;
  /** Value passed to /schools?city= */
  query: string;
  landmark: string;
  /** Well-known schools in the city */
  schools: string;
  photo: CityHubPhoto;
}

const CC_BY_SA_4 = {
  license: 'CC BY-SA 4.0',
  licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
};

const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${file}`;

export const CITY_HUBS: CityHub[] = [
  {
    slug: 'mumbai',
    name: 'Mumbai',
    query: 'Mumbai',
    landmark: 'Gateway of India',
    schools: 'DAIS, Cathedral, Bombay Scottish & Oberoi',
    photo: {
      src: '/images/cities/mumbai.webp',
      author: 'iMahesh',
      ...CC_BY_SA_4,
      sourceUrl: commons('Panoramic_view_of_Taj_Palace_Hotel_and_Taj_Tower_with_the_iconic_Gateway_of_India_in_the_background.jpg'),
      position: '60% 50%',
    },
  },
  {
    slug: 'bengaluru',
    name: 'Bengaluru',
    query: 'Bengaluru',
    landmark: 'Vidhana Soudha',
    schools: 'TISB, Greenwood High, Indus International & Mallya Aditi',
    photo: {
      src: '/images/cities/bengaluru.webp',
      author: 'DeepanjanGhosh',
      ...CC_BY_SA_4,
      sourceUrl: commons('Vidhana_Soudha_LE.jpg'),
      position: '55% 72%',
    },
  },
  {
    slug: 'delhi-ncr',
    name: 'Delhi NCR',
    query: 'Delhi',
    landmark: 'India Gate',
    schools: 'Heritage Xperiential, Step by Step, DPS RKP & Pathways',
    photo: {
      src: '/images/cities/delhi.webp',
      author: 'Deepak TL',
      ...CC_BY_SA_4,
      sourceUrl: commons('India_Gate_on_an_evening.jpg'),
      position: '50% 70%',
    },
  },
  {
    slug: 'pune',
    name: 'Pune & Sahyadris',
    query: 'Pune',
    landmark: 'Aga Khan Palace',
    schools: 'UWC Mahindra College, Sahyadri Krishnamurti & top academies',
    photo: {
      src: '/images/cities/pune.webp',
      author: 'Veergal',
      ...CC_BY_SA_4,
      sourceUrl: commons('Aga_khan_palace_Pune.jpg'),
      position: '50% 35%',
    },
  },
  {
    slug: 'chennai',
    name: 'Chennai',
    query: 'Chennai',
    landmark: 'Chennai Central',
    schools: 'Chettinad Vidyashram, Sishya, DAV & top CBSE/ICSE institutions',
    photo: {
      src: '/images/cities/chennai.webp',
      author: 'Starstuffseyyon',
      ...CC_BY_SA_4,
      sourceUrl: commons('Madras_Central_at_dawn.jpg'),
      position: '40% 50%',
    },
  },
  {
    slug: 'jaipur',
    name: 'Jaipur',
    query: 'Jaipur',
    landmark: 'Hawa Mahal',
    schools: 'Maharani Gayatri Devi, Neerja Modi, Jayshree Periwal & legacy schools',
    photo: {
      src: '/images/cities/jaipur.webp',
      author: 'Jakub Hałun',
      ...CC_BY_SA_4,
      sourceUrl: commons('Hawa_Mahal_(The_Palace_of_Winds)_in_Jaipur,_20191218_1137_9136.jpg'),
    },
  },
  {
    slug: 'nashik',
    name: 'Nashik',
    query: 'Nashik',
    landmark: 'Goda Ghat',
    schools: 'Barnes School, Fravashi Academy, DPS & premier academies',
    photo: {
      src: '/images/cities/nashik.webp',
      author: 'Prashant Kharote',
      ...CC_BY_SA_4,
      sourceUrl: commons('Goda_Ghat,_Nashik.jpg'),
    },
  },
  {
    slug: 'dehradun',
    name: 'Dehradun',
    query: 'Dehradun',
    landmark: 'Forest Research Institute',
    schools: 'The Doon School, Welham Girls, Welham Boys & Kasiga',
    photo: {
      src: '/images/cities/dehradun.webp',
      author: 'Mrigank Das',
      ...CC_BY_SA_4,
      sourceUrl: commons('FRI,_Dehradun.jpg'),
      position: '30% 50%',
    },
  },
];
