// Every text value has an English (en) and Arabic (ar) version.
export const gym = {
  id: 'iron-district',
  name: { en: 'Iron District', ar: 'آيرون ديستريكت' },
  logo: '', // Optional local logo URL. Leave empty for the text wordmark.
  slogan: { en: 'Built for\nbetter.', ar: 'بُني\nللأفضل.' },
  description: {
    en: 'A dedicated training space for every level. Train with purpose at Iron District in Beirut, Lebanon.',
    ar: 'مساحة تدريب مخصّصة لكل المستويات. تدرّب بهدف في آيرون ديستريكت في بيروت، لبنان.',
  },
  introduction: {
    en: 'A Beirut training floor built for strength, conditioning and focused coaching. Lift, move and train at your own pace.',
    ar: 'صالة تدريب في بيروت مصمّمة للقوة واللياقة والتدريب المركّز. ارفع الأوزان وتحرّك وتدرّب على وتيرتك.',
  },
  location: { en: 'Beirut, LB', ar: 'بيروت، لبنان' },
  address: { en: 'Beirut, Lebanon', ar: 'بيروت، لبنان' },
  timezone: 'Asia/Beirut',
  demo: true,
  // default: the language a first-time visitor sees. switcher: show the EN / AR button.
  languages: { default: 'en', switcher: true },
  hero: { file: 'hero.webp', alt: { en: 'Two athletes deadlifting in a sunlit industrial gym', ar: 'رياضيان يرفعان الأثقال في صالة صناعية مضاءة بالشمس' } },
  contacts: { whatsapp: '', phone: '', instagram: '', directions: '' },
  inquiry: {
    en: 'Hi Iron District! I’d like to learn about joining and visiting the gym.',
    ar: 'مرحباً آيرون ديستريكت! أودّ معرفة المزيد عن الاشتراك وزيارة النادي.',
  },
  membership: { monthlyPrice: 35, currency: 'USD' },
  sectionTitles: {
    facilities: { en: 'District Standards', ar: 'معايير ديستريكت' },
    gallery: { en: 'The District / In Motion', ar: 'ديستريكت / في حركة' },
  },
  sections: { facilities: true, schedule: true, offers: true, gallery: true },
};
