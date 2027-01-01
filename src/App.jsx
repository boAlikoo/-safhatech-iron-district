import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, Clock3, Instagram, MapPin, Phone } from 'lucide-react';
import SiteHeader from './components/SiteHeader.jsx';
import TrainingSchedule, { Status } from './components/TrainingSchedule.jsx';
import InquiryDialog from './components/InquiryDialog.jsx';
import { gym } from './config/gym.js';
import { facilities } from './data/facilities.js';
import { schedule } from './data/schedule.js';
import { offers } from './data/offers.js';
import { gallery } from './data/gallery.js';
import { getGymStatus, weeklyHours } from './utils/openingHours.js';
import { getActiveOffers } from './utils/offers.js';
import { getInquiry, getWhatsAppUrl } from './utils/whatsapp.js';
import { LANGUAGES, fill, localeFor, pick } from './utils/i18n.js';
import en from './locales/en.json';
import ar from './locales/ar.json';

const images = import.meta.glob('./assets/images/*', { eager: true, query: '?url', import: 'default' });

// The visitor's language is remembered in this browser, like the other Safhatech products.
const storageKey = 'safhatech:' + gym.id + ':preferences';
const englishTitle = typeof document === 'undefined' ? '' : document.title;

function initialLanguage() {
  const fallback = LANGUAGES.includes(gym.languages?.default) ? gym.languages.default : 'en';
  if (gym.languages?.switcher === false) return fallback;
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey))?.lang;
    return LANGUAGES.includes(saved) ? saved : fallback;
  } catch {
    return fallback;
  }
}

// Motion is opt-in: the hidden starting states in index.css only apply under html.motion,
// which is skipped for visitors who prefer reduced motion or browsers without IntersectionObserver.
const motionAllowed = typeof window !== 'undefined' && 'IntersectionObserver' in window
  && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (motionAllowed) document.documentElement.classList.add('motion');

// Adds .is-in to [data-reveal] elements the first time they scroll into view.
// refreshKey changes when sections appear or disappear (for example when an offer expires).
function useReveal(refreshKey) {
  useEffect(() => {
    if (!motionAllowed) return undefined;
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add('is-in'); observer.unobserve(entry.target); }
    }), { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    document.querySelectorAll('[data-reveal]:not(.is-in)').forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [refreshKey]);
}

// Small numbered label above each section title ("01 /").
function Kicker({ number }) {
  return <span className="kicker" aria-hidden="true">{String(number).padStart(2, '0')} /</span>;
}

function Photo({ image, lang, eager = false }) {
  const src = images['./assets/images/' + image.file];
  return src
    ? <img src={src} alt={pick(image.alt, lang)} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} decoding="async" />
    : null;
}

// Arabic currency formats put "US$" after the number, and right-to-left text then
// reorders it into "$US 45". Arabic pages use the familiar "$45" form instead,
// wrapped in a left-to-right isolate (U+2066 … U+2069) so it always reads correctly.
function money(value, currency = 'USD', locale = 'en-US') {
  const arabic = locale.startsWith('ar');
  const text = new Intl.NumberFormat(arabic ? 'en-US' : locale, {
    style: 'currency', currency, maximumFractionDigits: Number.isInteger(value) ? 0 : 2,
  }).format(value);
  return arabic ? '\u2066' + text + '\u2069' : text;
}

function OfferCard({ offer, index, onClaim, lang, locale, t }) {
  const title = pick(offer.title, lang);
  const label = pick(offer.label, lang);
  return (
    <article data-reveal style={{ '--i': index }} className={'offer-card ' + (offer.variant === 'red' ? 'offer-red' : 'offer-dark')}>
      <div className="offer-content">
        {(label || offer.discountPercent != null) && (
          <p className="offer-label">{label || fill(t.percentOff, { n: offer.discountPercent })}</p>
        )}
        <h3>{title}</h3>
        <p>{pick(offer.description, lang)}</p>
        {(offer.price != null || offer.originalPrice != null) && (
          <div className="offer-price">
            {offer.originalPrice != null && (offer.price == null
              ? <strong>{money(offer.originalPrice, offer.currency, locale)}</strong>
              : <del>{money(offer.originalPrice, offer.currency, locale)}</del>)}
            {offer.price != null && <strong>{money(offer.price, offer.currency, locale)}</strong>}
          </div>
        )}
        <button type="button" className="button button-paper" onClick={() => onClaim(offer)}
          aria-label={fill(t.claimOfferLabel, { title })}>{t.claimOffer} <ArrowUpRight className="flip-rtl" size={15} aria-hidden="true" /></button>
      </div>
      <div className="offer-photo"><Photo image={offer} lang={lang} /></div>
    </article>
  );
}

