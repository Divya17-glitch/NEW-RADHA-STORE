// The Google Maps listing for Radha Store Vrindavan matches both the phone
// and radhastore.com. The embed is from Share → Embed a map on that listing.
const business = {
  name: "Radha Store",
  street: "Shop LG 10–12, Hare Krishna Residency, MVT Street, Iskcon Temple Gali, Raman Reiti",
  city: "Vrindavan",
  state: "Uttar Pradesh",
  postalCode: "281121",
  country: "India",
  phone: "+91 98378 45599",
  helplineHours: "10 AM–7 PM",
  // Clear the street and these URLs to display the unconfigured map state.
  directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=Radha+Store+Vrindavan",
  mapEmbedUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3536.6902431753656!2d77.6785668!3d27.5721223!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39736fee2aed9b55%3A0xe1e6a0d0c35fabe6!2sRadha%20Store%20Vrindavan!5e0!3m2!1sen!2sus!4v1797607568470!5m2!1sen!2sus",
  social: {
    instagram: "https://www.instagram.com/radhastorevrindavan/",
    facebook: "https://www.facebook.com/radhastorevrindavan/",
  },
  legal: [
    { name: "Privacy Policy", url: "https://www.radhastore.com/privacy-policy" },
    { name: "Terms & Conditions", url: "https://www.radhastore.com/terms" },
    { name: "Refund Policy", url: "https://www.radhastore.com/refund-policy" },
    { name: "Shipping Policy", url: "https://www.radhastore.com/shipping" },
  ],
  // Photographs from the store gallery at https://www.radhastore.com/.
  gallery: [
    { src: "/gallery/store-2.webp", alt: "Ornate idols on a round display table at Radha Store" },
    { src: "/gallery/store-3.webp", alt: "A richly dressed Radharaman with flowers and a golden fan" },
    { src: "/gallery/store-1.webp", alt: "A brass bell suspended inside an Om display" },
    { src: "/gallery/store-7.webp", alt: "Brass idols, ornaments and puja accessories on our shelves" },
    { src: "/gallery/store-6.webp", alt: "Dressed Radha and Krishna figures in the shop" },
    { src: "/gallery/store-5.webp", alt: "Framed art and hand-painted wall decor on display" },
    { src: "/gallery/store-4.webp", alt: "Detailed Narsingha idol at Radha Store" },
  ],
};
const address = [business.street, business.city, `${business.state} ${business.postalCode}`, business.country].filter(Boolean).join(", ");
const destination = encodeURIComponent(`${business.name}, ${address}`);
const phoneNumber = business.phone.replace(/\D/g, "");
export const store = {
  ...business,
  tel: `tel:+${phoneNumber}`,
  whatsapp: `https://wa.me/${phoneNumber}`,
  address,
  directionsUrl: business.directionsUrl || (business.street ? `https://www.google.com/maps/dir/?api=1&destination=${destination}` : ""),
  mapEmbedUrl: business.mapEmbedUrl || (business.street ? `https://www.google.com/maps?q=${destination}&z=17&output=embed` : ""),
};
export const whatsapp = (message: string) => `${store.whatsapp}?text=${encodeURIComponent(message)}`;
export const supportUrl = whatsapp(`Hello ${store.name}, I need assistance with an order.`);

export const reviews = [
  { name: "Priya Sharma", city: "Mumbai", text: "The brass Ganesha idol I ordered is absolutely divine. The craftsmanship is extraordinary and it arrived beautifully pac…" },
  { name: "Rajesh Patel", city: "Ahmedabad", text: "I have been searching for authentic Rudraksha mala for years. Finally found the real thing here. The quality is unmatche…" },
  { name: "Ananya Krishnan", city: "Chennai", text: "The Kanjivaram saree is breathtaking. Pure silk, vibrant colors, and the gold zari work is exquisite. Perfect for temple…" },
  { name: "Vikram Singh", city: "Delhi", text: "Excellent collection of meditation products. The singing bowl has transformed my daily practice. Customer service was al…" },
];
