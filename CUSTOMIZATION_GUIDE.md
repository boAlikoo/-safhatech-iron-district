# Customize the Gym Landing Page

Copy the independent `Source-Code/` folder for each gym. The paths below are relative to that folder.

| Edit for each client | What belongs there |
| --- | --- |
| `src/config/gym.js` | Gym ID, name, logo, slogan, description, location, languages, hero, contacts, timezone, inquiry, membership starting price, section titles, and section visibility |
| `src/config/theme.js` | Palette and font families, including the Arabic fonts |
| `src/data/schedule.js` | Opening hours and sessions for every day |
| `src/data/facilities.js`, `offers.js`, `gallery.js` | Editable facility, offer, and photo collections |
| `src/locales/en.json`, `src/locales/ar.json` | Interface text: navigation, buttons, labels, and headings |
| `src/assets/images/`, `public/favicon.svg`, `index.html` | Local photos and artwork, favicon, metadata, and font imports |

The UI and shared logic live in `src/App.jsx`, `src/components/`, `src/utils/`, `src/main.jsx`, and `src/index.css`. Routine customization uses the files in the table.

## Languages (English and Arabic)

The site is bilingual. Every piece of visible text is an object with an English and an Arabic version:

```js
name: { en: 'Harbor Training', ar: 'هاربر ترينينغ' },
```

Fill in both languages for every text field. The tests fail if either one is missing.

- `languages.default` is the language a first-time visitor sees (`'en'` or `'ar'`).
- `languages.switcher: false` hides the EN / AR button.
- The visitor's choice is saved in the browser under `safhatech:<gym id>:preferences`.
- Arabic switches the page to right-to-left and uses the Arabic fonts from `theme.js`.
- Dates and times use Latin digits in both languages. Arabic prices display as `$45`.

Interface text such as "Join Now" or "Opening hours" is in `src/locales/en.json` and `src/locales/ar.json`. Both files must have the same keys. A few values contain placeholders such as `{name}`; keep them in both languages.

A client who wants a single language still needs both values filled in. Set `languages.default` to that language and `languages.switcher: false`. Adding a third language is a code change and should be quoted separately.

## Identity, logo, and hero

Update these fields in the exported `gym` object. A blank logo uses the gym name as a typographic wordmark. For a custom logo, put the image in `public/` and use a root-relative URL.

```js
id: 'harbor-training',
name: { en: 'Harbor Training', ar: 'هاربر ترينينغ' },
logo: '/harbor-mark.svg',
slogan: { en: 'Train with\nintent.', ar: 'تدرّب\nبهدف.' },
description: { en: 'Strength and conditioning by the harbor.', ar: 'تمارين القوة واللياقة بجانب المرفأ.' },
location: { en: 'Beirut, LB', ar: 'بيروت، لبنان' },
address: { en: 'Beirut, Lebanon', ar: 'بيروت، لبنان' },
languages: { default: 'en', switcher: true },
hero: { file: 'harbor-hero.webp', alt: { en: 'Members training on a lifting platform', ar: 'أعضاء يتدرّبون على منصة رفع الأثقال' } },
membership: { monthlyPrice: 35, currency: 'USD' },
sectionTitles: {
  facilities: { en: 'Training Spaces', ar: 'مساحات التدريب' },
  gallery: { en: 'Inside Harbor Training', ar: 'داخل هاربر ترينينغ' },
},
sections: { facilities: true, schedule: true, offers: true, gallery: true },
```

Put the hero and content photos in `src/assets/images/`. Prefer WebP, keep the main subject centered for mobile cropping, and write alt text in both languages that describes the photo.

Set `membership: null` to hide the starting price. Set `sections.gallery: false` to hide the gallery and its navigation link. Keep `sections.facilities: true` if you still want to show the gym's facilities.

## Colors and fonts

Change palette values and font families in `src/config/theme.js`. Update the stylesheet link in `index.html` when switching font families, for both the English and the Arabic fonts. Check contrast on primary buttons and text over photos.

```js
carbon: '#151712',
red: '#BA281D',
'red-dark': '#9E1F17',
canvas: '#F3F0E6',
display: '"Barlow Condensed", Impact, sans-serif',
body: '"DM Sans", system-ui, sans-serif',
'display-ar': '"Cairo", "Barlow Condensed", sans-serif',
'body-ar': '"IBM Plex Sans Arabic", "DM Sans", system-ui, sans-serif',
```

Choose Arabic fonts that support Arabic script fully. Letter spacing is turned off in Arabic because it breaks joined letters.

## Hours and training sessions

Set `timezone` in `src/config/gym.js` using an IANA timezone such as `Asia/Beirut`. Opening status, the initial schedule day, and the active session all use this timezone. If a visitor is in another timezone, their device can show a different day or time from the schedule. In `src/data/schedule.js`, index 0 is Sunday and index 6 is Saturday. Use `null` on closed days. Keep each day's sessions ordered and within its opening interval. Day names are generated automatically in each language.

