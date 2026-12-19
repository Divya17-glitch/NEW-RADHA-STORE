import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ShieldCheck, Star } from "lucide-react";
import { reviews, supportUrl } from "@/lib/store";
import { Flourish, WhatsAppIcon } from "./marks";

export function About() {
  return (
    <section id="about" className="about section-pad">
      <div className="wrap about-layout">
        <div className="about-image">
          <Image src="/collections/about.webp" width={760} height={760} unoptimized alt="An artisan engraving a floral motif in brass" />
        </div>
        <div className="about-copy">
          <p className="eyebrow">About Radha Store</p>
          <h2>From the heart of <em>Vrindavan</em></h2>
          <p>There’s a special place in a home for the lamp lit at dusk, the bell that calls a family to prayer, and the saree kept for festivals.</p>
          <p>At Radha Store, we bring these everyday traditions together. Discover devotional essentials, clothing, instruments and handcrafted pieces from our store in Vrindavan.</p>
          <Link href="/shop" className="text-link">Shop all products <ArrowRight size={19} /></Link>
        </div>
      </div>
    </section>
  );
}

export function PaymentSection() {
  return (
    <section className="payment">
      <div className="wrap payment-layout">
        <div className="payment-icon"><ShieldCheck strokeWidth={1.3} /></div>
        <div>
          <h2>Secure &amp; Easy Payment</h2>
          <p>Connect with our team on WhatsApp for order confirmation, payment instructions and delivery assistance.</p>
        </div>
        <a className="btn btn-gold" href={supportUrl} target="_blank" rel="noopener noreferrer"><WhatsAppIcon size={21} />Contact us on WhatsApp</a>
      </div>
    </section>
  );
}

export function CustomerReviews() {
  return (
    <section className="reviews section-pad">
      <div className="wrap">
        <div className="section-heading">
          <Flourish />
          <h2>What our customers say</h2>
          <p>Trusted by 50,000+ devotees across India</p>
        </div>
        <div className="review-list">
          {reviews.map(r => <figure className="review" key={r.name}>
            <div className="stars" aria-label="5 out of 5 stars">{[1,2,3,4,5].map(n => <Star aria-hidden="true" key={n} size={16} fill="currentColor" strokeWidth={1} />)}</div>
            <blockquote>“{r.text}”</blockquote>
            <figcaption>{r.name}<span>{r.city}</span></figcaption>
          </figure>)}
        </div>
      </div>
    </section>
  );
}
