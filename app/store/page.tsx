import type { Metadata } from "next";
import StoreClient from "./StoreClient";
import { breadcrumbJsonLd, jsonLdScriptProps, SITE_URL } from "@/lib/seo";
import { supabase, Product } from "@/lib/supabase";

// Product listings are rendered into the server HTML (so Googlebot sees them
// without running JavaScript) and refreshed at most once a minute,
// so visibility changes in Supabase show up without a redeploy.
export const revalidate = 60;

const breadcrumbs = breadcrumbJsonLd([
  { name: "Home", path: "/" },
  { name: "Store", path: "/store" },
]);

const TITLE = "K9 Equipment Store";
const DESCRIPTION =
  "Shop tactical K9 equipment, leashes and harnesses, detection and patrol dog gear, training aids, apparel, and accessories — trusted by handlers and professionals across India.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "/store",
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "/store",
  },
  twitter: {
    title: TITLE,
    description: DESCRIPTION,
  },
};

async function getProducts(): Promise<Product[] | null> {
  try {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("is_visible", true)
      .order("created_at", { ascending: true });
    if (error || !data) return null;
    return data as Product[];
  } catch {
    // Supabase unreachable — let the client component fetch in the browser
    // instead of caching an empty page.
    return null;
  }
}

export default async function Page() {
  const products = await getProducts();

  const itemList =
    products && products.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: TITLE,
          itemListElement: products.map((product, i) => ({
            "@type": "ListItem",
            position: i + 1,
            url: `${SITE_URL}/store/${product.slug}`,
            name: product.name,
          })),
        }
      : null;

  return (
    <>
      <script {...jsonLdScriptProps(breadcrumbs)} />
      {itemList && <script {...jsonLdScriptProps(itemList)} />}
      <StoreClient initialProducts={products} />
    </>
  );
}
