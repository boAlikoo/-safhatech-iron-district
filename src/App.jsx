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

const images = import.meta.glob('./assets/images/*', { eager: true, query: '?url', import: 'default' });

function Photo({ image, eager = false }) {
  const src = images['./assets/images/' + image.file];
  return src
    ? <img src={src} alt={image.alt} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} decoding="async" />
    : null;
}

function money(value, currency = 'USD') {
  return new Intl.NumberFormat('en-US', {
    style: 'currency', currency, maximumFractionDigits: Number.isInteger(value) ? 0 : 2,
  }).format(value);
}

function OfferCard({ offer, index, onClaim }) {
  return (
    <article data-reveal style={{ '--i': index }} className={'offer-card ' + (offer.variant === 'red' ? 'offer-red' : 'offer-dark')}>
      <div className="offer-content">
        {(offer.label || offer.discountPercent != null) && (
          <p className="offer-label">{offer.label || offer.discountPercent + '% off'}</p>
        )}
        <h3>{offer.title}</h3>
        <p>{offer.description}</p>
        {(offer.price != null || offer.originalPrice != null) && (
          <div className="offer-price">
            {offer.originalPrice != null && (offer.price == null
              ? <strong>{money(offer.originalPrice, offer.currency)}</strong>
              : <del>{money(offer.originalPrice, offer.currency)}</del>)}
            {offer.price != null && <strong>{money(offer.price, offer.currency)}</strong>}
          </div>
        )}
        <button type="button" className="button button-paper" onClick={() => onClaim(offer)}
          aria-label={'Claim offer: ' + offer.title}>Claim Offer <ArrowUpRight size={15} aria-hidden="true" /></button>
      </div>
      <div className="offer-photo"><Photo image={offer} /></div>
    </article>
  );
}

