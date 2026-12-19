import { notFound } from "next/navigation";
import { categories } from "@/lib/catalog";
import { CategoryShoppingPage, type Query } from "@/components/catalogue";
import { PaymentSection } from "@/components/sections";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Query> };
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const category = categories.find(c => c.id === slug);
  return { title: category?.name, description: category?.description };
}

export default async function Category({ params, searchParams }: Props) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  if (!categories.some(c => c.id === slug)) notFound();
  return <main id="main-content" className="shopping-page">
    <CategoryShoppingPage key={slug + JSON.stringify(query)} initialCategory={slug} query={query} />
    <PaymentSection />
  </main>;
}
