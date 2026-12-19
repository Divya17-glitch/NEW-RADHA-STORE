import Link from "next/link";
import { Clock3, MapPin, Navigation, Phone } from "lucide-react";
import { store, whatsapp } from "@/lib/store";
import { Brand } from "./marks";

function LegalLinks() {
  return <>{store.legal.map(link => <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer">{link.name}</a>)}</>;
}

function SocialLinks() {
  return <div className="socials">
    {store.social.instagram && <a href={store.social.instagram} target="_blank" rel="noopener noreferrer" aria-label="Radha Store on Instagram"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.6" cy="6.4" r="1.1" stroke="none" fill="currentColor"/></svg></a>}
    {store.social.facebook && <a href={store.social.facebook} target="_blank" rel="noopener noreferrer" aria-label="Radha Store on Facebook"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14.2 22v-9h3l.5-3.5h-3.5V7.1c0-1 .3-1.7 1.7-1.7h2V2.2C17.5 2.1 16.3 2 15 2c-2.9 0-4.8 1.8-4.8 5v2.5H7V13h3.2v9Z"/></svg></a>}
  </div>;
}

function GoogleMap() {
  return <section className="map-panel" id="location">
    <div className="map-copy">
      <MapPin size={26} strokeWidth={1.5} />
      <h3>Find our store</h3>
      <address>{store.name}, {store.address}</address>
      {store.directionsUrl ? <a className="btn btn-outline" href={store.directionsUrl} target="_blank" rel="noopener noreferrer"><Navigation size={15} />Get Directions</a> :
        <a className="btn btn-outline" href={whatsapp("Hello Radha Store, could you please share directions to the shop?")} target="_blank" rel="noopener noreferrer">Request directions</a>}
    </div>
    {store.mapEmbedUrl ? <iframe title="Radha Store, Vrindavan on Google Maps" loading="lazy" allowFullScreen referrerPolicy="no-referrer-when-downgrade" src={store.mapEmbedUrl} /> :
      <div className="map-placeholder">Contact us for the exact store location.</div>}
  </section>;
}

export function Footer() {
  return (
    <footer id="contact" className="site-footer">
      <div className="wrap">
        <div className="footer-columns">
          <div className="footer-intro">
            <Brand />
            <p>A destination for devotional essentials, handcrafted collections, spiritual products and traditional lifestyle pieces.</p>
            <SocialLinks />
          </div>
          <div className="footer-list">
            <h3>Quick Links</h3>
            <Link href="/">Home</Link>
            <Link href="/#about">About</Link>
            <Link href="/#categories">Categories</Link>
            <Link href="#contact">Contact</Link>
            <Link href="/#gallery">Store Gallery</Link>
          </div>
          <div className="footer-list visit">
            <h3>Visit our store</h3>
            <address><strong>{store.name}</strong><br />{store.street}{store.street && <br />}{store.city}, {store.state} {store.postalCode}, {store.country}</address>
            <a href={store.tel}><Phone size={15} />{store.phone}</a>
            <span><Clock3 size={15} />Helpline: {store.helplineHours}</span>
          </div>
          <div className="footer-list"><h3>Legal</h3><LegalLinks /></div>
        </div>
        <GoogleMap />
        <div className="footer-bottom"><span>© RADHA STORE — All Rights Reserved.</span><div><LegalLinks /></div></div>
      </div>
    </footer>
  );
}
