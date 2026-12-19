import { CategoryShoppingPage, type Query } from "@/components/catalogue";
import { PaymentSection } from "@/components/sections";

export const metadata = { title: "All Products" };

export default async function Shop({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  return <main id="main-content" className="shopping-page">
    <CategoryShoppingPage key={JSON.stringify(query)} query={query} />
    <PaymentSection />
  </main>;
}
