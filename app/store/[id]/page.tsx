import type { Metadata } from "next";
import { permanentRedirect } from "next/navigation";
import Link from "next/link";
import { supabase, Product } from "@/lib/supabase";
import ProductDetailClient from "./ProductDetailClient";
import { breadcrumbJsonLd, jsonLdScriptProps } from "@/lib/seo";

// Metadata only needs to be reasonably fresh, not real-time — avoids a DB
// round trip on every crawl/share while still picking up edits within a minute.
export const revalidate = 60;

function firstImageUrl(images: Product["images"] | undefined): string | undefined {
  if (!images || images.length === 0) return undefined;
  const first = images[0];
  return typeof first === "string" ? first : first?.url;
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function getProduct(param: string): Promise<Product | null> {
  const column = UUID_PATTERN.test(param) ? "id" : "slug";
  const { data } = await supabase.from("products").select("*").eq(column, param).single();
  return data ?? null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const product = await getProduct(id);

  if (!product || !product.is_visible) {
    return {
      title: product ? "Product Not Available" : "Product Not Found",
      robots: { index: false, follow: true },
    };
  }

  const description =
    product.description?.slice(0, 160) ||
    `${product.name} — available from the Police Dog Centre India K9 equipment store.`;
  const image = firstImageUrl(product.images);
  const url = `/store/${product.slug}`;

  return {
    title: product.name,
    description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: product.name,
      description,
      url,
      type: "website",
      images: image ? [{ url: image, alt: product.name }] : undefined,
    },
    twitter: {
      title: product.name,
      description,
      images: image ? [image] : undefined,
    },
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProduct(id);

  if (product && product.slug !== id) {
    permanentRedirect(`/store/${product.slug}`);
  }

  if (product && !product.is_visible) {
    return (
      <section className="flex min-h-[60vh] items-center justify-center px-4 py-20" style={{ background: "#f9f6f1" }}>
        <div className="max-w-md text-center">
          <h1 className="mb-3 text-2xl font-bold" style={{ fontFamily: "Georgia, serif", color: "#0a1628" }}>
            {product.name}
          </h1>
          <p className="mb-8" style={{ color: "#64748b" }}>
            This product is not available right now. Browse our other K9 equipment or contact us for details.
          </p>
          <div className="flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/store"
              className="inline-flex items-center justify-center rounded px-6 py-3 font-semibold text-white"
              style={{ background: "#0a1628" }}
            >
              Back to Store
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center justify-center rounded border px-6 py-3 font-semibold"
              style={{ borderColor: "#c9a45a", color: "#0a1628" }}
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const productImages = product
    ? (product.images ?? [])
        .map((img) => (typeof img === "string" ? img : img?.url))
        .filter(Boolean)
    : [];

  const productJsonLd = product
    ? {
        "@context": "https://schema.org",
        "@type": "Product",
        name: product.name,
        description: product.description,
        ...(productImages.length > 0 ? { image: productImages } : {}),
        category: product.category,
        sku: product.id,
        brand: {
          "@type": "Brand",
          name: "Police Dog Centre India",
        },
        offers: {
          "@type": "Offer",
          priceCurrency: "INR",
          price: product.base_price,
          priceValidUntil: "2027-12-31",
          itemCondition: "https://schema.org/NewCondition",
          availability:
            product.stock > 0
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock",
          url: `https://www.policedogcentreindia.com/store/${product.slug}`,
        },
      }
    : null;

  const breadcrumbs = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Store", path: "/store" },
    { name: product?.name ?? "Product", path: `/store/${product?.slug ?? id}` },
  ]);

  return (
    <>
      <script {...jsonLdScriptProps(breadcrumbs)} />
      {productJsonLd && <script {...jsonLdScriptProps(productJsonLd)} />}
      <ProductDetailClient />
    </>
  );
}