export default function App() {
  const [now, setNow] = useState(() => new Date());
  const [inquiry, setInquiry] = useState(null);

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
    { id: 'home', label: 'Home', visible: true },
    { id: 'facilities', label: 'Facilities', visible: showFacilities },
    { id: 'schedule', label: 'Schedule', visible: gym.sections.schedule },
    { id: 'offers', label: 'Offers', visible: activeOffers.length > 0 },
    { id: 'gallery', label: 'Gallery', visible: showGallery },
    { id: 'contact', label: 'Contact', visible: true },
  ].filter(({ visible }) => visible);
  // Number the content sections in the order they appear.
  const numbered = links.filter(({ id }) => id !== 'home').map(({ id }) => id);
  const numberOf = (id) => numbered.indexOf(id) + 1;
  useReveal(numbered.join('|') + activeOffers.length);

  function startInquiry(offer) {
    const draft = getInquiry(gym, offer);
    if (draft.url) {
      window.open(draft.url, '_blank', 'noopener,noreferrer');
      return;
    }
    setInquiry({ ...draft, title: offer ? offer.title : 'Join ' + gym.name });
  }

  const join = () => startInquiry();
  const whatsappUrl = getWhatsAppUrl(gym);
  const contacts = [
    { label: 'WhatsApp', url: whatsappUrl },
    { label: 'Call ' + gym.contacts.phone, url: gym.contacts.phone && 'tel:' + gym.contacts.phone, icon: Phone },
    { label: 'Instagram', url: gym.contacts.instagram, icon: Instagram },
  ].filter(({ url }) => url);

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <SiteHeader gym={gym} links={links} status={status} onJoin={join} />
      <main id="main">
        <section id="home" className="hero" aria-labelledby="hero-title">
          <div className="shell hero-grid">
            <div className="hero-copy">
              <h1 id="hero-title" aria-label={gym.slogan.replace(/\n/g, ' ')}>
                {gym.slogan.split('\n').map((line, index) => (
                  <span className="slam" key={index} style={{ '--i': index }} aria-hidden="true">{line}</span>
                ))}
              </h1>
              <p>{gym.description}</p>
              <div className="hero-actions">
                <button ref={heroJoin} type="button" className="button button-red" onClick={join}>Join Now <ArrowRight size={16} aria-hidden="true" /></button>
                {gym.sections.schedule && <a className="button button-outline" href="#schedule">View Schedule</a>}
              </div>
            </div>
            <div className="hero-photo">
              <div className="hero-crop"><Photo image={gym.hero} eager /></div>
              <div className="hero-status"><Status status={status} /></div>
            </div>
          </div>
        </section>

        {showFacilities && (
          <div className="ticker" aria-hidden="true">
            <div className="ticker-track">
              {[0, 1].map((copy) => (
                <span key={copy}>
                  {facilities.map((facility) => <span key={facility.id}>{facility.title}<i>/</i></span>)}
                  <span>{gym.location}<i>/</i></span>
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
                <h2 id="facilities-title">{gym.sectionTitles?.facilities ?? 'Facilities'}</h2>
              </div>
              <p className="section-intro" data-reveal>{gym.introduction}</p>
              <div className="facility-grid">
                {facilities.map((facility, index) => (
                  <article className="facility" key={facility.id} data-reveal style={{ '--i': index }}>
                    <div className="facility-photo"><Photo image={facility} /></div>
                    <div className="facility-copy"><h3>{facility.title}</h3><p>{facility.description}</p></div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {gym.sections.schedule && <TrainingSchedule schedule={schedule} status={status} timezone={gym.timezone} number={numberOf('schedule')} />}

        {activeOffers.length > 0 && (
          <section id="offers" className="section offers-section" aria-labelledby="offers-title">
            <div className="shell">
              <div className="section-head" data-reveal>
                <Kicker number={numberOf('offers')} />
                <h2 id="offers-title">Exclusive Offers</h2>
              </div>
              <div className="offers-grid">
                {activeOffers.map((offer, index) => <OfferCard key={offer.id} offer={offer} index={index} onClaim={startInquiry} />)}
              </div>
            </div>
          </section>
        )}

        {showGallery && (
          <section id="gallery" className="section paper" aria-labelledby="gallery-title">
            <div className="shell">
              <div className="section-head" data-reveal>
                <Kicker number={numberOf('gallery')} />
                <h2 id="gallery-title">{gym.sectionTitles?.gallery ?? 'Gallery'}</h2>
              </div>
              <div className="gallery-grid">
                {gallery.map((image, index) => <div className="gallery-photo" key={image.id} data-reveal style={{ '--i': index }}><Photo image={image} /></div>)}
              </div>
            </div>
          </section>
        )}

        <section id="contact" className="section contact-section" aria-labelledby="contact-title">
          <div className="shell">
            <div className="section-head" data-reveal>
              <Kicker number={numberOf('contact')} />
              <h2 id="contact-title">Join the District <span>/ {gym.location}</span></h2>
            </div>
            <div className="contact-grid">
              <div className="contact-card paper" data-reveal>
                <h3>Visit the facility</h3>
                <p className="contact-line"><MapPin size={16} aria-hidden="true" /> {gym.address}</p>
                <dl className="contact-hours" aria-label="Opening hours">
                  {weeklyHours(schedule).map((group, index) => (
                    <div key={group.id}>
                      {index === 0 && <Clock3 size={16} aria-hidden="true" />}
                      <dt>{group.label}</dt><dd>{group.text}</dd>
                    </div>
                  ))}
                </dl>
                {contacts.length > 0 && <div className="contact-links">{contacts.map(({ label, url, icon: Icon }) => (
                  <a key={label} href={url}>{Icon && <Icon size={16} aria-hidden="true" />}{label}</a>
                ))}</div>}
                {gym.contacts.directions && <a className="button button-paper directions" href={gym.contacts.directions}>Get directions <ArrowUpRight size={15} aria-hidden="true" /></a>}
              </div>
              <div className="contact-card training-card" data-reveal style={{ '--i': 1 }}>
                <h3>Start training today</h3>
                {gym.membership?.monthlyPrice != null && (
                  <p className="membership-price">
                    Membership from <strong>{money(gym.membership.monthlyPrice, gym.membership.currency)}/month</strong>
                  </p>
                )}
                <p>Ask about membership, training hours or your first visit.</p>
                <button className="button button-red" type="button" onClick={join}>Join Now <ArrowRight size={16} aria-hidden="true" /></button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="shell">
          <div className="footer-top">
            <a className="wordmark" href="#home">{gym.logo ? <img src={gym.logo} alt={gym.name} /> : gym.name}</a>
            <nav aria-label="Footer navigation">{links.map(({ id, label }) => <a key={id} href={'#' + id}>{label}</a>)}</nav>
          </div>
          {contacts.length > 0 && <div className="contact-links footer-contacts">{contacts.map(({ label, url }) => <a key={label} href={url}>{label}</a>)}</div>}
          <div className="footer-bottom"><span>© {now.getFullYear()} {gym.name}</span><span>Website concept by Safhatech</span></div>
        </div>
      </footer>

      {showMobileJoin && (
        <div className="mobile-action">
          <button className="button button-red" type="button" onClick={join}>Join Now <ArrowRight size={16} aria-hidden="true" /></button>
        </div>
      )}

      {inquiry && <InquiryDialog name={gym.name} demo={gym.demo} inquiry={inquiry} onClose={() => setInquiry(null)} />}
    </>
  );
}