```js
const weekday = {
  opens: '08:00', closes: '22:00',
  sessions: [
    { id: 'women', name: { en: 'Women Only', ar: 'للسيدات فقط' }, start: '08:00', end: '12:00', description: { en: 'Reserved training hours.', ar: 'ساعات تدريب مخصّصة.' } },
    { id: 'men', name: { en: 'Men Only', ar: 'للرجال فقط' }, start: '12:00', end: '17:00' },
    { id: 'mixed', name: { en: 'Mixed Training', ar: 'تدريب مختلط' }, start: '17:00', end: '22:00' },
  ],
};
const saturday = {
  opens: '19:00', closes: '02:00',
  sessions: [
    { id: 'mixed', name: { en: 'Mixed Training', ar: 'تدريب مختلط' }, start: '19:00', end: '00:30' },
    { id: 'late', name: { en: 'Late Training', ar: 'تدريب متأخر' }, start: '00:30', end: '02:00' },
  ],
};
export const schedule = [null, weekday, weekday, weekday, weekday, weekday, saturday];
```

Use 24-hour times. `24:00` represents midnight at the end of a day. A closing time earlier than opening carries over into the next day. Session starts are inclusive and session ends are exclusive. Leave `sessions` empty for an open floor without scheduled blocks. A session description is optional; if present, give both languages.

## Facilities and gallery

Add or remove objects in the corresponding arrays. Each collection needs unique IDs. Photos are read from `src/assets/images/` by filename.

```js
// Entry in facilities.js
{
  id: 'platforms',
  title: { en: 'Lifting Platforms', ar: 'منصات رفع الأثقال' },
  description: { en: 'Space for focused barbell training.', ar: 'مساحة لتمارين البار المركّزة.' },
  file: 'platforms.webp',
  alt: { en: 'Barbells on two lifting platforms', ar: 'بارات على منصتين لرفع الأثقال' },
}

// Entry in gallery.js
{ id: 'floor', file: 'floor.webp', alt: { en: 'Gym floor with ropes and a turf track', ar: 'أرضية الصالة مع حبال ومسار عشبي' } }
```

## Offers

In `src/data/offers.js`, set `active: false` or remove the entry to take an offer down. `starts` and `expires` are optional. A date-only expiration runs through that date in gym time. An exact ISO timestamp with an offset ends at that instant. Prices and the discount badge are optional. Use `red` or `dark` for the card. Offers display two per row at 1024 px and above, and one per row below that. If an offer uses the standard monthly membership as its comparison, update its original price and savings copy in both languages when that monthly price changes.

```js
{
  id: 'intro-pass',
  title: { en: 'Intro Pass', ar: 'اشتراك التجربة' },
  description: { en: 'Try the training floor for one week.', ar: 'جرّب صالة التدريب لمدة أسبوع.' },
  label: { en: 'New members', ar: 'للأعضاء الجدد' },
  active: true, variant: 'red',
  starts: '2027-01-01', expires: '2027-01-31',
  originalPrice: 40, price: 30, discountPercent: 25, currency: 'USD',
  file: 'intro-pass.webp',
  alt: { en: 'Athlete preparing a barbell for training', ar: 'رياضي يجهّز البار للتمرين' },
  inquiry: { en: 'Hi! Can you tell me more about the Intro Pass?', ar: 'مرحباً! هل يمكنكم إخباري المزيد عن اشتراك التجربة؟' },
}
```

## Contacts and WhatsApp

Keep `demo: true` for a portfolio copy. In demo mode, Join Now and Claim Offer open a local preview with a copy action. The mobile header uses a navigation menu and the sticky bottom bar provides the persistent Join Now action. For a live client, set `demo: false`, enter the verified international WhatsApp number with country code, and update the other optional links. The visitor chooses whether to send the draft. Blank contact fields are omitted. The WhatsApp draft is written in the language the visitor is viewing.

```js
contacts: {
  whatsapp: '', // Client number with country code
  phone: '',    // Public international phone number
  instagram: '', // Full HTTPS profile URL
  directions: '', // Full HTTPS maps URL
},
inquiry: { en: 'Hi! Could you share your membership details?', ar: 'مرحباً! هل يمكنكم مشاركة تفاصيل الاشتراك؟' },
```

## Customization Studio

The private Safhatech Customization Studio edits these same files. Its Business Website schema has an English and an Arabic box for every text field, a Languages group, and an Interface text section for the two locale files.

## Favicon, metadata, and handover

Replace `public/favicon.svg` or update the favicon link in `index.html`. Update the title, description, and Open Graph fields for the client. The browser tab title follows the selected language. Add an absolute `og:image` URL once there is a public asset URL. Run `npm ci`, `npm test`, `npm run lint`, and `npm run build` in the new copy. Review mobile and desktop layouts in both English and Arabic and confirm the WhatsApp draft recipient before handover.
