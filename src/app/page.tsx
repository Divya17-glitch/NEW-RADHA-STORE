import { HomeExperience } from "@/components/home-experience";
import { About, CustomerReviews, PaymentSection } from "@/components/sections";
import { StoreGallery } from "@/components/gallery";

export default function HomePage() {
  return (
    <main id="main-content">
      <HomeExperience />
      <About />
      <PaymentSection />
      <CustomerReviews />
      <StoreGallery />
    </main>
  );
}