export default function App() {
  const [now, setNow] = useState(() => new Date());
  const [inquiry, setInquiry] = useState(null);
  const [lang, setLang] = useState(initialLanguage);
  const t = lang === 'ar' ? ar : en;
  const locale = localeFor(lang);
  const text = (value) => pick(value, lang);

  // Page language, reading direction and title follow the chosen language.
  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = lang === 'en' ? englishTitle : pick(gym.name, lang) + ' | ' + pick(gym.location, lang);
    try {
      localStorage.setItem(storageKey, JSON.stringify({ lang }));
    } catch {
      // Storage can be unavailable (private browsing); the language still works for this visit.
    }
  }, [lang]);

  const heroJoin = useRef(null);
  const [showMobileJoin, setShowMobileJoin] = useState(false);

  useEffect(() => {
    if (!('IntersectionObserver' in window) || !heroJoin.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      setShowMobileJoin(!entry.isIntersecting);
    });
    observer.observe(heroJoin.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let timer;
    function tick() {
      const current = new Date();
      setNow(current);
      timer = window.setTimeout(tick, 1000 - current.getMilliseconds());
    }
    tick();
    return () => window.clearTimeout(timer);
  }, []);

  const status = getGymStatus(schedule, gym.timezone, now);
  const activeOffers = gym.sections.offers ? getActiveOffers(offers, gym.timezone, now) : [];
  const showFacilities = gym.sections.facilities && facilities.length > 0;
  const showGallery = gym.sections.gallery && gallery.length > 0;
  const links = [
    { id: 'home', label: t.home, visible: true },
    { id: 'facilities', label: t.facilities, visible: showFacilities },
    { id: 'schedule', label: t.schedule, visible: gym.sections.schedule },
    { id: 'offers', label: t.offers, visible: activeOffers.length > 0 },
    { id: 'gallery', label: t.gallery, visible: showGallery },
    { id: 'contact', label: t.contact, visible: true },
  ].filter(({ visible }) => visible);

  // Number the content sections in the order they appear.
  const numbered = links.filter(({ id }) => id !== 'home').map(({ id }) => id);
  const numberOf = (id) => numbered.indexOf(id) + 1;
  useReveal(numbered.join('|') + activeOffers.length + lang);

  function startInquiry(offer) {
    const draft = getInquiry(gym, offer, lang, t.offerPrefix);
    if (draft.url) {
      window.open(draft.url, '_blank', 'noopener,noreferrer');
      return;
    }
    setInquiry({ ...draft, title: offer ? text(offer.title) : fill(t.joinTitle, { name: text(gym.name) }) });
  }

  const join = () => startInquiry();
  const whatsappUrl = getWhatsAppUrl(gym);
  const contacts = [
    { id: 'whatsapp', label: t.whatsapp, url: whatsappUrl },
    { id: 'phone', label: fill(t.call, { phone: gym.contacts.phone }), url: gym.contacts.phone && 'tel:' + gym.contacts.phone, icon: Phone },
    { id: 'instagram', label: t.instagram, url: gym.contacts.instagram, icon: Instagram },
  ].filter(({ url }) => url);
  const switchLanguage = gym.languages?.switcher === false ? null : () => setLang(lang === 'ar' ? 'en' : 'ar');

  return (
    <>
      <a className="skip-link" href="#main">{t.skip}</a>
      <SiteHeader {...{ gym, links, status, lang, t, locale }} onJoin={join} onSwitchLanguage={switchLanguage} />
      <main id="main">
        <section id="home" className="hero" aria-labelledby="hero-title">
          <div className="shell hero-grid">
            <div className="hero-copy">
              <h1 id="hero-title" aria-label={text(gym.slogan).replace(/\n/g, ' ')}>
                {text(gym.slogan).split('\n').map((line, index) => (
                  <span className="slam" key={lang + index} style={{ '--i': index }} aria-hidden="true">{line}</span>
                ))}
              </h1>
              <p>{text(gym.description)}</p>
              <div className="hero-actions">
                <button ref={heroJoin} type="button" className="button button-red" onClick={join}>{t.join} <ArrowRight className="flip-rtl" size={16} aria-hidden="true" /></button>
                {gym.sections.schedule && <a className="button button-outline" href="#schedule">{t.viewSchedule}</a>}
              </div>
            </div>
            <div className="hero-photo">
              <div className="hero-crop"><Photo image={gym.hero} lang={lang} eager /></div>
              <div className="hero-status"><Status {...{ status, t, locale }} /></div>
            </div>
          </div>
        </section>

        {showFacilities && (
          <div className="ticker" aria-hidden="true">
            <div className="ticker-track">
              {[0, 1].map((copy) => (
                <span key={copy}>
                  {facilities.map((facility) => <span key={facility.id}>{text(facility.title)}<i>/</i></span>)}
                  <span>{text(gym.location)}<i>/</i></span>
                </span>
              ))}
            </div>
          </div>
        )}

        {showFacilities && (
          <section id="facilities" className="section paper" aria-labelledby="facilities-title">
            <div className="shell">
              <div className="section-head" data-reveal>
                <Kicker number={numberOf('facilities')} />
                <h2 id="facilities-title">{text(gym.sectionTitles?.facilities) || t.facilitiesTitle}</h2>
              </div>
              <p className="section-intro" data-reveal>{text(gym.introduction)}</p>
              <div className="facility-grid">
                {facilities.map((facility, index) => (
                  <article className="facility" key={facility.id} data-reveal style={{ '--i': index }}>
                    <div className="facility-photo"><Photo image={facility} lang={lang} /></div>
                    <div className="facility-copy"><h3>{text(facility.title)}</h3><p>{text(facility.description)}</p></div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {gym.sections.schedule && <TrainingSchedule {...{ schedule, status, lang, locale, t }} timezone={gym.timezone} number={numberOf('schedule')} />}

        {activeOffers.length > 0 && (
          <section id="offers" className="section offers-section" aria-labelledby="offers-title">
            <div className="shell">
              <div className="section-head" data-reveal>
                <Kicker number={numberOf('offers')} />
                <h2 id="offers-title">{t.offersTitle}</h2>
              </div>
              <div className="offers-grid">
                {activeOffers.map((offer, index) => <OfferCard key={offer.id} {...{ offer, index, lang, locale, t }} onClaim={startInquiry} />)}
              </div>
            </div>
          </section>
        )}

        {showGallery && (
          <section id="gallery" className="section paper" aria-labelledby="gallery-title">
            <div className="shell">
              <div className="section-head" data-reveal>
                <Kicker number={numberOf('gallery')} />
                <h2 id="gallery-title">{text(gym.sectionTitles?.gallery) || t.galleryTitle}</h2>
              </div>
              <div className="gallery-grid">
                {gallery.map((image, index) => <div className="gallery-photo" key={image.id} data-reveal style={{ '--i': index }}><Photo image={image} lang={lang} /></div>)}
              </div>
            </div>
          </section>
        )}

        <section id="contact" className="section contact-section" aria-labelledby="contact-title">
          <div className="shell">
            <div className="section-head" data-reveal>
              <Kicker number={numberOf('contact')} />
              <h2 id="contact-title">{t.contactTitle} <span>/ {text(gym.location)}</span></h2>
            </div>
            <div className="contact-grid">
              <div className="contact-card paper" data-reveal>
                <h3>{t.visitTitle}</h3>
                <p className="contact-line"><MapPin size={16} aria-hidden="true" /> {text(gym.address)}</p>
                <dl className="contact-hours" aria-label={t.openingHours}>
                  {weeklyHours(schedule, locale, { closed: t.closed, range: t.dayRange }).map((group, index) => (
                    <div key={group.id}>
                      {index === 0 && <Clock3 size={16} aria-hidden="true" />}
                      <dt>{group.label}</dt><dd>{group.text}</dd>
                    </div>
                  ))}
                </dl>
                {contacts.length > 0 && <div className="contact-links">{contacts.map(({ id, label, url, icon: Icon }) => (
                  <a key={id} href={url}>{Icon && <Icon size={16} aria-hidden="true" />}{label}</a>
                ))}</div>}
                {gym.contacts.directions && <a className="button button-paper directions" href={gym.contacts.directions}>{t.directions} <ArrowUpRight className="flip-rtl" size={15} aria-hidden="true" /></a>}
              </div>
              <div className="contact-card training-card" data-reveal style={{ '--i': 1 }}>
                <h3>{t.startTitle}</h3>
                {gym.membership?.monthlyPrice != null && (
                  <p className="membership-price">
                    {t.membershipFrom} <strong>{money(gym.membership.monthlyPrice, gym.membership.currency, locale)}{t.perMonth}</strong>
                  </p>
                )}
                <p>{t.askAbout}</p>
                <button className="button button-red" type="button" onClick={join}>{t.join} <ArrowRight className="flip-rtl" size={16} aria-hidden="true" /></button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="shell">
          <div className="footer-top">
            <a className="wordmark" href="#home">{gym.logo ? <img src={gym.logo} alt={text(gym.name)} /> : text(gym.name)}</a>
            <nav aria-label={t.footerNav}>{links.map(({ id, label }) => <a key={id} href={'#' + id}>{label}</a>)}</nav>
          </div>
          {contacts.length > 0 && <div className="contact-links footer-contacts">{contacts.map(({ id, label, url }) => <a key={id} href={url}>{label}</a>)}</div>}
          <div className="footer-bottom"><span>© {now.getFullYear()} {text(gym.name)}</span><span>{t.concept}</span></div>
        </div>
      </footer>

      {showMobileJoin && (
        <div className="mobile-action">
          <button className="button button-red" type="button" onClick={join}>{t.join} <ArrowRight className="flip-rtl" size={16} aria-hidden="true" /></button>
        </div>
      )}

      {inquiry && <InquiryDialog name={text(gym.name)} demo={gym.demo} inquiry={inquiry} t={t} onClose={() => setInquiry(null)} />}
    </>
  );
}
