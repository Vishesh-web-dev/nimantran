import { normalizeContent, type InvitationContent, type InvitationContentInput, type ThemeId } from './content.js';
import { DEFAULT_MANTRAS, THEMES } from './themes.js';
import { DEMO_GU } from './demo-gu.js';
import { translatableFields } from './i18n.js';

/**
 * Demo content for every template. Photos are free Unsplash placeholders:
 * the couple replaces them from the admin's media library.
 */
export const photo = (id: string, w = 1400, h?: number) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}${h ? `&h=${h}` : ''}&q=78`;

const P = {
  palaceCouple: '1744891471118-f74c0453cd21',
  walkPath: '1735052712464-9d24b69be5f5',
  walkPath2: '1735052712489-f45220126a0c',
  bride: '1600685890506-593fdf55949b',
  groom: '1729347917808-e3e35a462fec',
  riverCouple: '1630526720753-aa4e71acf67d',
  embrace: '1599462616558-2b75fd26a283',
  floralCanopy: '1727430256509-0f897d6f4765',
  ringHands: '1542042161784-26ab9e041e89',
  henna: '1621801306185-8c0ccf9c8eb8',
  sherwaniCouple: '1665960213508-48f07086d49c',
  outdoorCouple: '1776085760267-e69edc53bc1f',
  newlyweds: '1775566417313-e57b7c47716c',
  traditional: '1769500810743-5e5dd4fd5848',
  lights: '1722952934708-749c22eb2e58',
  haldi: '1703044412383-fa6b9884e802',
  haldiFamily: '1681717165154-00750796278c',
  mehendi: '1684814070823-97e0b9e99c69',
  mehendiHands: '1619734089700-842e56497353',
  mandap: '1587271636175-90d58cdad458',
  mandapNight: '1587271407850-8d438ca9fdf2',
  floralArch: '1744804298431-57953e4eaba0',
  smiling: '1769776820288-6323be041a1f',
} as const;

const img = (id: string, alt: string, w = 1400, h?: number) => ({ url: photo(id, w, h), alt, kind: 'image' as const });

const gallery = [
  { media: img(P.walkPath, 'Walking together under the trees'), caption: 'Our first walk as fiancés' },
  { media: img(P.riverCouple, 'By the river'), caption: 'Rishikesh, the trip that started it all' },
  { media: img(P.floralCanopy, 'Under a canopy of flowers'), caption: '' },
  { media: img(P.henna, 'Hands with henna'), caption: '' },
  { media: img(P.outdoorCouple, 'Laughing in the garden'), caption: 'The day he finally asked' },
  { media: img(P.embrace, 'A quiet moment'), caption: '' },
  { media: img(P.newlyweds, 'Pre-wedding shoot'), caption: '' },
  { media: img(P.ringHands, 'The rings'), caption: 'Roka, 2026' },
  { media: img(P.walkPath2, 'Down the garden path'), caption: '' },
];

const commonInfo = (
  hashtag: string,
  weather = 'Days around 27°C and cool evenings near 14°C. Bring a light shawl for the night functions.',
) => [
  { icon: 'hashtag' as const, title: 'Share the love', text: `Post your photos with ${hashtag} so we can find every one of them.`, link: '' },
  { icon: 'weather' as const, title: 'Weather', text: weather, link: '' },
  { icon: 'parking' as const, title: 'Parking', text: 'Valet parking is available at every venue.', link: '' },
  { icon: 'stay' as const, title: 'Stay', text: 'Rooms are held for outstation guests. Call us and we will book yours.', link: '' },
  { icon: 'staff' as const, title: 'Drivers & staff', text: 'Meals and rest rooms for drivers and staff are arranged at the venue.', link: '' },
];

const families = (groom: [string, string[]], bride: [string, string[]]) => ({
  title: 'Our families',
  groom: { title: groom[0], members: groom[1].join('\n') },
  bride: { title: bride[0], members: bride[1].join('\n') },
});

const STORY_START = [
  { date: 'March 2019', title: 'A borrowed umbrella', text: 'A monsoon afternoon in Pune, one umbrella and two strangers going the same way.', image: null },
  { date: 'December 2023', title: 'The long-distance years', text: 'Three cities, a thousand video calls and one very patient chai wallah.', image: null },
];
/** The demo couples share a love story; only where he asked changes with the city. */
const story = (where: string) => ({
  title: 'How it began',
  items: [...STORY_START, { date: 'October 2026', title: 'The question', text: `${where} at sunset, he asked. She said yes before he finished.`, image: null }],
});

const base: InvitationContentInput = {
  kind: 'wedding',
  couple: {
    order: 'groom-first',
    joiner: 'weds',
    groom: {
      name: 'Aarav',
      fullName: 'Aarav Kapoor',
      parents: 'Son of Mrs. Reena & Mr. Rajiv Kapoor',
      about: 'Architect, chai loyalist and the family’s official DJ. Still can’t believe she said yes.',
      instagram: '',
      photo: img(P.groom, 'Aarav', 900, 1200),
    },
    bride: {
      name: 'Diya',
      fullName: 'Diya Mittal',
      parents: 'Daughter of Mrs. Shalini & Mr. Aakash Mittal',
      about: 'Paediatrician, painter on Sundays and the calm in every storm. Plans every trip down to the minute.',
      instagram: '',
      photo: img(P.bride, 'Diya', 900, 1200),
    },
  },
  hero: {
    kicker: 'Together with their families',
    tagline: 'are getting married',
    image: img(P.palaceCouple, 'Aarav and Diya', 1400, 1800),
    video: null,
    artwork: null,
  },
  blessing: {
    symbol: 'ganesha',
    mantra: DEFAULT_MANTRAS.ganesha ?? '',
    lead: 'With the heavenly blessings of',
    elders: 'Smt. Lata Devi & Late Shri Kamal Kapoor\nSmt. Sushila & Shri Hari Mittal',
  },
  invite: {
    hosts: 'Mrs. Reena & Mr. Rajiv Kapoor',
    line: 'request the pleasure of your company at the wedding celebrations of their son',
    closing: 'Your presence and blessings will make our celebrations complete.',
  },
  families: {
    title: 'Our families',
    groom: {
      title: 'The Kapoor family',
      members: 'Mrs. Reena & Mr. Rajiv Kapoor\nKabir & Naina Kapoor\nMrs. Usha & Mr. Vinod Kapoor\nAnd the entire Kapoor parivar',
    },
    bride: {
      title: 'The Mittal family',
      members: 'Mrs. Shalini & Mr. Aakash Mittal\nIshaan Mittal\nMrs. Kiran & Mr. Deepak Agarwal\nAnd the entire Mittal parivar',
    },
  },
  events: [
    {
      id: 'ev_haldi',
      name: 'Haldi',
      icon: 'haldi',
      date: '2027-02-12',
      startTime: '10:00',
      endTime: '13:00',
      venueName: 'Raas Haveli',
      address: 'Raas Haveli, Tunwarji ka Jhalra, Makrana Mohalla, Jodhpur, Rajasthan 342001',
      mapUrl: '',
      dressCode: 'Shades of yellow',
      description: 'A morning of turmeric, marigolds and a lot of laughter.',
      image: img(P.haldi, 'Haldi', 900, 1100),
      visibility: 'public',
    },
    {
      id: 'ev_mehendi',
      name: 'Mehendi',
      icon: 'mehendi',
      date: '2027-02-12',
      startTime: '16:00',
      endTime: '20:00',
      venueName: 'Raas Haveli',
      address: 'Raas Haveli, Tunwarji ka Jhalra, Makrana Mohalla, Jodhpur, Rajasthan 342001',
      mapUrl: '',
      dressCode: 'Greens and florals',
      description: 'Henna, folk songs and chaat by the stepwell.',
      image: img(P.mehendi, 'Mehendi', 900, 1100),
      visibility: 'public',
    },
    {
      id: 'ev_sangeet',
      name: 'Sangeet',
      icon: 'sangeet',
      date: '2027-02-13',
      startTime: '19:30',
      endTime: '',
      venueName: 'Umaid Bhawan Palace Lawns',
      address: 'Umaid Bhawan Palace, Circuit House Rd, Cantt Area, Jodhpur, Rajasthan 342006',
      mapUrl: '',
      dressCode: 'Indo-western glam',
      description: 'Both families on one stage. Practise your steps.',
      image: img(P.lights, 'Sangeet night', 900, 1100),
      visibility: 'public',
    },
    {
      id: 'ev_wedding',
      name: 'Shubh Vivah',
      icon: 'pheras',
      date: '2027-02-14',
      startTime: '19:00',
      endTime: '',
      venueName: 'Umaid Bhawan Palace',
      address: 'Umaid Bhawan Palace, Circuit House Rd, Cantt Area, Jodhpur, Rajasthan 342006',
      mapUrl: '',
      dressCode: 'Traditional',
      description: 'Baraat at 7 pm, pheras at the muhurat, 10:30 pm.',
      image: img(P.mandap, 'Mandap', 900, 1100),
      visibility: 'public',
    },
    {
      id: 'ev_reception',
      name: 'Reception',
      icon: 'reception',
      date: '2027-02-15',
      startTime: '20:00',
      endTime: '',
      venueName: 'Taj Hari Mahal',
      address: 'Taj Hari Mahal, 5 Residency Road, Jodhpur, Rajasthan 342001',
      mapUrl: '',
      dressCode: 'Formal',
      description: 'Dinner and a last dance before everyone heads home.',
      image: img(P.floralArch, 'Reception', 900, 1100),
      visibility: 'private',
    },
  ],
  venue: { eventId: 'ev_wedding', title: 'Finding your way', note: 'All functions are within 15 minutes of each other in Jodhpur.' },
  story: story('Under the Mehrangarh walls'),
  gallery: { title: 'Moments we hold close', subtitle: 'A few frames from the road that led here', items: gallery },
  info: { title: 'Good to know', items: commonInfo('#AaravWedsDiya') },
  contacts: [
    { name: 'Kabir Kapoor', role: 'Groom’s brother', phone: '+91 98290 00001' },
    { name: 'Ishaan Mittal', role: 'Bride’s brother', phone: '+91 98290 00002' },
  ],
  rsvp: {
    title: 'Will you join us?',
    note: 'Kindly let us know by 25 January so we can plan for you.',
    deadline: '2027-01-25',
    askMeal: true,
    maxGuests: 6,
    whatsapp: '',
  },
  wishes: { title: 'Send your blessings', note: 'Leave a few words for the couple. They will read every one.' },
  countdown: { title: 'Counting down to forever', eventId: 'ev_wedding' },
  footer: {
    message: 'Aapke aagman ki pratiksha mein',
    signoff: 'With love, the Kapoor & Mittal families',
    hashtag: '#AaravWedsDiya',
  },
  music: { enabled: true, preset: 'shehnai', custom: null, title: '' },
  branding: { logo: null, monogram: 'A & D' },
  seo: { title: '', description: '', image: null },
};

type Overrides = Partial<InvitationContentInput>;

const perTheme: Record<ThemeId, Overrides> = {
  haveli: {},
  chandni: {
    couple: {
      order: 'groom-first',
      joiner: '&',
      groom: { ...base.couple!.groom!, name: 'Kabir', fullName: 'Kabir Malhotra', parents: 'Son of Mrs. Anjali & Mr. Sameer Malhotra' },
      bride: { ...base.couple!.bride!, name: 'Meera', fullName: 'Meera Iyer', parents: 'Daughter of Mrs. Lakshmi & Mr. Ravi Iyer' },
    },
    hero: { ...base.hero!, image: img(P.lights, 'Kabir and Meera', 1400, 1800), tagline: 'invite you to a night under the stars' },
    blessing: { ...base.blessing!, symbol: 'om', mantra: DEFAULT_MANTRAS.om ?? '', elders: 'Smt. Kamla & Late Shri Prakash Malhotra\nSmt. Saraswati & Shri R. Venkatraman' },
    families: families(
      ['The Malhotra family', ['Mrs. Anjali & Mr. Sameer Malhotra', 'Aditya & Kavya Malhotra', 'Mrs. Neelam & Mr. Rohit Khanna', 'And the entire Malhotra parivar']],
      ['The Iyer family', ['Mrs. Lakshmi & Mr. Ravi Iyer', 'Varun Iyer', 'Mrs. Geetha & Mr. Suresh Raman', 'And the entire Iyer family']],
    ),
    contacts: [
      { name: 'Aditya Malhotra', role: 'Groom’s brother', phone: '+91 98290 00011' },
      { name: 'Varun Iyer', role: 'Bride’s brother', phone: '+91 98290 00012' },
    ],
    invite: { hosts: 'The Malhotra & Iyer families', line: 'joyfully invite you to celebrate the wedding of', closing: 'Come for the vows, stay for the stars.' },
    footer: { message: 'See you under the stars', signoff: 'With love, Kabir & Meera', hashtag: '#KabirMeetsMeera' },
    info: { title: 'Good to know', items: commonInfo('#KabirMeetsMeera') },
    branding: { logo: null, monogram: 'K & M' },
    music: { enabled: true, preset: 'santoor', custom: null, title: '' },
  },
  mangalam: {
    couple: {
      order: 'bride-first',
      joiner: '&',
      groom: { ...base.couple!.groom!, name: 'Karthik', fullName: 'Karthik Raghavan', parents: 'Son of Smt. Padma & Shri V. Raghavan' },
      bride: { ...base.couple!.bride!, name: 'Ananya', fullName: 'Ananya Subramaniam', parents: 'Daughter of Smt. Gayathri & Shri K. Subramaniam' },
    },
    hero: { ...base.hero!, image: img(P.traditional, 'Ananya and Karthik', 1400, 1800), kicker: 'With the blessings of the Almighty', tagline: 'are getting married' },
    blessing: { ...base.blessing!, symbol: 'ganesha', mantra: '॥ ஓம் ஸ்ரீ கணேசாய நம: ॥', elders: 'Smt. Kamala & Late Shri S. Venkatesan\nSmt. Rukmini & Shri T. Narayanan' },
    invite: {
      hosts: 'Smt. Gayathri & Shri K. Subramaniam',
      line: 'request the honour of your presence at the marriage of their daughter',
      closing: 'Muhurtham between 9:00 and 10:30 am. Your blessings are our greatest gift.',
    },
    events: [
      { ...base.events![0]!, id: 'ev_nichayathartham', name: 'Nichayathartham', icon: 'engagement', date: '2027-02-17', startTime: '18:00', venueName: 'Sri Krishna Gana Sabha', address: 'Sri Krishna Gana Sabha, 20 Maharajapuram Santhanam Salai, T. Nagar, Chennai 600017', dressCode: 'Silk', description: 'The formal engagement, with both families.', image: img(P.henna, 'Engagement', 900, 1100) },
      { ...base.events![2]!, id: 'ev_sangeet', name: 'Mehendi & Sangeet', icon: 'sangeet', date: '2027-02-17', startTime: '20:00', venueName: 'Sri Krishna Gana Sabha', address: 'Sri Krishna Gana Sabha, 20 Maharajapuram Santhanam Salai, T. Nagar, Chennai 600017', dressCode: 'Festive', description: 'Music, henna and a dinner on banana leaves.' },
      { ...base.events![3]!, id: 'ev_muhurtham', name: 'Muhurtham', icon: 'wedding', date: '2027-02-18', startTime: '09:00', endTime: '10:30', venueName: 'Kalyana Mandapam, Mylapore', address: 'Kapaleeshwarar Temple, Mylapore, Chennai, Tamil Nadu 600004', dressCode: 'Traditional silk', description: 'The sacred wedding ceremony, followed by lunch.', image: img(P.mandapNight, 'Muhurtham', 900, 1100) },
      { ...base.events![4]!, id: 'ev_reception', name: 'Reception', icon: 'reception', date: '2027-02-18', startTime: '19:00', venueName: 'ITC Grand Chola', address: 'ITC Grand Chola, 63 Mount Road, Guindy, Chennai 600032', dressCode: 'Formal', visibility: 'public' },
    ],
    venue: { eventId: 'ev_muhurtham', title: 'Finding your way', note: 'The temple is a short walk from Mylapore station.' },
    countdown: { title: 'Days to the muhurtham', eventId: 'ev_muhurtham' },
    families: families(
      ['The Raghavan family', ['Smt. Padma & Shri V. Raghavan', 'Prakash Raghavan', 'Smt. Uma & Shri S. Krishnan', 'And the entire Raghavan family']],
      ['The Subramaniam family', ['Smt. Gayathri & Shri K. Subramaniam', 'Divya & Arjun Subramaniam', 'Smt. Meenakshi & Shri R. Sundaram', 'And the entire Subramaniam family']],
    ),
    contacts: [
      { name: 'Arjun Subramaniam', role: 'Bride’s brother', phone: '+91 98400 00021' },
      { name: 'Prakash Raghavan', role: 'Groom’s brother', phone: '+91 98400 00022' },
    ],
    story: story('On Marina Beach'),
    footer: { message: 'We look forward to your gracious presence', signoff: 'With best compliments, the Subramaniam & Raghavan families', hashtag: '#AnanyaKarthikKalyanam' },
    info: { title: 'Good to know', items: commonInfo('#AnanyaKarthikKalyanam', 'Days around 30°C and warm evenings. Cottons and light silks are perfect.') },
    branding: { logo: null, monogram: 'A & K' },
    music: { enabled: true, preset: 'flute', custom: null, title: '' },
  },
  noor: {
    couple: {
      order: 'groom-first',
      joiner: '&',
      groom: { ...base.couple!.groom!, name: 'Zayan', fullName: 'Zayan Qureshi', parents: 'Son of Mrs. Farah & Mr. Imran Qureshi' },
      bride: { ...base.couple!.bride!, name: 'Inaya', fullName: 'Inaya Siddiqui', parents: 'Daughter of Mrs. Nasreen & Mr. Arif Siddiqui' },
    },
    hero: { ...base.hero!, image: img(P.sherwaniCouple, 'Zayan and Inaya', 1400, 1800), kicker: 'In the name of Allah, the most gracious', tagline: 'are joining in nikah' },
    blessing: { ...base.blessing!, symbol: 'bismillah', mantra: DEFAULT_MANTRAS.bismillah ?? '', lead: 'With the duas of', elders: 'Begum Shabana & Late Janab Rashid Qureshi\nBegum Zohra & Janab Akhtar Siddiqui' },
    invite: { hosts: 'Mrs. Farah & Mr. Imran Qureshi', line: 'cordially invite you to the nikah of their son', closing: 'Your presence and duas will be our greatest blessing.' },
    events: [
      { ...base.events![1]!, id: 'ev_mehendi', name: 'Mehndi', date: '2027-03-05', venueName: 'The Leela Palace', address: 'The Leela Palace, Diplomatic Enclave, Chanakyapuri, New Delhi 110023' },
      { ...base.events![3]!, id: 'ev_nikah', name: 'Nikah', icon: 'nikah', date: '2027-03-06', startTime: '17:00', venueName: 'Jama Masjid Lawns', address: 'Jama Masjid, Chandni Chowk, New Delhi 110006', dressCode: 'Traditional', description: 'The nikah ceremony, followed by Maghrib prayers.', image: img(P.floralCanopy, 'Nikah', 900, 1100) },
      { ...base.events![4]!, id: 'ev_walima', name: 'Walima', icon: 'dinner', date: '2027-03-07', startTime: '20:00', venueName: 'Taj Palace', address: 'Taj Palace, 2 Sardar Patel Marg, Diplomatic Enclave, New Delhi 110021', dressCode: 'Formal', description: 'Dinner hosted by the groom’s family.', visibility: 'public' },
    ],
    venue: { eventId: 'ev_nikah', title: 'Finding your way', note: '' },
    countdown: { title: 'Until the nikah', eventId: 'ev_nikah' },
    families: families(
      ['The Qureshi family', ['Mrs. Farah & Mr. Imran Qureshi', 'Ayaan & Sana Qureshi', 'Mrs. Rukhsana & Mr. Salim Ahmed', 'And the entire Qureshi khandaan']],
      ['The Siddiqui family', ['Mrs. Nasreen & Mr. Arif Siddiqui', 'Faiz Siddiqui', 'Mrs. Shabnam & Mr. Nadeem Khan', 'And the entire Siddiqui khandaan']],
    ),
    contacts: [
      { name: 'Ayaan Qureshi', role: 'Groom’s brother', phone: '+91 98110 00031' },
      { name: 'Faiz Siddiqui', role: 'Bride’s brother', phone: '+91 98110 00032' },
    ],
    story: story('Under the arches of Humayun’s Tomb'),
    footer: { message: 'We await your presence and your duas', signoff: 'With love, the Qureshi & Siddiqui families', hashtag: '#ZayanInayaForever' },
    info: { title: 'Good to know', items: commonInfo('#ZayanInayaForever', 'Days around 26°C and pleasant evenings near 15°C. A light shawl helps after sunset.') },
    branding: { logo: null, monogram: 'Z & I' },
    music: { enabled: true, preset: 'sitar', custom: null, title: '' },
  },
  gulaab: {
    couple: {
      order: 'bride-first',
      joiner: '&',
      groom: { ...base.couple!.groom!, name: 'Rohan', fullName: 'Rohan D’Souza', parents: 'Son of Mrs. Maria & Mr. Anthony D’Souza' },
      bride: { ...base.couple!.bride!, name: 'Anika', fullName: 'Anika Fernandes', parents: 'Daughter of Mrs. Rita & Mr. Joseph Fernandes' },
    },
    hero: { ...base.hero!, image: img(P.outdoorCouple, 'Anika and Rohan', 1400, 1800), kicker: 'Together with their families', tagline: 'are getting married' },
    blessing: { ...base.blessing!, symbol: 'none', mantra: '', lead: '', elders: '' },
    invite: { hosts: 'The Fernandes & D’Souza families', line: 'invite you to celebrate the marriage of', closing: 'Dinner and dancing to follow.' },
    events: [
      { ...base.events![2]!, id: 'ev_cocktail', name: 'Cocktail evening', icon: 'cocktail', date: '2027-01-29', startTime: '19:00', venueName: 'Taj Holiday Village', address: 'Taj Holiday Village Resort, Sinquerim, Candolim, Goa 403515', dressCode: 'Cocktail chic', description: 'Sundowners by the sea.' },
      { ...base.events![3]!, id: 'ev_church', name: 'Wedding Mass', icon: 'church', date: '2027-01-30', startTime: '16:00', venueName: 'Our Lady of the Immaculate Conception Church', address: 'Our Lady of the Immaculate Conception Church, Panaji, Goa 403001', dressCode: 'Formal pastels', description: 'The ceremony, followed by photographs on the church steps.', image: img(P.floralArch, 'Church', 900, 1100) },
      { ...base.events![4]!, id: 'ev_reception', name: 'Reception', icon: 'reception', date: '2027-01-30', startTime: '19:30', venueName: 'Cidade de Goa', address: 'Cidade de Goa, Vainguinim Beach, Dona Paula, Goa 403004', dressCode: 'Black tie', description: 'Dinner, toasts and dancing till late.', visibility: 'public' },
    ],
    venue: { eventId: 'ev_church', title: 'Finding your way', note: '' },
    countdown: { title: 'Until we say I do', eventId: 'ev_church' },
    families: families(
      ['The D’Souza family', ['Mrs. Maria & Mr. Anthony D’Souza', 'Ryan D’Souza', 'Mrs. Gloria & Mr. Peter Rodrigues', 'And all our D’Souza cousins']],
      ['The Fernandes family', ['Mrs. Rita & Mr. Joseph Fernandes', 'Tanya & Neil Fernandes', 'Mrs. Anita & Mr. Francis Pereira', 'And all our Fernandes cousins']],
    ),
    contacts: [
      { name: 'Tanya Fernandes', role: 'Bride’s sister', phone: '+91 98220 00041' },
      { name: 'Ryan D’Souza', role: 'Groom’s brother', phone: '+91 98220 00042' },
    ],
    story: story('On Miramar Beach'),
    footer: { message: 'We can’t wait to celebrate with you', signoff: 'Love, Anika & Rohan', hashtag: '#RoAndAni' },
    info: { title: 'Good to know', items: commonInfo('#RoAndAni', 'Days around 31°C with a sea breeze in the evening. Linen and pastels are ideal.') },
    branding: { logo: null, monogram: 'A & R' },
    music: { enabled: true, preset: 'piano', custom: null, title: '' },
  },
};

export function demoContent(theme: ThemeId): InvitationContent {
  const content = normalizeContent({ ...base, ...perTheme[theme], theme, accent: '' });
  if (!content.blessing.mantra && THEMES[theme].defaultSymbol !== 'none' && content.blessing.symbol !== 'none') {
    content.blessing.mantra = DEFAULT_MANTRAS[content.blessing.symbol] ?? '';
  }
  // Ready-made Gujarati so the samples can be shown in both languages.
  const gu: InvitationContent['i18n']['gu'] = {};
  for (const f of translatableFields(content)) {
    const text = DEMO_GU[f.text.trim()];
    if (text) gu[f.text.trim()] = { text };
  }
  content.i18n = { defaultLang: 'en', gu };
  return content;
}

/** A starting point for a brand-new invitation without sample content. */
export function blankContent(theme: ThemeId = 'haveli'): InvitationContent {
  const meta = THEMES[theme];
  return normalizeContent({
    theme,
    couple: { order: 'groom-first', joiner: 'weds' },
    hero: { kicker: 'Together with their families', tagline: 'are getting married' },
    blessing: {
      symbol: meta.defaultSymbol,
      mantra: DEFAULT_MANTRAS[meta.defaultSymbol] ?? '',
      lead: 'With the heavenly blessings of',
      elders: '',
    },
    invite: { hosts: '', line: 'request the pleasure of your company at the wedding of', closing: '' },
    families: { title: 'Our families' },
    gallery: { title: 'Moments we hold close', subtitle: '' },
    info: { title: 'Good to know' },
    rsvp: { title: 'Will you join us?', note: '', deadline: '', askMeal: false, maxGuests: 6, whatsapp: '' },
    wishes: { title: 'Send your blessings', note: '' },
    countdown: { title: 'Counting down', eventId: '' },
    venue: { title: 'Finding your way' },
    story: { title: 'How it began' },
    footer: { message: '', signoff: '', hashtag: '' },
    music: { enabled: true, preset: meta.defaultMusic, custom: null, title: '' },
  });
}
